from __future__ import annotations

import math
import shutil
import subprocess
import time
import uuid
from pathlib import Path
from typing import Optional

from PIL import Image, ImageDraw, ImageFont


def _ffmpeg_bin() -> str:
    return shutil.which("ffmpeg") or ("/opt/homebrew/bin/ffmpeg" if Path("/opt/homebrew/bin/ffmpeg").exists() else "ffmpeg")

from app.config import RENDERS_DIR, settings
from app.llm import generate_structured, safe_json_dumps
from app.models import (
    BrandProfile,
    ClipAllocation,
    ClipPlanPanelBundle,
    ContentPlan,
    PanelTurn,
    ResearchBundle,
    Storyboard,
    StoryboardScene,
    VideoApprovalRequest,
    VideoClipArtifact,
    VideoCreateRequest,
    VideoPlanRequest,
    VideoProjectResult,
)

# Estimated per-second generation benchmarks (USD) for cost-optimization routing
COST_PER_SEC = {
    "veo_standard": 0.40,
    "veo_fast": 0.15,
    "omni_adapter": 0.12,
    "programmatic_ui": 0.00,
}


def _snap_veo_duration(seconds: float) -> int:
    """Veo supports discrete clip lengths (4s, 6s, 8s); programmatic UI matches exact duration."""
    if seconds <= 4:
        return 4
    if seconds <= 6:
        return 6
    return 8


def _load_font(size: int, mono: bool = False) -> ImageFont.ImageFont:
    candidates = (
        [
            "/System/Library/Fonts/SFNSMono.ttf",
            "/System/Library/Fonts/Menlo.ttc",
            "/Library/Fonts/Courier New.ttf",
        ]
        if mono
        else [
            "/System/Library/Fonts/SFNS.ttf",
            "/System/Library/Fonts/Helvetica.ttc",
            "/System/Library/Fonts/Supplemental/Arial.ttf",
        ]
    )
    for path in candidates:
        if Path(path).exists():
            try:
                return ImageFont.truetype(path, size=size)
            except Exception:
                continue
    return ImageFont.load_default()


def _wrap_text(text: str, draw: ImageDraw.ImageDraw, font: ImageFont.ImageFont, max_width: int) -> list[str]:
    words = text.split()
    lines: list[str] = []
    current = ""
    for w in words:
        test = f"{current} {w}".strip()
        bbox = draw.textbbox((0, 0), test, font=font)
        if bbox[2] - bbox[0] <= max_width or not current:
            current = test
        else:
            lines.append(current)
            current = w
    if current:
        lines.append(current)
    return lines


