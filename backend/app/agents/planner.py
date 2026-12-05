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


def build_default_plan(brand: BrandProfile, req: PlanStartRequest | None = None) -> tuple[ContentPlan, PlanChatMessage]:
    """Create the initial taste-seeded ContentPlan and welcoming agent message."""
    duration = (req.override_duration_seconds if req and req.override_duration_seconds else 10)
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
    hook_pillar = (
        brand.taste.hook_pillars[2] if is_iphone else brand.taste.hook_pillars[0]
    )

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
        dm_funnel_copy=f'Comment "{cta_kw}" to get the link -> Auto-DM: "Thanks! Please see DMs." + UTM link',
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
            "Want to change the **duration** (e.g., 10s, 15s, 30s, or 60s), switch to **Moody for iPhone / Moody Cue**, "
            "or adjust the tone? Tell me what to tweak, or click **Approve Plan** to launch the Research Panel."
        ),
    )
    return plan, intro_msg


def _apply_heuristic_edits(plan: ContentPlan, user_text: str) -> tuple[ContentPlan, str]:
    updated = plan.model_copy(deep=True)
    lower = user_text.lower()
    changes: list[str] = []

    # Duration detection (e.g. "30s", "30 seconds", "15-second", "1 minute", "1-min")
    min_match = re.search(r"(\d+)[\s-]*(?:min|minute|minutes)\b", lower)
    sec_match = re.search(r"(\d+)[\s-]*(?:s|sec|secs|second|seconds)\b", lower)
    if min_match:
        new_dur = max(3, min(120, int(min_match.group(1)) * 60))
        updated.target_duration_seconds = new_dur
        changes.append(f"set duration to **{new_dur}s**")
    elif sec_match:
        new_dur = max(3, min(120, int(sec_match.group(1))))
        updated.target_duration_seconds = new_dur
        changes.append(f"set duration to **{new_dur}s**")

    # Product focus switch
    if "iphone" in lower or "ios" in lower or "mobile" in lower:
        updated.product_focus = "Moody – Teleprompter for iPhone"
        updated.cta_keyword = "App"
        updated.dm_funnel_copy = 'Comment "App" to get the link -> Auto-DM: "Thanks! Please see DMs." + App Store campaign link'
        updated.visual_direction = "Warm amber studio desk lamp + physical iPhone on round stand showing Dynamic Island script & face UI."
        updated.hook_pillar = "Creator Velocity & Anti-Stigma ('How do you record 10 videos in an hour?')"
        changes.append("shifted focus to **Moody for iPhone** (`Comment \"App\"` CTA & amber studio setup)")
    elif "remote" in lower or "cue" in lower:
        updated.product_focus = "Moody Remote Control & Cue"
        updated.cta_keyword = "Moody"
        updated.dm_funnel_copy = 'Comment "Moody" to get the link -> Auto-DM: "Thanks! Please see DMs."'
        updated.visual_direction = "MacBook notch prompter paired with iPhone Moody Remote in hand showing haptic Cue section jumping."
        updated.key_message = "Jump to any script section mid-call with encrypted haptic iPhone control—never lose your place in Q&A."
        changes.append("highlighted **Moody Cue & Remote Control**")
    elif "mac" in lower or "notch" in lower or "screen record" in lower:
        updated.product_focus = "Moody – Teleprompter for Mac (Notch)"
        updated.cta_keyword = "Moody"
        updated.dm_funnel_copy = 'Comment "Moody" to get the link -> Auto-DM: "Thanks! Please see DMs."'
        updated.visual_direction = "External close-up of MacBook notch on deep blue/indigo grid (#060913 -> #2F5BFF), Frame-1 monospaced scroll."
        changes.append("locked focus onto **Moody for Mac (Notch)**")

    # Hook pillar / angle adjustments
    if "expert" in lower or "founder" in lower or "coach" in lower or "consult" in lower:
        updated.hook_pillar = "Expert Camera-Freeze Pain Point ('You're the expert. The camera just keeps making you forget it.')"
        updated.target_audience_segment = "Founders, coaches, consultants & real estate pros who freeze on camera"
        changes.append("aligned hook to the **Expert Pain Point** pillar (298k-proven angle)")
    elif "curios" in lower or "secret" in lower or "nobody told" in lower or "point" in lower:
        updated.hook_pillar = "Hidden Mac Trick Curiosity ('Why did nobody tell me you can put an invisible prompter in your notch?')"
        changes.append("switched hook to **Hidden Mac Trick Curiosity**")
    elif "screen" in lower or "zoom" in lower or "meet" in lower or "invisib" in lower:
        updated.key_message = "Invisible on Zoom, Google Meet & screen recordings—your audience only sees natural eye contact."
        changes.append("emphasized **screen-share invisibility**")

    if "price" in lower or "39" in lower or "subscription" in lower:
        updated.key_message += " One-time $39 license, zero recurring subscription."
        changes.append("added **$39 one-time anti-subscription** angle")

    if "synth" in lower or "music" in lower or "no voice" in lower or "silent" in lower:
        updated.audio_direction = "Ambient electronic synth bed (Hotel Pools / Airmow style) + fast monospaced on-screen beats."
        changes.append("updated audio to **ambient synth + visual text**")

    if "16:9" in lower or "youtube" in lower or "landscape" in lower:
        updated.aspect_ratio = "16:9"
        changes.append("changed aspect ratio to **16:9**")
    elif "9:16" in lower or "reel" in lower or "vertical" in lower:
        updated.aspect_ratio = "9:16"

    if not changes:
        updated.revision_notes.append(user_text)
        updated.key_message = f"{updated.key_message} (Tailored: {user_text[:120]})"
        changes.append("incorporated your custom note into the strategy")

    updated.title = f"{updated.target_duration_seconds}s {updated.product_focus.split('–')[0].strip()} Reel"
    updated.status = "revising"
    reply = (
        f"Updated the content plan: {', '.join(changes)}.\n\n"
        f"Current spec: **{updated.target_duration_seconds}s** ({updated.aspect_ratio}) for **{updated.product_focus}** "
        f"using `{updated.cta_keyword}` DM trigger. Review the updated card and click **Approve Plan** whenever you're ready!"
    )
    return updated, reply


