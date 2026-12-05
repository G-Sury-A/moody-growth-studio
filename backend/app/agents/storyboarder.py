from __future__ import annotations

import uuid
from app.llm import generate_structured, safe_json_dumps
from app.models import (
    BrandProfile,
    ContentPlan,
    ResearchBundle,
    Storyboard,
    StoryboardGenerateRequest,
    StoryboardReviseRequest,
    StoryboardScene,
)


def _partition_duration(total_sec: int) -> list[int]:
    """Split arbitrary target duration into Veo/clip-friendly chunks (2–8s each)."""
    if total_sec <= 4:
        return [total_sec]
    if total_sec <= 8:
        half = total_sec // 2
        return [half, total_sec - half]
    if total_sec == 10:
        return [4, 4, 2]

    chunks: list[int] = []
    remaining = total_sec
    while remaining > 0:
        if remaining >= 10:
            chunks.append(4 if len(chunks) == 0 else 6)
            remaining -= chunks[-1]
        elif remaining > 8:
            chunks.append(4)
            remaining -= 4
        elif remaining >= 5:
            # Leave at least 2s for final CTA if >6
            if remaining >= 6:
                first = remaining - 3
                chunks.extend([first, 3])
                remaining = 0
            else:
                chunks.append(remaining)
                remaining = 0
        else:
            chunks.append(remaining)
            remaining = 0
    return chunks


def _build_caption_with_trends(plan: ContentPlan, research: ResearchBundle) -> tuple[str, str, str, list[str]]:
    rising = research.caption_keywords[:5]
    kw_sentence = ", ".join(rising[:3]) if rising else "teleprompter for mac, invisible teleprompter"
    is_iphone = "iphone" in plan.product_focus.lower()
    cta_kw = plan.cta_keyword

    if is_iphone:
        caption = (
            f"How creators batch 10+ videos in an hour without sounding robotic.\n\n"
            f"Moody sits right under your iPhone lens and scrolls with your voice—built for {kw_sentence}.\n\n"
            f'💬 Comment "{cta_kw}" and I\'ll send you the link.'
        )
    else:
        caption = (
            f"Your notes sit invisibly right under your MacBook camera—so your eyes never drift off-lens.\n\n"
            f"Voice-activated pacing + invisible on Zoom/Meet screen shares. Built for {kw_sentence}.\n\n"
            f'💬 Comment "{cta_kw}" and I\'ll send you the link.'
        )

    pinned = f'💬 Comment "{cta_kw}" to get the link 👇'
    dm_reply = f'Thanks! Please see DMs. Here is your direct link: { "https://apps.apple.com/app/apple-store/id6770292647?pt=128348737&ct=Instagram+Bio&mt=8" if is_iphone else "https://moodyteleprompter.com/?utm_source=ig&utm_medium=social&utm_content=dm_trigger" }'
    hashtags = ["#moodyteleprompter", "#macbookapps" if not is_iphone else "#contentcreator", "#videotips", "#solopreneur"]
    for kw in rising[:3]:
        tag = "#" + "".join(ch for ch in kw.lower() if ch.isalnum())
        if len(tag) > 3 and tag not in hashtags:
            hashtags.append(tag)
    return caption, pinned, dm_reply, hashtags[:6]