def build_clip_plan_panel(brand: BrandProfile, req: VideoPlanRequest) -> tuple[ClipPlanPanelBundle, str]:
    """Panel of agents decides clip allocation across Veo Fast, Veo Standard, Omni, and Programmatic UI."""
    sb = req.storyboard
    plan = req.plan
    is_iphone = "iphone" in plan.product_focus.lower()

    def _fallback() -> ClipPlanPanelBundle:
        allocations: list[ClipAllocation] = []
        total_cost = 0.0
        naive_cost = 0.0

        for idx, scene in enumerate(sb.scenes):
            dur_int = max(2, int(round(scene.duration_sec)))
            naive_billable = _snap_veo_duration(dur_int)
            naive_c = round(naive_billable * COST_PER_SEC["veo_standard"], 2)
            naive_cost += naive_c

            is_cta = idx == len(sb.scenes) - 1 or "cta" in scene.label.lower()
            is_ui_heavy = "screen-share" in scene.label.lower() or "cue" in scene.label.lower()

            if is_cta or is_ui_heavy:
                engine = "programmatic_ui"
                disp = "Programmatic UI + FFmpeg ($0/s)"
                est_c = 0.0
                constraint = "Exact duration fit; prevents AI video text garbling on UI & Comment-to-DM CTA."
                rationale = "Text-dense UI overlays & CTA cards look 10x sharper via crisp vector/FFmpeg rendering at zero API cost."
                prompt = (
                    f"Programmatic 9:16 Moody dark-blue grid (#060913/#2F5BFF) render: {scene.ui_overlay_cue}. "
                    f"Pill caption: '{scene.on_screen_text}'."
                )
            elif idx == 0:
                engine = "veo_standard" if dur_int >= 4 else "veo_fast"
                disp = "Google Veo 3.1 Standard" if engine == "veo_standard" else "Google Veo 3.1 Fast"
                billable = _snap_veo_duration(dur_int)
                est_c = round(billable * COST_PER_SEC[engine], 2)
                constraint = f"VO constraint: {billable}s clip trimmed cleanly to {dur_int}s in 9:16; no tiny readable text inside prompt."
                rationale = "Frame 1 is the scroll-stopper—allocate higher visual fidelity on physical hardware lighting."
                if is_iphone:
                    prompt = (
                        "Vertical 9:16 shallow-depth close-up of a sleek modern iPhone mounted on a matte black round desk stand "
                        "in a dark moody studio, warm amber circular softbox key light behind the device, subtle glowing blue interface "
                        "above Dynamic Island, cinematic 35mm macro lens, crisp metallic edges, smooth subtle push-in."
                    )
                else:
                    prompt = (
                        "Vertical 9:16 angled macro shot of a Space Black MacBook Pro screen in a dimly lit minimalist studio, "
                        "deep midnight blue gradient wallpaper with subtle blueprint grid lines (#060913 to #2F5BFF), "
                        "soft glowing rectangular teleprompter bar beneath the camera notch, dramatic rim light, smooth gentle camera drift."
                    )
            else:
                # Middle B-roll / demo clips: route to Omni if configured, else Veo Fast
                if settings.has_omni:
                    engine = "omni_adapter"
                    disp = settings.omni_provider_name
                else:
                    engine = "veo_fast"
                    disp = "Google Veo 3.1 Fast (Cost-Optimized)"
                billable = _snap_veo_duration(dur_int)
                est_c = round(billable * COST_PER_SEC[engine], 2)
                constraint = f"VO constraint: {billable}s fast-tier generation trimmed to {dur_int}s; UI captions composited in FFmpeg."
                rationale = "Secondary B-roll & studio reaction beats perform identically on Veo Fast/Omni at ~62–70% lower cost."
                prompt = (
                    "Vertical 9:16 moody desk setup B-roll: creator hands gesturing naturally near a glowing MacBook webcam notch "
                    "and soft blue ambient monitor backlight, dark obsidian studio atmosphere, shallow depth of field, clean natural motion."
                )

            total_cost += est_c
            allocations.append(
                ClipAllocation(
                    scene_number=scene.scene_number,
                    label=scene.label,
                    duration_sec=dur_int,
                    assigned_engine=engine,
                    engine_display_name=disp,
                    rationale=rationale,
                    estimated_cost_usd=est_c,
                    naive_veo_standard_cost_usd=naive_c,
                    vo_constraint_note=constraint,
                    model_prompt=prompt,
                    negative_prompt="garbled text, distorted laptop notch, cartoonish CGI, talking head face-cam, bright white daylight, watermark",
                )
            )

        savings = round(((naive_cost - total_cost) / naive_cost) * 100.0, 1) if naive_cost > 0 else 0.0
        dialogue = [
            PanelTurn(
                speaker="VO Constraint Engineer",
                role="Veo & Multi-Model Limits",
                stance="Enforce 4s/6s/8s Clip Snap & Trim",
                point=(
                    f"Google Veo generates fixed 4s, 6s, or 8s clips and struggles with small crisp UI typography. "
                    f"We'll keep AI prompts purely cinematic/hardware-focused and composite Moody's monospaced pill captions in FFmpeg."
                ),
            ),
            PanelTurn(
                speaker="Cost & Model Router",
                role="Unit Economics Optimizer",
                stance=f"Cut Generation Cost by {savings}%",
                point=(
                    f"Generating all {sb.total_duration_seconds}s on Veo Standard would cost ~${naive_cost:.2f}. "
                    f"By routing Frame-1 hero to Veo, mid-B-roll to Veo Fast/Omni, and UI/CTA cards to Programmatic FFmpeg ($0), "
                    f"total estimated spend drops to ${total_cost:.2f}."
                ),
            ),
            PanelTurn(
                speaker="Paka Prompting Agent",
                role="Moody Visual Prompt Architect",
                stance="Lock Brand Palette & Framing",
                point=(
                    "Every prompt specifies 9:16 vertical framing, #060913/#2F5BFF blueprint blue or #F59E0B warm amber lighting, "
                    "physical hardware depth-of-field, and strict negative prompts against distorted notch geometry."
                ),
            ),
        ]

        return ClipPlanPanelBundle(
            storyboard_id=sb.id,
            total_duration_seconds=sb.total_duration_seconds,
            panel_dialogue=dialogue,
            allocations=allocations,
            total_estimated_cost_usd=round(total_cost, 2),
            naive_cost_usd=round(naive_cost, 2),
            savings_percent=savings,
        )

    sys_p = (
        "You are the Video Clip-Allocation Panel & Paka Prompting Agent. Assign each scene in the storyboard to one of: "
        "'veo_standard' ($0.40/s), 'veo_fast' ($0.15/s), 'omni_adapter' ($0.12/s), or 'programmatic_ui' ($0.00/s). "
        "Respect Google Veo constraints (4s/6s/8s clips, avoid asking Veo to render readable UI paragraphs—use programmatic_ui "
        "for text-heavy CTA/UI scenes and FFmpeg overlays). Maximize visual quality while minimizing total cost."
    )
    usr_p = (
        f"Storyboard:\n{safe_json_dumps(sb.model_dump())}\n"
        f"Brand Palette:\n{safe_json_dumps([c.model_dump() for c in brand.color_palette])}\n"
        f"Omni configured: {settings.has_omni}"
    )

    bundle, mode = generate_structured(sys_p, usr_p, ClipPlanPanelBundle, _fallback)
    return bundle, mode


