from __future__ import annotations

import re
import uuid
from pydantic import BaseModel

from app.llm import generate_structured, safe_json_dumps
from app.models import (
    BrandProfile,
    ContentPlan,
    PlanChatMessage,
    PlanDecisionRequest,
    PlanMessageRequest,
    PlanStartRequest,
)


class _PlannerTurnOutput(BaseModel):
    assistant_reply: str
    updated_plan: ContentPlan


def build_default_plan(
    brand: BrandProfile,
    req: PlanStartRequest | None = None,
    pillar_index: int = 0,
) -> tuple[ContentPlan, PlanChatMessage]:
    """Create the initial taste-seeded ContentPlan and welcoming agent message."""
    duration = req.override_duration_seconds if req and req.override_duration_seconds else 10
    duration = max(3, min(120, duration))

    product = brand.products[0]
    if req and req.override_product:
        for p in brand.products:
            if req.override_product.lower() in p.id.lower() or req.override_product.lower() in p.name.lower():
                product = p
                break

    is_iphone = "iphone" in product.id.lower()
    cta_kw = product.cta_keyword
    visual_dir = (
        "Warm amber studio light behind iPhone on a round desk stand showing Dynamic Island script & face framing."
        if is_iphone
        else "External close-up of MacBook notch over deep blue/indigo blueprint grid (#060913 -> #2F5BFF), monospaced white script scrolling on Frame 1 (no talking-head intro)."
    )

    pillars = brand.taste.hook_pillars or [
        "Pure Product-First Demo ('This is Moody. A teleprompter that sits right next to your camera...')"
    ]
    default_idx = 2 if (is_iphone and pillar_index == 0 and len(pillars) > 2) else (pillar_index % len(pillars))
    hook_pillar = pillars[default_idx]

    plan = ContentPlan(
        id=f"plan-{uuid.uuid4().hex[:8]}",
        title=f"{duration}s {product.name.split('–')[0].strip()} Breakout Reel",
        product_focus=product.name,
        target_duration_seconds=duration,
        aspect_ratio="9:16",
        hook_pillar=hook_pillar,
        target_audience_segment="Founders, creators & consultants who freeze on camera or hate awkward eye-drift on calls",
        visual_direction=visual_dir,
        audio_direction="Real-time calm voiceover proving voice-activated pause/scroll, backed by subtle ambient synth (Hotel Pools style).",
        cta_keyword=cta_kw,
        dm_funnel_copy=f'Comment "{cta_kw}" to get the link -> Auto-DM: "Thanks! Please see DMs."',
        key_message=(
            "Your script sits invisibly right under the lens and follows your voice—zero screen-share leak, zero subscription fatigue."
        ),
        status="draft",
    )

    intro_msg = PlanChatMessage(
        role="agent",
        content=(
            f"I pre-loaded your **@mjarosz.img taste profile** (your 100k–1.2M winners vs. 1.4k talking-head & 8-like carousel misses) "
            f"and drafted a **{duration}s** default plan for **{product.name}**.\n\n"
            f"• **Hook Angle:** {plan.hook_pillar}\n"
            f"• **Visual Rule:** Frame-1 physical hardware close-up (no talking-head intro)\n"
            f"• **Funnel:** `Comment \"{cta_kw}\"` DM trigger (which pushed your Oct–Nov Reels to 969–9.4K comments)\n\n"
            "Tell me any change to **duration** (e.g., 15s, 30, 1 min), **audience** (e.g., real estate agents), "
            "**hook**, **CTA keyword**, or **aspect ratio**, or edit the Strategy Summary directly!"
        ),
    )
    return plan, intro_msg


def _extract_quoted_or_tail(text: str, prefixes: tuple[str, ...]) -> str | None:
    quoted = re.search(r'["“\']([^"”\']+)["”\']', text)
    if quoted:
        return quoted.group(1).strip()
    lower = text.lower()
    for pref in prefixes:
        idx = lower.find(pref)
        if idx != -1:
            tail = text[idx + len(pref) :].strip(" :,-.")
            if tail:
                return tail
    return None


