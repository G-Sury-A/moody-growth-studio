from __future__ import annotations

import json
from pathlib import Path
from app.config import DATA_DIR
from app.models import (
    BrandProfile,
    BrandUpdateRequest,
    ColorSwatch,
    ProductItem,
    ReelBenchmark,
    TasteProfile,
)

BRAND_FILE: Path = DATA_DIR / "brand_profile.json"


def build_default_brand_profile() -> BrandProfile:
    """Create the pre-researched Moody Teleprompter & @mjarosz.img brand intelligence profile."""
    return BrandProfile(
        app_name="Moody Teleprompter",
        brand_promise=(
            "Say exactly what you meant to say. Notes sit directly inside or below your camera lens "
            "with voice-activated scrolling and screen-share invisibility, so you keep natural eye contact."
        ),
        target_audience=[
            "Startup founders & indie makers recording product demos/updates",
            "Content creators & YouTubers batching Reels, TikToks & Shorts",
            "Consultants, coaches & executives on Zoom/Meet/Teams calls",
            "Real estate agents, educators & course creators",
        ],
        objections_to_preempt=[
            "Does it show up on Zoom/Meet screen shares? (No — invisible on screen share & recording)",
            "Will my eyes visibly scan left-to-right? (Compact notch width right under lens)",
            "Do I need a subscription? (Mac app is $39 one-time; iPhone app is free to start)",
            "Does it upload scripts or voice to the cloud? (100% local on-device processing + RNNoise)",
            "Can I jump around if someone asks a question? (Yes — Moody Cue + Moody Remote on iPhone)",
        ],
        color_palette=[
            ColorSwatch(name="Deep Obsidian Void", hex="#060913", usage="Studio desk & app shell backdrop"),
            ColorSwatch(name="Midnight Indigo", hex="#0B1226", usage="Wallpaper gradient & card surfaces"),
            ColorSwatch(name="Electric Deep Blue", hex="#2F5BFF", usage="Primary CTA, active notch beam & glow"),
            ColorSwatch(name="Ice Blue Highlight", hex="#60A5FA", usage="Blueprint grid lines & tech accents"),
            ColorSwatch(name="Warm Studio Amber", hex="#F59E0B", usage="iPhone desk lamp & key-light mood"),
            ColorSwatch(name="Crisp Pill White", hex="#F8FAFC", usage="Monospaced notch script & pill hooks"),
        ],
        typography_style=(
            "Monospaced white pill-box hook overlays ('Dear expert, stop forgetting your lines'), "
            "clean geometric sans-serif UI subtitles, and occasional editorial serif emphasis."
        ),
        products=[
            ProductItem(
                id="moody_mac",
                name="Moody – Teleprompter for Mac (Notch)",
                platform="macOS 15+ (Apple Silicon & Intel)",
                pricing="$39 one-time payment (lifetime updates, multi-Mac personal license)",
                tagline="Notch-anchored & floating teleprompter invisible on screen sharing",
                core_features=[
                    "Sits directly below the MacBook camera notch or floats anywhere",
                    "Voice-activated adaptive scrolling with on-device RNNoise suppression",
                    "Invisible during screen sharing, screenshots & built-in v1.6 screen recording",
                    "Moody Cue script sections & encrypted Moody Remote Control for iPhone",
                    "Import/export Markdown, TXT, RTF, DOCX, HTML, PDF + Cmd+F search",
                ],
                cta_keyword="Moody",
                destination_url="https://moodyteleprompter.com/?utm_source=ig&utm_medium=social&utm_content=link_in_bio",
            ),
            ProductItem(
                id="moody_iphone",
                name="Moody – Teleprompter for iPhone",
                platform="iOS (iPhone & iPad)",
                pricing="Free to start (10 free recordings; Moody Pro optional upgrade)",
                tagline="Voice-synced mobile teleprompter for 4K vertical Reels & horizontal YouTube",
                core_features=[
                    "Dynamic Island / top-lens script placement for natural eye contact",
                    "Voice-activated scroll that pauses when you pause or ad-lib",
                    "In-app 4K vertical (9:16) & horizontal (16:9) recording",
                    "Local-only privacy — no mandatory accounts or cloud tracking",
                ],
                cta_keyword="App",
                destination_url="https://apps.apple.com/app/apple-store/id6770292647?pt=128348737&ct=Instagram+Bio&mt=8",
            ),
            ProductItem(
                id="moody_remote",
                name="Moody Remote Control & Cue",
                platform="iOS companion for macOS",
                pricing="Free companion app",
                tagline="Encrypted haptic iPhone remote + non-linear Cue section jumping",
                core_features=[
                    "6-digit P2P or Local Network pairing with zero data collection",
                    "Haptic speed, pause, and line-by-line control without touching Mac",
                    "Moody Cue running order to jump between sections during live Q&A",
                ],
                cta_keyword="Moody",
                destination_url="https://moodyteleprompter.com/?utm_source=ig&utm_medium=social&utm_content=link_in_bio",
            ),
        ],
        taste=TasteProfile(
            creator_handle="@mjarosz.img",
            creator_name="Michał Jarosz",
            location="Poland (Wrocław / Warsaw design & indie background)",
            bio_lines=[
                "→ I build tools for speaking",
                "→ Prompter for Mac & iOS",
            ],
            followers=7700,
            total_reels=54,
            median_views=2958,
            breakout_threshold=100000,
            what_works=[
                "Open frame 1 directly on physical MacBook notch or studio-lit iPhone stand (zero talking-head intro)",
                "Close-up external camera shots showing crisp monospaced script scrolling by the lens",
                "Deep blue/purple grid wallpaper or warm amber desk-lamp dark studio aesthetic",
                "Pure 'This is Moody' demo + 'Expert camera-freeze' + '10 videos/hour' anti-stigma hooks",
                "Real-time voice-follow demo audio OR atmospheric synth/electronic tracks (Hotel Pools, Airmow)",
                "Comment-to-DM automation ('Comment \"Moody\"' / 'Comment \"App\"') multiplying comments 10x–40x",
                "Re-testing winning hardware visuals with sharper opening hooks and trending audio",
            ],
            what_fails=[
                "50/50 talking-head + screen split-screen intros (1,451 views on Dec 2025 debut)",
                "Static multi-slide educational carousels (8–20 likes despite polished graphic design)",
                "Leading with $39 price inside Reel captions instead of outcome + curiosity",
                "Passive 'link in bio' only without a comment keyword trigger (high shares, low comments)",
                "Polish-only announcements when targeting global creator/founder demand",
            ],
            hook_pillars=[
                "Pure Product-First Demo ('This is Moody. A teleprompter that sits right next to your camera...')",
                "Expert Camera-Freeze Pain Point ('You're the expert. The camera just keeps making you forget it.')",
                "Creator Velocity & Anti-Stigma ('How do you record 10 videos in an hour?' / 'Sound weird on a prompter?')",
                "Hidden Mac Trick Curiosity ('Why did nobody tell me you can put an invisible prompter in your notch?')",
            ],
            visual_rules=[
                "Vertical 9:16 framing shot externally on real hardware (never raw screen recordings for Mac demos)",
                "Camera tilted slightly toward the MacBook notch or iPhone Dynamic Island so lens proximity is obvious",
                "White pill-box monospaced hook caption in upper-middle third; clean dark blue grid or amber studio backdrop",
            ],
            audio_rules=[
                "Either authentic calm spoken voice demonstrating voice-activated pause/resume in real time",
                "Or moody ambient synthwave/electronic tracks paired with fast visual text cues",
            ],
            funnel_rules=[
                "Never mention $39 upfront in the Reel; sell effortless camera presence & invisibility",
                "End with keyword trigger in caption + pinned comment: Comment 'Moody' (Mac) or 'App' (iOS)",
                "Deliver UTM-tracked link via DM auto-reply ('Thanks! Please see DMs.')",
            ],
        ),
        benchmarks=[
            ReelBenchmark(
                id="DUWc3p2CNkC",
                date="2026-02-04",
                title="This is Moody — Mac Notch Demo (Pinned)",
                format="Reel (External Mac Close-Up)",
                views=1200000,
                likes=37700,
                comments=387,
                shares=32100,
                hook_style="Direct product reveal in frame 1",
                visual_pattern="Physical MacBook notch close-up + original voiceover",
                cta_type="Link in bio",
                verdict="winner",
                takeaway="Frame-1 hardware clarity + real voice scroll drove 32.1K shares & 1.2M views.",
            ),
            ReelBenchmark(
                id="DVrmtHtCECp",
                date="2026-03-09",
                title="Voice-Synced Notch Prompter (Pinned)",
                format="Reel (External Mac Close-Up)",
                views=1000000,
                likes=25000,
                comments=116,
                shares=22700,
                hook_style="Instant notch demo + real-time pause",
                visual_pattern="Physical MacBook notch close-up + original audio",
                cta_type="Link in bio",
                verdict="winner",
                takeaway="Commenters begged for an iPhone version (430 likes), validating iOS expansion.",
            ),
            ReelBenchmark(
                id="DesJ6gToUWT",
                date="2026-10-19",
                title="Deep Blue Grid Mac Notch + DM Trigger",
                format="Reel (External Mac Close-Up)",
                views=814000,
                likes=14700,
                comments=9400,
                shares=16000,
                hook_style="Pure product demo + invisible screen share",
                visual_pattern="Deep blue/purple grid wallpaper + notch close-up",
                cta_type="Comment 'Moody' DM trigger",
                verdict="winner",
                takeaway="Switching to Comment 'Moody' exploded comments to 9.4K while preserving 16K shares.",
            ),
            ReelBenchmark(
                id="DgI9yJZoO6g",
                date="2026-11-24",
                title="Recycled Visual + Synth Audio Test",
                format="Reel (External Mac Close-Up)",
                views=305000,
                likes=3200,
                comments=2400,
                shares=3100,
                hook_style="Reused winning Mac visual + Hotel Pools synth",
                visual_pattern="Deep blue/sunset aesthetic + notch text",
                cta_type="Comment 'Moody' DM trigger",
                verdict="winner",
                takeaway="Proves winning hardware footage can be profitably recycled with new audio & DM CTA.",
            ),
            ReelBenchmark(
                id="DZvZULBM5yL",
                date="2026-06-18",
                title="Dear Expert — Stop Forgetting Your Lines",
                format="Reel (External Mac Close-Up)",
                views=298000,
                likes=4500,
                comments=82,
                shares=4500,
                hook_style="Expert pain point ('8, 9, 10 retakes')",
                visual_pattern="Monospaced white pill hook over Mac notch",
                cta_type="Link in bio",
                verdict="winner",
                takeaway="Identity-based hook targeting founders, consultants & coaches resonates strongly.",
            ),
            ReelBenchmark(
                id="DfE_CnXI36s",
                date="2026-10-29",
                title="How Do You Record 10 Videos in an Hour?",
                format="Reel (Studio iPhone Stand)",
                views=209000,
                likes=2000,
                comments=3900,
                shares=2800,
                hook_style="Creator batching velocity hook",
                visual_pattern="Warm amber dark studio + iPhone on round desk stand",
                cta_type="Comment 'App' DM trigger",
                verdict="winner",
                takeaway="iOS flagship creative formula: warm amber light + anti-stigma script on Dynamic Island.",
            ),
            ReelBenchmark(
                id="DXfAb6ciMwP",
                date="2026-04-23",
                title="Green Text Notch Variant",
                format="Reel (External Mac Close-Up)",
                views=92500,
                likes=1200,
                comments=17,
                shares=1300,
                hook_style="Custom text color demo",
                visual_pattern="Green monospaced notch text",
                cta_type="Link in bio",
                verdict="mid",
                takeaway="Strong shares for a feature-detail video, though high-contrast white text performs best.",
            ),
            ReelBenchmark(
                id="DgfnAyms24q",
                date="2026-12-03",
                title="Why Did Nobody Tell Me About Invisible Notch?",
                format="Reel (External Mac Close-Up)",
                views=24700,
                likes=164,
                comments=181,
                shares=125,
                hook_style="Curiosity / hidden Mac trick + finger point",
                visual_pattern="Deep blue grid + finger pointing directly at Mac notch",
                cta_type="Comment 'Moody' DM trigger",
                verdict="mid",
                takeaway="Fast 24–48h traction with physical finger-pointing hook and 100%+ comment-to-like ratio.",
            ),
            ReelBenchmark(
                id="DR7J_18CB2d",
                date="2025-12-06",
                title="Debut 50/50 Talking Head + Notch",
                format="Reel (Split Screen Talking Head)",
                views=1451,
                likes=28,
                comments=3,
                shares=5,
                hook_style="Talking-head intro",
                visual_pattern="50/50 face top + Mac notch bottom",
                cta_type="Link in bio",
                verdict="underperformed",
                takeaway="Talking-head split-screen suppressed retention compared to frame-1 hardware close-ups.",
            ),
            ReelBenchmark(
                id="DZ5oKiLiB5u",
                date="2026-06-20",
                title="Six Takes to Say One Sentence (Carousel)",
                format="Carousel (Static Slides)",
                views=0,
                likes=8,
                comments=0,
                shares=1,
                hook_style="Editorial slide storytelling",
                visual_pattern="Static typography slides",
                cta_type="Link in bio",
                verdict="underperformed",
                takeaway="Static carousels receive minimal algorithmic reach (~8–20 likes) vs Reels.",
            ),
        ],
    )


def get_brand_profile() -> BrandProfile:
    if BRAND_FILE.exists():
        try:
            data = json.loads(BRAND_FILE.read_text(encoding="utf-8"))
            return BrandProfile.model_validate(data)
        except Exception:
            pass
    profile = build_default_brand_profile()
    save_brand_profile(profile)
    return profile


def save_brand_profile(profile: BrandProfile) -> BrandProfile:
    BRAND_FILE.write_text(profile.model_dump_json(indent=2), encoding="utf-8")
    return profile


def update_brand_profile(req: BrandUpdateRequest) -> BrandProfile:
    profile = get_brand_profile()
    if req.brand_promise is not None:
        profile.brand_promise = req.brand_promise
    if req.target_audience is not None:
        profile.target_audience = req.target_audience
    if req.what_works is not None:
        profile.taste.what_works = req.what_works
    if req.what_fails is not None:
        profile.taste.what_fails = req.what_fails
    if req.hook_pillars is not None:
        profile.taste.hook_pillars = req.hook_pillars
    return save_brand_profile(profile)


def reset_brand_profile() -> BrandProfile:
    profile = build_default_brand_profile()
    return save_brand_profile(profile)