def _render_moody_clip_ffmpeg(
    out_path: Path,
    scene: StoryboardScene,
    alloc: ClipAllocation,
    is_iphone: bool,
    aspect_ratio: str,
) -> None:
    """Render an authentic Moody-branded animated MP4 clip via Pillow frames + FFmpeg."""
    if aspect_ratio == "16:9":
        w, h = 1280, 720
    elif aspect_ratio == "1:1":
        w, h = 1080, 1080
    else:
        w, h = 720, 1280

    fps = 24
    dur = max(1.5, float(alloc.duration_sec))
    total_frames = max(24, int(round(dur * fps)))

    font_hook = _load_font(34 if w <= 720 else 40, mono=True)
    font_script = _load_font(22 if w <= 720 else 26, mono=True)
    font_badge = _load_font(18, mono=True)
    font_small = _load_font(16, mono=False)

    # Pre-draw static moody background with blueprint grid
    bg = Image.new("RGB", (w, h), (6, 9, 19))
    bg_draw = ImageDraw.Draw(bg)
    for y in range(h):
        t = y / max(1, h - 1)
        r = int(6 + t * 14)
        g = int(9 + t * 18)
        b = int(19 + t * 48)
        bg_draw.line([(0, y), (w, y)], fill=(r, g, b))

    # Glow halo
    cx, cy = w // 2, int(h * 0.48)
    prompt_lower = (alloc.model_prompt or "").lower()
    use_amber = any(k in prompt_lower for k in ("amber", "warm", "sunset", "gold", "orange"))
    use_green_text = any(k in prompt_lower for k in ("green", "emerald", "terminal", "matrix", "neon"))
    use_minimal = any(k in prompt_lower for k in ("minimal", "clean", "studio", "high-contrast", "monochrome"))

    for rad in range(280, 20, -18):
        alpha_factor = (280 - rad) / 280.0
        if use_amber or is_iphone:
            col = (
                min(255, int(14 + alpha_factor * 115)),
                min(255, int(16 + alpha_factor * 58)),
                min(255, int(22 + alpha_factor * 18)),
            )
        elif use_minimal:
            col = (
                min(255, int(18 + alpha_factor * 52)),
                min(255, int(20 + alpha_factor * 56)),
                min(255, int(28 + alpha_factor * 68)),
            )
        else:
            col = (
                min(255, int(10 + alpha_factor * 32)),
                min(255, int(16 + alpha_factor * 72)),
                min(255, int(38 + alpha_factor * 175)),
            )
        bg_draw.ellipse([cx - rad, cy - rad, cx + rad, cy + rad], outline=col, width=4)

    # Blueprint grid
    grid_step = 40
    for gx in range(0, w, grid_step):
        bg_draw.line([(gx, 0), (gx, h)], fill=(22, 34, 68), width=1)
    for gy in range(0, h, grid_step):
        bg_draw.line([(0, gy), (w, gy)], fill=(22, 34, 68), width=1)

    cmd = [
        _ffmpeg_bin(),
        "-y",
        "-f",
        "rawvideo",
        "-vcodec",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-s",
        f"{w}x{h}",
        "-r",
        str(fps),
        "-i",
        "-",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-preset",
        "veryfast",
        "-crf",
        "23",
        str(out_path),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    assert proc.stdin is not None

    custom_prompt_note = (alloc.model_prompt or "").strip()
    prompt_excerpt = custom_prompt_note[:68] + ("..." if len(custom_prompt_note) > 68 else "")
    script_text = (
        scene.voiceover_line
        + "  •  Voice-activated scroll follows your pace seamlessly and hides during screen sharing."
    )
    script_fill = (52, 211, 153) if use_green_text else ((251, 191, 36) if use_amber else (226, 232, 240))

    try:
        for f_idx in range(total_frames):
            progress = f_idx / max(1, total_frames - 1)
            frame = bg.copy()
            d = ImageDraw.Draw(frame)

            # Hardware frame (MacBook Notch or iPhone Dynamic Island)
            if is_iphone:
                pw, ph = int(w * 0.62), int(h * 0.50)
                px0, py0 = (w - pw) // 2, int(h * 0.28)
                px1, py1 = px0 + pw, py0 + ph
                d.rounded_rectangle([px0, py0, px1, py1], radius=36, fill=(11, 18, 38), outline=(96, 165, 250), width=3)
                # Dynamic Island + Prompter box
                di_w, di_h = int(pw * 0.34), 22
                d.rounded_rectangle([(w - di_w) // 2, py0 + 14, (w + di_w) // 2, py0 + 14 + di_h], radius=11, fill=(0, 0, 0))
                prompter_box = [px0 + 22, py0 + 48, px1 - 22, py0 + 170]
            else:
                mw, mh = int(w * 0.84), int(h * 0.36)
                mx0, my0 = (w - mw) // 2, int(h * 0.34)
                mx1, my1 = mx0 + mw, my0 + mh
                d.rounded_rectangle([mx0, my0, mx1, my1], radius=20, fill=(10, 15, 32), outline=(65, 95, 175), width=3)
                # MacBook notch
                nw, nh = 120, 26
                d.rounded_rectangle([(w - nw) // 2, my0, (w + nw) // 2, my0 + nh], radius=8, fill=(2, 4, 8))
                d.ellipse([w // 2 - 4, my0 + 8, w // 2 + 4, my0 + 16], fill=(47, 91, 255))
                # Moody notch overlay bar right below notch
                prompter_box = [w // 2 - int(mw * 0.38), my0 + nh + 4, w // 2 + int(mw * 0.38), my0 + nh + 124]

            prompter_outline = (52, 211, 153) if use_green_text else ((245, 158, 11) if use_amber else (47, 91, 255))
            d.rounded_rectangle(prompter_box, radius=14, fill=(6, 9, 19), outline=prompter_outline, width=2)

            # Scrolling monospaced script inside prompter
            box_w = prompter_box[2] - prompter_box[0] - 24
            wrapped_script = _wrap_text(script_text, d, font_script, box_w)
            scroll_offset = int(progress * 52)
            for li, line in enumerate(wrapped_script[:4]):
                ly = prompter_box[1] + 14 + li * 28 - (scroll_offset % 28)
                if prompter_box[1] + 4 <= ly <= prompter_box[3] - 24:
                    alpha_col = script_fill if li == 1 else (165, 185, 225)
                    d.text((prompter_box[0] + 14, ly), line, font=font_script, fill=alpha_col)

            # Animated voice beam bar
            beam_y = prompter_box[3] - 10
            beam_w = int((prompter_box[2] - prompter_box[0] - 28) * (0.35 + 0.55 * abs(math.sin(progress * math.pi * 4))))
            d.rounded_rectangle(
                [prompter_box[0] + 14, beam_y, prompter_box[0] + 14 + beam_w, beam_y + 4],
                radius=2,
                fill=prompter_outline,
            )

            # Top badge showing engine + scene label
            badge = f"CLIP {scene.scene_number} • {scene.label.upper()} • {alloc.assigned_engine.upper()}"
            d.rounded_rectangle([32, 46, w - 32, 86], radius=12, fill=(14, 23, 48), outline=(47, 91, 255), width=1)
            d.text((48, 56), badge[:48], font=font_badge, fill=(147, 197, 253))

            # White pill-box hook caption (Moody signature)
            hook_lines = _wrap_text(scene.on_screen_text, d, font_hook, w - 120)[:3]
            pill_y = int(h * 0.14)
            for line in hook_lines:
                lb = d.textbbox((0, 0), line, font=font_hook)
                tw, th = lb[2] - lb[0], lb[3] - lb[1]
                px_start = (w - tw) // 2 - 18
                d.rounded_rectangle([px_start, pill_y - 8, px_start + tw + 36, pill_y + th + 12], radius=12, fill=(248, 250, 252))
                d.text(((w - tw) // 2, pill_y), line, font=font_hook, fill=(6, 9, 19))
                pill_y += th + 28

            # Bottom UI cue footer & prompt echo
            if prompt_excerpt:
                pf = prompt_excerpt
                pfb = d.textbbox((0, 0), pf, font=font_small)
                d.text(((w - (pfb[2] - pfb[0])) // 2, h - 102), pf, font=font_small, fill=script_fill)
            footer = f"moodyteleprompter.com  •  {scene.start_sec:.0f}s–{scene.end_sec:.0f}s"
            fb = d.textbbox((0, 0), footer, font=font_small)
            d.text(((w - (fb[2] - fb[0])) // 2, h - 72), footer, font=font_small, fill=(148, 163, 184))

            proc.stdin.write(frame.tobytes())

        proc.stdin.close()
        stderr = proc.stderr.read().decode("utf-8", errors="ignore") if proc.stderr else ""
        rc = proc.wait(timeout=30)
        if rc != 0:
            raise RuntimeError(f"FFmpeg clip encode failed ({rc}): {stderr[-300:]}")
    finally:
        if proc.stdin and not proc.stdin.closed:
            proc.stdin.close()


def _try_generate_veo_clip(out_path: Path, alloc: ClipAllocation, aspect_ratio: str) -> bool:
    """Attempt live Google Veo generation via google-genai when GEMINI_API_KEY is present."""
    if not settings.has_gemini:
        return False
    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=settings.gemini_api_key)
        model_name = (
            settings.veo_standard_model
            if alloc.assigned_engine == "veo_standard"
            else settings.veo_fast_model
        )
        veo_dur = _snap_veo_duration(alloc.duration_sec)
        operation = client.models.generate_videos(
            model=model_name,
            prompt=alloc.model_prompt,
            config=types.GenerateVideosConfig(
                aspect_ratio=aspect_ratio if aspect_ratio in {"9:16", "16:9"} else "9:16",
                duration_seconds=veo_dur,
                negative_prompt=alloc.negative_prompt,
            ),
        )
        deadline = time.time() + 150
        while not operation.done and time.time() < deadline:
            time.sleep(5)
            operation = client.operations.get(operation)

        if operation.done and getattr(operation, "response", None):
            gen_videos = getattr(operation.response, "generated_videos", None) or []
            if gen_videos:
                video_obj = gen_videos[0]
                client.files.download(file=video_obj.video)
                video_obj.video.save(str(out_path))
                return out_path.exists() and out_path.stat().st_size > 0
    except Exception:
        return False
    return False


def _try_generate_omni_clip(out_path: Path, alloc: ClipAllocation, aspect_ratio: str) -> bool:
    """Call configurable Omni HTTP endpoint when OMNI_API_URL & OMNI_API_KEY are set."""
    if not settings.has_omni:
        return False
    try:
        import httpx

        resp = httpx.post(
            settings.omni_api_url,
            headers={"Authorization": f"Bearer {settings.omni_api_key}"},
            json={
                "prompt": alloc.model_prompt,
                "negative_prompt": alloc.negative_prompt,
                "duration": _snap_veo_duration(alloc.duration_sec),
                "aspect_ratio": aspect_ratio,
            },
            timeout=90.0,
        )
        if resp.status_code == 200:
            data = resp.json()
            video_url = data.get("video_url") or data.get("url")
            if video_url:
                vid = httpx.get(video_url, timeout=60.0)
                if vid.status_code == 200 and vid.content:
                    out_path.write_bytes(vid.content)
                    return True
    except Exception:
        return False
    return False


def _stitch_clips_with_audio(
    clip_paths: list[Path],
    target_duration: int,
    final_path: Path,
    aspect_ratio: str,
) -> None:
    """Normalize resolution/fps, concatenate clips, add subtle ambient synth audio, trim to exact duration."""
    w, h = (1280, 720) if aspect_ratio == "16:9" else (1080, 1080) if aspect_ratio == "1:1" else (720, 1280)
    normalized_paths: list[Path] = []

    for i, cpath in enumerate(clip_paths):
        norm_p = cpath.with_name(f"norm_{i}_{cpath.name}")
        norm_cmd = [
            _ffmpeg_bin(),
            "-y",
            "-i",
            str(cpath),
            "-vf",
            f"scale={w}:{h}:force_original_aspect_ratio=decrease,pad={w}:{h}:(ow-iw)/2:(oh-ih)/2:color=#060913,fps=24",
            "-an",
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-preset",
            "veryfast",
            str(norm_p),
        ]
        subprocess.run(norm_cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        normalized_paths.append(norm_p)

    concat_list = final_path.with_suffix(".txt")
    concat_list.write_text(
        "\n".join(f"file '{p.resolve()}'" for p in normalized_paths),
        encoding="utf-8",
    )

    # Concatenate video + synthesize a warm minimal ambient synth pad audio track
    stitch_cmd = [
        _ffmpeg_bin(),
        "-y",
        "-f",
        "concat",
        "-safe",
        "0",
        "-i",
        str(concat_list),
        "-f",
        "lavfi",
        "-i",
        f"sine=frequency=110:duration={target_duration},volume=0.06",
        "-f",
        "lavfi",
        "-i",
        f"sine=frequency=164.81:duration={target_duration},volume=0.04",
        "-filter_complex",
        "[1:a][2:a]amix=inputs=2:duration=shortest,afade=t=in:st=0:d=0.4,afade=t=out:st="
        f"{max(0.2, target_duration - 0.6):.2f}:d=0.6[aout]",
        "-map",
        "0:v",
        "-map",
        "[aout]",
        "-t",
        str(target_duration),
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-b:a",
        "128k",
        "-movflags",
        "+faststart",
        str(final_path),
    ]
    subprocess.run(stitch_cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)


def execute_video_creation(req: VideoCreateRequest) -> VideoProjectResult:
    job_id = uuid.uuid4().hex[:10]
    job_dir = RENDERS_DIR / job_id
    job_dir.mkdir(parents=True, exist_ok=True)

    is_iphone = "iphone" in req.plan.product_focus.lower()
    aspect = req.storyboard.aspect_ratio or req.plan.aspect_ratio or "9:16"
    scene_map = {s.scene_number: s for s in req.storyboard.scenes}

    clip_artifacts: list[VideoClipArtifact] = []
    clip_paths: list[Path] = []
    used_modes: set[str] = set()

    for alloc in req.clip_plan.allocations:
        scene = scene_map.get(alloc.scene_number) or req.storyboard.scenes[0]
        clip_name = f"clip_{alloc.scene_number}_{alloc.assigned_engine}.mp4"
        clip_path = job_dir / clip_name

        mode_used = "programmatic_ui"
        if alloc.assigned_engine in {"veo_fast", "veo_standard"}:
            if _try_generate_veo_clip(clip_path, alloc, aspect):
                mode_used = "live_veo"
            else:
                _render_moody_clip_ffmpeg(clip_path, scene, alloc, is_iphone, aspect)
                mode_used = "demo_synth"
        elif alloc.assigned_engine == "omni_adapter":
            if _try_generate_omni_clip(clip_path, alloc, aspect):
                mode_used = "live_omni"
            else:
                _render_moody_clip_ffmpeg(clip_path, scene, alloc, is_iphone, aspect)
                mode_used = "demo_synth"
        else:
            _render_moody_clip_ffmpeg(clip_path, scene, alloc, is_iphone, aspect)
            mode_used = "programmatic_ui"

        used_modes.add(mode_used)
        clip_paths.append(clip_path)
        clip_artifacts.append(
            VideoClipArtifact(
                scene_number=alloc.scene_number,
                engine_used=alloc.engine_display_name,
                mode=mode_used,  # type: ignore[arg-type]
                duration_sec=float(alloc.duration_sec),
                clip_url=f"/renders/{job_id}/{clip_name}",
                prompt_used=alloc.model_prompt,
                status="ready",
            )
        )

    final_name = f"moody_reel_{job_id}.mp4"
    final_path = job_dir / final_name
    _stitch_clips_with_audio(
        clip_paths=clip_paths,
        target_duration=req.storyboard.total_duration_seconds,
        final_path=final_path,
        aspect_ratio=aspect,
    )

    resolution = "1280x720" if aspect == "16:9" else "1080x1080" if aspect == "1:1" else "720x1280"
    if "live_veo" in used_modes or "live_omni" in used_modes:
        mode_summary = "Live Hybrid (Veo/Omni + Programmatic UI + FFmpeg Stitch)"
    else:
        mode_summary = "Demo Studio Render (Moody UI + FFmpeg Multi-Clip Stitch — add GEMINI_API_KEY for live Veo)"

    return VideoProjectResult(
        job_id=job_id,
        storyboard_id=req.storyboard.id,
        mode_summary=mode_summary,
        final_video_url=f"/renders/{job_id}/{final_name}",
        final_duration_sec=float(req.storyboard.total_duration_seconds),
        resolution=resolution,
        total_cost_usd=req.clip_plan.total_estimated_cost_usd,
        savings_percent=req.clip_plan.savings_percent,
        clips=clip_artifacts,
        caption_final=req.storyboard.caption_draft,
        pinned_comment=req.storyboard.pinned_comment,
        dm_auto_reply=req.storyboard.dm_auto_reply,
        hashtags=req.storyboard.hashtags,
        approval_status="pending_approval",
    )


def decide_final_video(req: VideoApprovalRequest) -> VideoProjectResult:
    updated = req.result.model_copy(deep=True)
    if req.decision == "approve":
        updated.approval_status = "approved"
        updated.approval_note = req.note or "Approved by Michał Jarosz for @mjarosz.img publishing."
    else:
        updated.approval_status = "changes_requested"
        updated.approval_note = req.note or "Changes requested — return to Storyboard or Clip Plan to adjust."
    return updated