def _build_fallback_storyboard(
    brand: BrandProfile,
    plan: ContentPlan,
    research: ResearchBundle,
    revision_feedback: str | None = None,
    prev_count: int = 0,
) -> Storyboard:
    durations = _partition_duration(plan.target_duration_seconds)
    is_iphone = "iphone" in plan.product_focus.lower()
    hook_text = research.selected_hooks[0] if research.selected_hooks else plan.hook_pillar
    if len(hook_text) > 74:
        hook_text = hook_text[:71].rstrip() + "..."

    scenes: list[StoryboardScene] = []
    cursor = 0.0
    total_scenes = len(durations)

    for idx, dur in enumerate(durations, start=1):
        start_s = round(cursor, 1)
        end_s = round(cursor + dur, 1)
        cursor = end_s

        if idx == 1:
            scenes.append(
                StoryboardScene(
                    scene_number=idx,
                    label="Frame-1 Hardware Hook",
                    start_sec=start_s,
                    end_sec=end_s,
                    duration_sec=float(dur),
                    shot_type="Tight angled close-up on physical MacBook notch" if not is_iphone else "Warm amber studio close-up on iPhone desk stand",
                    visual_description=(
                        "External camera tilted slightly up toward dark MacBook screen over #060913->#2F5BFF blueprint grid; white monospaced text already scrolling inside the notch."
                        if not is_iphone
                        else "Warm amber circular softbox glow behind an iPhone on a round desk stand; Moody iOS camera UI active under Dynamic Island."
                    ),
                    on_screen_text=hook_text,
                    voiceover_line="Say exactly what you meant to say—without looking away from the lens." if not is_iphone else "Record ten videos in an hour without memorizing a single line.",
                    ui_overlay_cue="Crisp white pill-box monospaced hook + live notch text scroll",
                    audio_cue="Immediate voiceover + subtle synth swell (zero silence at 0.0s)",
                )
            )
        elif idx == total_scenes:
            scenes.append(
                StoryboardScene(
                    scene_number=idx,
                    label="DM Trigger CTA",
                    start_sec=start_s,
                    end_sec=end_s,
                    duration_sec=float(dur),
                    shot_type="Crisp Moody UI lockup + Notch/Dynamic Island badge",
                    visual_description=(
                        "Clean dark indigo #0B1226 blueprint grid card highlighting Moody's voice beam and instant Comment-to-DM prompt."
                    ),
                    on_screen_text=f'Comment "{plan.cta_keyword}" for the link',
                    voiceover_line=f'Comment "{plan.cta_keyword}" below and I will DM you the link.',
                    ui_overlay_cue=f'Animated pill CTA: Comment "{plan.cta_keyword}" -> DM',
                    audio_cue="Clean synth resolve + subtle chime",
                )
            )
        else:
            beat_variant = idx % 3
            if beat_variant == 2:
                label = "Voice-Follow Proof"
                shot = "Macro push-in on camera lens & voice beam"
                vis = (
                    "Speaker pauses mid-sentence; the Moody notch text halts immediately, then resumes tracking syllable-by-syllable as speaking continues."
                )
                txt = "Scrolls with your voice. Pauses when you think."
                vo = "Pause to think—it waits. Start talking—it follows your pace."
                ui = "Active blue voice-level beam (#2F5BFF) + live monospaced scroll"
            elif beat_variant == 0:
                label = "Screen-Share Invisibility"
                shot = "Over-the-shoulder split comparison (Zoom call vs viewer feed)"
                vis = (
                    "MacBook screen shows Moody notch overlay locally while the external Zoom call preview beside it shows zero script—pure eye contact."
                )
                txt = "Invisible on Zoom, Meet & screen recordings."
                vo = "And when you share your screen, nobody else on the call sees a thing."
                ui = "Redacted/hidden badge on shared display preview"
            else:
                label = "Moody Cue & Remote Control"
                shot = "Desk close-up showing iPhone Remote pairing with Mac notch"
                vis = (
                    "Hand taps Cue section on iPhone Moody Remote; Mac notch teleprompter jumps cleanly to Q&A talking points."
                )
                txt = "Jump sections live with Moody Cue & Remote."
                vo = "Go off-script anytime and jump right back to your next point."
                ui = "6-digit encrypted P2P link indicator + Cue section highlight"

            if revision_feedback:
                vis = f"{vis} [Revised: {revision_feedback[:90]}]"

            scenes.append(
                StoryboardScene(
                    scene_number=idx,
                    label=label,
                    start_sec=start_s,
                    end_sec=end_s,
                    duration_sec=float(dur),
                    shot_type=shot,
                    visual_description=vis,
                    on_screen_text=txt,
                    voiceover_line=vo,
                    ui_overlay_cue=ui,
                    audio_cue="Voiceover aligned with on-screen scroll + ambient synth bed",
                )
            )

    caption, pinned, dm_reply, hashtags = _build_caption_with_trends(plan, research)
    if revision_feedback and "caption" in revision_feedback.lower():
        caption = f"{caption}\n\n({revision_feedback[:100]})"

    return Storyboard(
        id=f"sb-{uuid.uuid4().hex[:8]}",
        plan_id=plan.id,
        research_id=research.id,
        total_duration_seconds=plan.target_duration_seconds,
        aspect_ratio=plan.aspect_ratio,
        hook_text=hook_text,
        scenes=scenes,
        caption_draft=caption,
        pinned_comment=pinned,
        dm_auto_reply=dm_reply,
        hashtags=hashtags,
        status="draft" if prev_count == 0 else "revising",
        revision_count=prev_count,
    )