def iterate_plan(brand: BrandProfile, req: PlanMessageRequest) -> tuple[ContentPlan, str, str]:
    system_prompt = (
        "You are the Lead Social Content Strategist Agent for Michał Jarosz (@mjarosz.img), creator of Moody Teleprompter. "
        "You deeply know his winning creative formula (Frame-1 physical MacBook notch or warm amber iPhone stand close-ups, "
        "zero talking-head intro, 4 proven hook pillars, Comment 'Moody'/'App' ManyChat DM triggers) and his failures "
        "(talking-head split screens, static carousels, leading with $39 price in Reel captions). "
        "Update the ContentPlan JSON cleanly according to the developer's request—especially respecting requested target_duration_seconds "
        "(anywhere from 3s to 120s), product focus, hook angle, or aesthetic adjustments—and give a concise, actionable reply."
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
            "Proceed to **Stage 3: Multi-Agent Research & Google Trends Panel**."
        )
        return plan, msg, "approved"

    if req.decision == "disapprove":
        fresh_plan, _ = build_default_plan(
            brand,
            PlanStartRequest(
                override_duration_seconds=plan.target_duration_seconds,
            ),
        )
        if req.feedback:
            fresh_plan, reply, mode = iterate_plan(
                brand,
                PlanMessageRequest(
                    plan=fresh_plan,
                    history=[],
                    user_message=f"Reject previous angle and build a fresh plan with this feedback: {req.feedback}",
                ),
            )
            fresh_plan.status = "revising"
            return fresh_plan, reply, mode
        fresh_plan.status = "disapproved"
        return fresh_plan, "Previous plan discarded and reset to a fresh taste-seeded draft. Tell me what direction you'd prefer!", "reset"

    # revise
    feedback = req.feedback or "Make the hook sharper and increase retention."
    revised, reply, mode = iterate_plan(
        brand,
        PlanMessageRequest(plan=plan, history=[], user_message=feedback),
    )
    revised.status = "revising"
    return revised, reply, mode