def _apply_heuristic_edits(plan: ContentPlan, user_text: str) -> tuple[ContentPlan, str]:
    updated = plan.model_copy(deep=True)
    text = user_text.strip()
    lower = text.lower()
    changes: list[str] = []

    # 1. Duration detection: units OR "duration 45" / "make it 20" / standalone number
    min_match = re.search(r"(\d+)[\s-]*(?:min|mins|minute|minutes)\b", lower)
    sec_match = re.search(r"(\d+)[\s-]*(?:s|sec|secs|second|seconds)\b", lower)
    bare_dur_match = re.search(
        r"(?:duration|length|make\s+it|change\s+to|set\s+to|for)\s*(?:to\s*)?(\d{1,3})\b",
        lower,
    )
    if min_match:
        new_dur = max(3, min(120, int(min_match.group(1)) * 60))
        updated.target_duration_seconds = new_dur
        changes.append(f"set duration to **{new_dur}s**")
    elif sec_match:
        new_dur = max(3, min(120, int(sec_match.group(1))))
        updated.target_duration_seconds = new_dur
        changes.append(f"set duration to **{new_dur}s**")
    elif bare_dur_match and not re.search(r"16:9|9:16|1:1|\$39", lower):
        new_dur = max(3, min(120, int(bare_dur_match.group(1))))
        updated.target_duration_seconds = new_dur
        changes.append(f"set duration to **{new_dur}s**")
    elif re.fullmatch(r"\d{1,3}", lower):
        new_dur = max(3, min(120, int(lower)))
        updated.target_duration_seconds = new_dur
        changes.append(f"set duration to **{new_dur}s**")

    # 2. Aspect ratio detection (9:16, 16:9, 1:1)
    if "1:1" in lower or "square" in lower:
        updated.aspect_ratio = "1:1"
        changes.append("changed format to **1:1 square**")
    elif "16:9" in lower or "landscape" in lower or "horizontal" in lower or "youtube" in lower:
        updated.aspect_ratio = "16:9"
        changes.append("changed format to **16:9 landscape**")
    elif "9:16" in lower or "vertical" in lower or "portrait" in lower or "reel" in lower or "shorts" in lower or "tiktok" in lower:
        if updated.aspect_ratio != "9:16":
            updated.aspect_ratio = "9:16"
            changes.append("changed format to **9:16 vertical**")

    # 3. Product focus switch (preserve custom CTA keyword if user already customized it)
    was_iphone = "iphone" in updated.product_focus.lower()
    was_remote = "remote" in updated.product_focus.lower() or "cue" in updated.product_focus.lower()
    was_mac = not was_iphone and not was_remote
    custom_cta = updated.cta_keyword not in {"Moody", "App"}

    if any(k in lower for k in ["iphone", "ios", "mobile", "dynamic island"]):
        updated.product_focus = "Moody – Teleprompter for iPhone"
        if not was_iphone and not custom_cta and "cta" not in lower and "keyword" not in lower:
            updated.cta_keyword = "App"
        updated.dm_funnel_copy = f'Comment "{updated.cta_keyword}" to get the link -> Auto-DM: "Thanks! Please see DMs." + App Store link'
        updated.visual_direction = "Warm amber studio desk lamp + physical iPhone on round stand showing Dynamic Island script & face UI."
        if "hook" not in lower:
            updated.hook_pillar = "Creator Velocity & Anti-Stigma ('How do you record 10 videos in an hour?')"
        changes.append(f'shifted focus to **Moody for iPhone** (`Comment "{updated.cta_keyword}"` CTA & amber studio setup)')
    elif any(k in lower for k in ["remote", "cue"]):
        updated.product_focus = "Moody Remote Control & Cue"
        if not was_remote and not custom_cta and "cta" not in lower and "keyword" not in lower:
            updated.cta_keyword = "Moody"
        updated.dm_funnel_copy = f'Comment "{updated.cta_keyword}" to get the link -> Auto-DM: "Thanks! Please see DMs."'
        updated.visual_direction = "MacBook notch prompter paired with iPhone Moody Remote in hand showing haptic Cue section jumping."
        updated.key_message = "Jump to any script section mid-call with encrypted haptic iPhone control—never lose your place in Q&A."
        changes.append("highlighted **Moody Cue & Remote Control**")
    elif any(k in lower for k in ["macbook", "mac notch", "mac app"]) or ("notch" in lower and not was_mac):
        updated.product_focus = "Moody – Teleprompter for Mac (Notch)"
        if not was_mac and not custom_cta and "cta" not in lower and "keyword" not in lower:
            updated.cta_keyword = "Moody"
        updated.dm_funnel_copy = f'Comment "{updated.cta_keyword}" to get the link -> Auto-DM: "Thanks! Please see DMs."'
        updated.visual_direction = "External close-up of MacBook notch on deep blue/indigo grid (#060913 -> #2F5BFF), Frame-1 monospaced scroll."
        changes.append("locked focus onto **Moody for Mac (Notch)**")

    # 4. Custom CTA / DM keyword
    if any(k in lower for k in ["cta", "keyword", "dm trigger", "comment "]):
        kw_match = re.search(
            r'(?:cta(?:\s+keyword)?|keyword|trigger|comment)\s*(?:to|as|=|:)?\s*["“\']?([A-Za-z0-9_-]{2,24})["”\']?',
            text,
            re.IGNORECASE,
        )
        if kw_match:
            new_kw = kw_match.group(1).strip()
            if new_kw.lower() not in {"to", "the", "a", "an", "get", "for", "keyword", "word", "is", "as"}:
                updated.cta_keyword = new_kw
                updated.dm_funnel_copy = f'Comment "{new_kw}" to get the link -> Auto-DM: "Thanks! Please see DMs."'
                changes.append(f'updated DM trigger keyword to **`{new_kw}`**')

    # 5. Target audience parsing (general + specific presets)
    aud_match = re.search(
        r"(?:target(?:ing)?|audience(?:\s+to)?|aim(?:ed)?\s+at)\s*(?:is|:|to)?\s*(.+)",
        text,
        re.IGNORECASE,
    )
    if aud_match:
        aud_val = aud_match.group(1).strip().rstrip(".")
        # Stop before secondary clauses like "and change hook..."
        aud_val = re.split(r"\s+(?:and\s+change|and\s+make|and\s+set|with\s+hook)\b", aud_val, flags=re.IGNORECASE)[0].strip()
        if aud_val:
            updated.target_audience_segment = aud_val[0].upper() + aud_val[1:]
            changes.append(f"updated audience to **{updated.target_audience_segment}**")
    elif any(k in lower for k in ["real estate", "realtor", "doctor", "sales", "podcaster", "teacher", "educator", "youtuber"]):
        updated.target_audience_segment = f"Focused segment: {text[:100]}"
        changes.append(f"tailored audience to **{text[:60]}**")
    elif any(k in lower for k in ["expert", "founder", "coach", "consult"]):
        updated.hook_pillar = "Expert Camera-Freeze Pain Point ('You're the expert. The camera just keeps making you forget it.')"
        updated.target_audience_segment = "Founders, coaches, consultants & real estate pros who freeze on camera"
        changes.append("aligned hook & audience to **Experts / Founders**")

    # 6. Custom hook parsing
    if "hook" in lower or "opening" in lower:
        custom_hook = _extract_quoted_or_tail(
            text,
            ("change hook to", "hook to", "hook:", "opening line to", "opening to", "use hook"),
        )
        if custom_hook and len(custom_hook) >= 5:
            updated.hook_pillar = custom_hook
            changes.append(f'updated hook to **"{custom_hook}"**')
        elif any(k in lower for k in ["curios", "secret", "nobody told", "point"]):
            updated.hook_pillar = "Hidden Mac Trick Curiosity ('Why did nobody tell me you can put an invisible prompter in your notch?')"
            changes.append("switched hook to **Hidden Mac Trick Curiosity**")
        elif "tighter" in lower or "shorter" in lower or "punch" in lower:
            updated.hook_pillar = "Direct 2-Second Hook ('Your notes sit invisibly right under your webcam lens.')"
            changes.append("tightened opening hook for faster retention")

    # 7. Audio direction (synth vs voiceover)
    if any(k in lower for k in ["voiceover", "spoken", "talking", "my voice", "back to voice"]):
        updated.audio_direction = "Real-time calm voiceover proving voice-activated pause/scroll, backed by subtle ambient synth."
        changes.append("switched audio to **real-time voiceover demo**")
    elif any(k in lower for k in ["synth", "music", "no voice", "silent", "instrumental"]):
        updated.audio_direction = "Ambient electronic synth bed (Hotel Pools / Airmow style) + fast monospaced on-screen beats."
        changes.append("updated audio to **ambient synth + visual text**")

    # 8. Visual / key message tweaks
    if any(k in lower for k in ["screen", "zoom", "meet", "invisib"]):
        updated.key_message = "Invisible on Zoom, Google Meet & screen recordings—your audience only sees natural eye contact."
        changes.append("emphasized **screen-share invisibility**")
    if any(k in lower for k in ["green", "amber", "blue", "dark", "minimal", "floating", "finger"]):
        updated.visual_direction = f"{updated.visual_direction.split(' [Visual tweak:')[0]} [Visual tweak: {text[:100]}]"
        changes.append("updated **visual direction**")
    if any(k in lower for k in ["price", "39", "subscription"]):
        if "$39" not in updated.key_message:
            updated.key_message += " One-time $39 license, zero recurring subscription."
        changes.append("added **$39 one-time anti-subscription** angle")

    # Always record note if nothing specific matched so user input is visibly reflected
    if not changes:
        updated.revision_notes.append(text)
        updated.key_message = text if len(text) > 12 else f"{updated.key_message} ({text})"
        updated.hook_pillar = f"{updated.hook_pillar.split(' [')[0]} [Custom: {text[:70]}]"
        changes.append(f'applied your instruction (**"{text[:70]}"**) to key message & hook')

    updated.title = f"{updated.target_duration_seconds}s {updated.product_focus.split('–')[0].strip()} Reel"
    updated.status = "revising"
    reply = (
        f"Updated the content plan: {', '.join(changes)}.\n\n"
        f"Current spec: **{updated.target_duration_seconds}s** ({updated.aspect_ratio}) for **{updated.product_focus}** · "
        f"Audience: **{updated.target_audience_segment}** · CTA: `{updated.cta_keyword}`."
    )
    return updated, reply