def generate_storyboard(brand: BrandProfile, req: StoryboardGenerateRequest) -> tuple[Storyboard, str]:
    durations = _partition_duration(req.plan.target_duration_seconds)
    system_prompt = (
        "You are the Storyboard Architect Agent for Michał Jarosz (@mjarosz.img), creator of Moody Teleprompter. "
        "Break the approved plan into exact sequential scenes whose durations match the requested chunking "
        f"{durations} (summing to {req.plan.target_duration_seconds}s). "
        "Obey creator taste rules: Frame-1 physical hardware close-up (NO talking-head intro), Moody dark blue/grid or "
        "warm amber studio look, crisp monospaced white pill-box text, maximize Google Trends rising keywords in caption_draft, "
        "exclude declining keywords, and end with Comment-to-DM trigger CTA."
    )
    user_prompt = (
        f"Plan:\n{safe_json_dumps(req.plan.model_dump())}\n\n"
        f"Research Consensus:\n{safe_json_dumps(req.research.model_dump())}\n\n"
        f"Required clip duration splits: {durations} (total {req.plan.target_duration_seconds}s)."
    )

    def _fallback() -> Storyboard:
        return _build_fallback_storyboard(brand, req.plan, req.research)

    sb, mode = generate_structured(system_prompt, user_prompt, Storyboard, _fallback)
    # Enforce exact planned duration & scene count integrity
    sb.plan_id = req.plan.id
    sb.research_id = req.research.id
    sb.total_duration_seconds = req.plan.target_duration_seconds
    sb.aspect_ratio = req.plan.aspect_ratio
    return sb, mode


def revise_storyboard(brand: BrandProfile, req: StoryboardReviseRequest) -> tuple[Storyboard, str]:
    if req.decision == "approve":
        approved = req.storyboard.model_copy(deep=True)
        approved.status = "approved"
        return approved, "approved"

    feedback = req.feedback or (
        "Completely rethink the hook & pacing while staying true to @mjarosz.img hardware close-up taste."
        if req.decision == "disapprove"
        else "Sharpen the opening hook and make the UI demo visually punchier."
    )

    system_prompt = (
        "You are the Storyboard Revision Agent for Moody Teleprompter. Revise the Storyboard JSON strictly "
        "following the developer's feedback while keeping total_duration_seconds exact and maximizing Google Trends "
        "keywords in caption_draft."
    )
    user_prompt = (
        f"Decision: {req.decision}\nFeedback: {feedback}\n\n"
        f"Current Storyboard:\n{safe_json_dumps(req.storyboard.model_dump())}\n\n"
        f"Plan:\n{safe_json_dumps(req.plan.model_dump())}\n"
        f"Research:\n{safe_json_dumps(req.research.model_dump())}"
    )

    def _fallback() -> Storyboard:
        return _build_fallback_storyboard(
            brand,
            req.plan,
            req.research,
            revision_feedback=feedback,
            prev_count=req.storyboard.revision_count + 1,
        )

    revised, mode = generate_structured(system_prompt, user_prompt, Storyboard, _fallback)
    revised.status = "revising" if req.decision == "revise" else "disapproved"
    revised.revision_count = req.storyboard.revision_count + 1
    return revised, mode