def iterate_plan(brand: BrandProfile, req: PlanMessageRequest) -> tuple[ContentPlan, str, str]:
    system_prompt = (
        "You are the Lead Social Content Strategist Agent for Michał Jarosz (@mjarosz.img), creator of Moody Teleprompter. "
        "You deeply know his winning creative formula (Frame-1 physical MacBook notch or warm amber iPhone stand close-ups, "
        "zero talking-head intro, 4 proven hook pillars, Comment 'Moody'/'App' ManyChat DM triggers) and his failures "
        "(talking-head split screens, static carousels, leading with $39 price in Reel captions). "
        "Update the ContentPlan JSON cleanly according to the developer's request—especially respecting requested target_duration_seconds "
        "(anywhere from 3s to 120s), product focus, target_audience_segment, hook_pillar, cta_keyword, or aesthetic adjustments—and give a concise reply."
    )
    user_prompt = (
        f"Brand Profile:\n{safe_json_dumps(brand.model_dump())}\n\n"
        f"Current Plan:\n{safe_json_dumps(req.plan.model_dump())}\n\n"
        f"Recent Conversation:\n{safe_json_dumps([m.model_dump() for m in req.history[-6:]])}\n\n"
        f"Developer Message: {req.user_message}\n\n"
        "Return JSON with assistant_reply and updated_plan."
    )

    def _fallback() -> _PlannerTurnOutput:
        new_plan, reply = _apply_heuristic_edits(req.plan, req.user_message)
        return _PlannerTurnOutput(assistant_reply=reply, updated_plan=new_plan)

    result, mode = generate_structured(system_prompt, user_prompt, _PlannerTurnOutput, _fallback)
    return result.updated_plan, result.assistant_reply, mode


def decide_plan(brand: BrandProfile, req: PlanDecisionRequest) -> tuple[ContentPlan, str, str]:
    plan = req.plan.model_copy(deep=True)
    if req.decision == "approve":
        plan.status = "approved"
        msg = (
            f"Plan approved: **{plan.target_duration_seconds}s {plan.product_focus}** (`{plan.cta_keyword}` DM trigger). "
            "Proceed to **Research & Trends**."
        )
        return plan, msg, "approved"

    if req.decision == "disapprove":
        # Rotate to a genuinely different pillar on each disapprove/reset
        pillars = brand.taste.hook_pillars or [plan.hook_pillar]
        cur_idx = 0
        for idx, pil in enumerate(pillars):
            if pil == plan.hook_pillar:
                cur_idx = idx
                break
        next_idx = (cur_idx + 1) % max(1, len(pillars))
        fresh_plan, _ = build_default_plan(
            brand,
            PlanStartRequest(
                override_duration_seconds=plan.target_duration_seconds,
                override_product=plan.product_focus,
            ),
            pillar_index=next_idx,
        )
        fresh_plan.aspect_ratio = plan.aspect_ratio
        if req.feedback and req.feedback.strip():
            fresh_plan, reply, mode = iterate_plan(
                brand,
                PlanMessageRequest(
                    plan=fresh_plan,
                    history=[],
                    user_message=req.feedback.strip(),
                ),
            )
            fresh_plan.status = "revising"
            return fresh_plan, f"Switched to a fresh angle and applied your feedback:\n{reply}", mode
        fresh_plan.status = "disapproved"
        return (
            fresh_plan,
            f"Discarded previous angle and pivoted to **{fresh_plan.hook_pillar}**. Let me know what else to adjust!",
            "reset",
        )

    # revise
    feedback = (req.feedback or "").strip()
    if not feedback:
        # Cycle to next hook pillar + tighten visual pacing when Revise clicked without note
        pillars = brand.taste.hook_pillars or [plan.hook_pillar]
        next_pillar = pillars[(pillars.index(plan.hook_pillar) + 1) % len(pillars)] if plan.hook_pillar in pillars else pillars[0]
        plan.hook_pillar = next_pillar
        plan.status = "revising"
        return (
            plan,
            f"Revised the plan to a sharper hook angle: **{next_pillar}**. Want any specific duration, audience, or CTA change?",
            "revised_cycle",
        )

    revised, reply, mode = iterate_plan(
        brand,
        PlanMessageRequest(plan=plan, history=[], user_message=feedback),
    )
    if feedback not in revised.revision_notes:
        revised.revision_notes.append(feedback)
    revised.status = "revising"
    return revised, reply, mode
