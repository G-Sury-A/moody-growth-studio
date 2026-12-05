import type {
  BrandProfile,
  ClipAllocation,
  ClipPlanPanelBundle,
  ContentPlan,
  HealthInfo,
  PlanChatMessage,
  ResearchBundle,
  Storyboard,
  StoryboardScene,
  VideoProjectResult,
} from "./api";

const STORAGE_KEY = "moody_studio_brand_profile_v1";

export const DEFAULT_BRAND_PROFILE: BrandProfile = {
  app_name: "Moody Teleprompter",
  brand_promise:
    "Say exactly what you meant to say. Notes sit directly inside or below your camera lens with voice-activated scrolling and screen-share invisibility, so you keep natural eye contact.",
  target_audience: [
    "Startup founders & indie makers recording product demos/updates",
    "Content creators & YouTubers batching Reels, TikToks & Shorts",
    "Consultants, coaches & executives on Zoom/Meet/Teams calls",
    "Real estate agents, educators & course creators",
  ],
  objections_to_preempt: [
    "Does it show up on Zoom/Meet screen shares? (No — invisible on screen share & recording)",
    "Will my eyes visibly scan left-to-right? (Compact notch width right under lens)",
    "Do I need a subscription? (Mac app is $39 one-time; iPhone app is free to start)",
    "Does it upload scripts or voice to the cloud? (100% local on-device processing + RNNoise)",
    "Can I jump around if someone asks a question? (Yes — Moody Cue + Moody Remote on iPhone)",
  ],
  color_palette: [
    { name: "Deep Obsidian Void", hex: "#060913", usage: "Studio desk & app shell backdrop" },
    { name: "Midnight Indigo", hex: "#0B1226", usage: "Wallpaper gradient & card surfaces" },
    { name: "Electric Deep Blue", hex: "#2F5BFF", usage: "Primary CTA, active notch beam & glow" },
    { name: "Ice Blue Highlight", hex: "#60A5FA", usage: "Blueprint grid lines & tech accents" },
    { name: "Warm Studio Amber", hex: "#F59E0B", usage: "iPhone desk lamp & key-light mood" },
    { name: "Crisp Pill White", hex: "#F8FAFC", usage: "Monospaced notch script & pill hooks" },
  ],
  typography_style:
    "Monospaced white pill-box hook overlays ('Dear expert, stop forgetting your lines'), clean geometric sans-serif UI subtitles, and occasional editorial serif emphasis.",
  products: [
    {
      id: "moody_mac",
      name: "Moody – Teleprompter for Mac (Notch)",
      platform: "macOS 15+ (Apple Silicon & Intel)",
      pricing: "$39 one-time payment (lifetime updates, multi-Mac personal license)",
      tagline: "Notch-anchored & floating teleprompter invisible on screen sharing",
      core_features: [
        "Sits directly below the MacBook camera notch or floats anywhere",
        "Voice-activated adaptive scrolling with on-device RNNoise suppression",
        "Invisible during screen sharing, screenshots & built-in v1.6 screen recording",
        "Moody Cue script sections & encrypted Moody Remote Control for iPhone",
      ],
      cta_keyword: "Moody",
      destination_url:
        "https://moodyteleprompter.com/?utm_source=ig&utm_medium=social&utm_content=link_in_bio",
    },
    {
      id: "moody_iphone",
      name: "Moody – Teleprompter for iPhone",
      platform: "iOS (iPhone & iPad)",
      pricing: "Free to start (10 free recordings; Moody Pro optional upgrade)",
      tagline: "Voice-synced mobile teleprompter for 4K vertical Reels & horizontal YouTube",
      core_features: [
        "Dynamic Island / top-lens script placement for natural eye contact",
        "Voice-activated scroll that pauses when you pause or ad-lib",
        "In-app 4K vertical (9:16) & horizontal (16:9) recording",
      ],
      cta_keyword: "App",
      destination_url:
        "https://apps.apple.com/app/apple-store/id6770292647?pt=128348737&ct=Instagram+Bio&mt=8",
    },
    {
      id: "moody_remote",
      name: "Moody Remote Control & Cue",
      platform: "iOS companion for macOS",
      pricing: "Free companion app",
      tagline: "Encrypted haptic iPhone remote + non-linear Cue section jumping",
      core_features: [
        "6-digit P2P or Local Network pairing with zero data collection",
        "Haptic speed, pause, and line-by-line control without touching Mac",
        "Moody Cue running order to jump between sections during live Q&A",
      ],
      cta_keyword: "Moody",
      destination_url:
        "https://moodyteleprompter.com/?utm_source=ig&utm_medium=social&utm_content=link_in_bio",
    },
  ],
  taste: {
    creator_handle: "@mjarosz.img",
    creator_name: "Michał Jarosz",
    location: "Poland (Wrocław / Warsaw design & indie background)",
    bio_lines: ["→ I build tools for speaking", "→ Prompter for Mac & iOS"],
    followers: 7700,
    total_reels: 54,
    median_views: 2958,
    breakout_threshold: 100000,
    what_works: [
      "Open frame 1 directly on physical MacBook notch or studio-lit iPhone stand (zero talking-head intro)",
      "Close-up external camera shots showing crisp monospaced script scrolling by the lens",
      "Deep blue/purple grid wallpaper or warm amber desk-lamp dark studio aesthetic",
      "Pure 'This is Moody' demo + 'Expert camera-freeze' + '10 videos/hour' anti-stigma hooks",
      "Real-time voice-follow demo audio OR atmospheric synth/electronic tracks (Hotel Pools, Airmow)",
      "Comment-to-DM automation ('Comment \"Moody\"' / 'Comment \"App\"') multiplying comments 10x–40x",
    ],
    what_fails: [
      "50/50 talking-head + screen split-screen intros (1,451 views on Dec 2025 debut)",
      "Static multi-slide educational carousels (8–20 likes despite polished graphic design)",
      "Leading with $39 price inside Reel captions instead of outcome + curiosity",
      "Passive 'link in bio' only without a comment keyword trigger (high shares, low comments)",
    ],
    hook_pillars: [
      "Pure Product-First Demo ('This is Moody. A teleprompter that sits right next to your camera...')",
      "Expert Camera-Freeze Pain Point ('You're the expert. The camera just keeps making you forget it.')",
      "Creator Velocity & Anti-Stigma ('How do you record 10 videos in an hour?' / 'Sound weird on a prompter?')",
      "Hidden Mac Trick Curiosity ('Why did nobody tell me you can put an invisible prompter in your notch?')",
    ],
    visual_rules: [
      "Vertical 9:16 framing shot externally on real hardware (never raw screen recordings for Mac demos)",
      "Camera tilted slightly toward the MacBook notch or iPhone Dynamic Island so lens proximity is obvious",
      "White pill-box monospaced hook caption in upper-middle third; clean dark blue grid or amber studio backdrop",
    ],
    audio_rules: [
      "Either authentic calm spoken voice demonstrating voice-activated pause/resume in real time",
      "Or moody ambient synthwave/electronic tracks paired with fast visual text cues",
    ],
    funnel_rules: [
      "Never mention $39 upfront in the Reel; sell effortless camera presence & invisibility",
      "End with keyword trigger in caption + pinned comment: Comment 'Moody' (Mac) or 'App' (iOS)",
      "Deliver UTM-tracked link via DM auto-reply ('Thanks! Please see DMs.')",
    ],
  },
  benchmarks: [
    {
      id: "DUWc3p2CNkC",
      date: "2026-02-04",
      title: "This is Moody — Mac Notch Demo (Pinned)",
      format: "Reel (External Mac Close-Up)",
      views: 1200000,
      likes: 37700,
      comments: 387,
      shares: 32100,
      hook_style: "Direct product reveal in frame 1",
      visual_pattern: "Physical MacBook notch close-up + original voiceover",
      cta_type: "Link in bio",
      verdict: "winner",
      takeaway: "Frame-1 hardware clarity + real voice scroll drove 32.1K shares & 1.2M views.",
    },
    {
      id: "DVrmtHtCECp",
      date: "2026-03-09",
      title: "Voice-Synced Notch Prompter (Pinned)",
      format: "Reel (External Mac Close-Up)",
      views: 1000000,
      likes: 25000,
      comments: 116,
      shares: 22700,
      hook_style: "Instant notch demo + real-time pause",
      visual_pattern: "Physical MacBook notch close-up + original audio",
      cta_type: "Link in bio",
      verdict: "winner",
      takeaway: "Commenters begged for an iPhone version (430 likes), validating iOS expansion.",
    },
    {
      id: "DesJ6gToUWT",
      date: "2026-10-19",
      title: "Deep Blue Grid Mac Notch + DM Trigger",
      format: "Reel (External Mac Close-Up)",
      views: 814000,
      likes: 14700,
      comments: 9400,
      shares: 16000,
      hook_style: "Pure product demo + invisible screen share",
      visual_pattern: "Deep blue/purple grid wallpaper + notch close-up",
      cta_type: "Comment 'Moody' DM trigger",
      verdict: "winner",
      takeaway: "Switching to Comment 'Moody' exploded comments to 9.4K while preserving 16K shares.",
    },
    {
      id: "DgI9yJZoO6g",
      date: "2026-11-24",
      title: "Recycled Visual + Synth Audio Test",
      format: "Reel (External Mac Close-Up)",
      views: 305000,
      likes: 3200,
      comments: 2400,
      shares: 3100,
      hook_style: "Reused winning Mac visual + Hotel Pools synth",
      visual_pattern: "Deep blue/sunset aesthetic + notch text",
      cta_type: "Comment 'Moody' DM trigger",
      verdict: "winner",
      takeaway: "Proves winning hardware footage can be profitably recycled with new audio & DM CTA.",
    },
    {
      id: "DZvZULBM5yL",
      date: "2026-06-18",
      title: "Dear Expert — Stop Forgetting Your Lines",
      format: "Reel (External Mac Close-Up)",
      views: 298000,
      likes: 4500,
      comments: 82,
      shares: 4500,
      hook_style: "Expert pain point ('8, 9, 10 retakes')",
      visual_pattern: "Monospaced white pill hook over Mac notch",
      cta_type: "Link in bio",
      verdict: "winner",
      takeaway: "Identity-based hook targeting founders, consultants & coaches resonates strongly.",
    },
    {
      id: "DfE_CnXI36s",
      date: "2026-10-29",
      title: "How Do You Record 10 Videos in an Hour?",
      format: "Reel (Studio iPhone Stand)",
      views: 209000,
      likes: 2000,
      comments: 3900,
      shares: 2800,
      hook_style: "Creator batching velocity hook",
      visual_pattern: "Warm amber dark studio + iPhone on round desk stand",
      cta_type: "Comment 'App' DM trigger",
      verdict: "winner",
      takeaway: "iOS flagship creative formula: warm amber light + anti-stigma script on Dynamic Island.",
    },
    {
      id: "DR7J_18CB2d",
      date: "2025-12-06",
      title: "Debut 50/50 Talking Head + Notch",
      format: "Reel (Split Screen Talking Head)",
      views: 1451,
      likes: 28,
      comments: 3,
      shares: 5,
      hook_style: "Talking-head intro",
      visual_pattern: "50/50 face top + Mac notch bottom",
      cta_type: "Link in bio",
      verdict: "underperformed",
      takeaway: "Talking-head split-screen suppressed retention compared to frame-1 hardware close-ups.",
    },
    {
      id: "DZ5oKiLiB5u",
      date: "2026-06-20",
      title: "Six Takes to Say One Sentence (Carousel)",
      format: "Carousel (Static Slides)",
      views: 0,
      likes: 8,
      comments: 0,
      shares: 1,
      hook_style: "Editorial slide storytelling",
      visual_pattern: "Static typography slides",
      cta_type: "Link in bio",
      verdict: "underperformed",
      takeaway: "Static carousels receive minimal algorithmic reach (~8–20 likes) vs Reels.",
    },
  ],
};

function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

function partitionDuration(totalSec: number): number[] {
  if (totalSec <= 4) return [totalSec];
  if (totalSec <= 8) return [Math.floor(totalSec / 2), totalSec - Math.floor(totalSec / 2)];
  if (totalSec === 10) return [4, 4, 2];
  const chunks: number[] = [];
  let rem = totalSec;
  while (rem > 0) {
    if (rem >= 10) {
      const c = chunks.length === 0 ? 4 : 6;
      chunks.push(c);
      rem -= c;
    } else if (rem > 8) {
      chunks.push(4);
      rem -= 4;
    } else if (rem >= 6) {
      chunks.push(rem - 3, 3);
      rem = 0;
    } else {
      chunks.push(rem);
      rem = 0;
    }
  }
  return chunks;
}

export const staticFallback = {
  health(): HealthInfo {
    return {
      status: "ok (static demo mode)",
      gemini_configured: false,
      gemini_text_model: "gemini-2.5-flash",
      veo_fast_model: "veo-3.1-fast-generate-preview",
      veo_standard_model: "veo-3.1-generate-preview",
      omni_configured: false,
      omni_provider_name: "Omni Video Adapter",
      live_google_trends_enabled: false,
    };
  },

  getBrand(): BrandProfile {
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) return JSON.parse(raw) as BrandProfile;
      } catch {
        // ignore
      }
    }
    return structuredClone(DEFAULT_BRAND_PROFILE);
  },

  updateBrand(payload: {
    brand_promise?: string;
    what_works?: string[];
    what_fails?: string[];
  }): BrandProfile {
    const b = this.getBrand();
    if (payload.brand_promise !== undefined) b.brand_promise = payload.brand_promise;
    if (payload.what_works !== undefined) b.taste.what_works = payload.what_works;
    if (payload.what_fails !== undefined) b.taste.what_fails = payload.what_fails;
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(b));
    }
    return b;
  },

  resetBrand(): BrandProfile {
    const b = structuredClone(DEFAULT_BRAND_PROFILE);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(b));
    }
    return b;
  },

  startPlan(payload?: {
    override_duration_seconds?: number;
    override_product?: string;
  }): { plan: ContentPlan; message: PlanChatMessage } {
    const brand = this.getBrand();
    const duration = Math.max(3, Math.min(120, payload?.override_duration_seconds || 10));
    const product =
      brand.products.find(
        (p) =>
          payload?.override_product &&
          (p.id.toLowerCase().includes(payload.override_product.toLowerCase()) ||
            p.name.toLowerCase().includes(payload.override_product.toLowerCase()))
      ) || brand.products[0];
    const isIphone = product.id.includes("iphone");

    const plan: ContentPlan = {
      id: `plan-${uid()}`,
      title: `${duration}s ${product.name.split("–")[0].trim()} Breakout Reel`,
      product_focus: product.name,
      target_duration_seconds: duration,
      aspect_ratio: "9:16",
      hook_pillar: isIphone ? brand.taste.hook_pillars[2] : brand.taste.hook_pillars[0],
      target_audience_segment:
        "Founders, creators & consultants who freeze on camera or hate awkward eye-drift on calls",
      visual_direction: isIphone
        ? "Warm amber studio light behind iPhone on round desk stand showing Dynamic Island script & face framing."
        : "External close-up of MacBook notch over deep blue/indigo blueprint grid (#060913 -> #2F5BFF), monospaced white script scrolling on Frame 1 (no talking-head intro).",
      audio_direction:
        "Real-time calm voiceover proving voice-activated pause/scroll, backed by subtle ambient synth (Hotel Pools style).",
      cta_keyword: product.cta_keyword,
      dm_funnel_copy: `Comment "${product.cta_keyword}" to get the link -> Auto-DM: "Thanks! Please see DMs."`,
      key_message:
        "Your script sits invisibly right under the lens and follows your voice—zero screen-share leak, zero subscription fatigue.",
      status: "draft",
      revision_notes: [],
    };

    return {
      plan,
      message: {
        role: "agent",
        content: `I pre-loaded your **@mjarosz.img taste profile** and drafted a **${duration}s** default plan for **${product.name}**.\n\n• **Hook:** ${plan.hook_pillar}\n• **Visual:** Frame-1 hardware close-up (no talking-head intro)\n• **Funnel:** Comment "${product.cta_keyword}" DM trigger\n\nTell me any duration, product, or angle change—or click **Approve** to run the Research & Google Trends Panel.`,
      },
    };
  },

  sendPlanMessage(
    plan: ContentPlan,
    userMessage: string
  ): { plan: ContentPlan; reply: string; mode: string } {
    const updated: ContentPlan = structuredClone(plan);
    const lower = userMessage.toLowerCase();
    const changes: string[] = [];

    const minMatch = lower.match(/(\d+)[\s-]*(?:min|minute|minutes)\b/);
    const secMatch = lower.match(/(\d+)[\s-]*(?:s|sec|secs|second|seconds)\b/);
    const bareDurMatch = lower.match(/\b(?:duration|length|to)\s*(?:is|to|at|=)?\s*(\d+)\b/);
    if (minMatch) {
      updated.target_duration_seconds = Math.max(3, Math.min(120, Number(minMatch[1]) * 60));
      changes.push(`set duration to **${updated.target_duration_seconds}s**`);
    } else if (secMatch) {
      updated.target_duration_seconds = Math.max(3, Math.min(120, Number(secMatch[1])));
      changes.push(`set duration to **${updated.target_duration_seconds}s**`);
    } else if (bareDurMatch) {
      updated.target_duration_seconds = Math.max(3, Math.min(120, Number(bareDurMatch[1])));
      changes.push(`set duration to **${updated.target_duration_seconds}s**`);
    }

    if (lower.includes("1:1") || lower.includes("square")) {
      updated.aspect_ratio = "1:1";
      changes.push("changed aspect ratio to **1:1**");
    } else if (lower.includes("16:9") || lower.includes("landscape") || lower.includes("youtube")) {
      updated.aspect_ratio = "16:9";
      changes.push("changed aspect ratio to **16:9**");
    } else if (lower.includes("9:16") || lower.includes("vertical") || lower.includes("reel") || lower.includes("tiktok")) {
      updated.aspect_ratio = "9:16";
      changes.push("changed aspect ratio to **9:16**");
    }

    const customCta = updated.cta_keyword !== "Moody" && updated.cta_keyword !== "App";
    const wasIphone = updated.product_focus.toLowerCase().includes("iphone");
    if (lower.includes("iphone") || lower.includes("ios")) {
      updated.product_focus = "Moody – Teleprompter for iPhone";
      if (!wasIphone && !customCta && !lower.includes("cta") && !lower.includes("keyword")) {
        updated.cta_keyword = "App";
      }
      updated.dm_funnel_copy = `Comment "${updated.cta_keyword}" to get the link -> Auto-DM: "Thanks! Please see DMs."`;
      updated.visual_direction =
        "Warm amber studio desk lamp + physical iPhone on round stand showing Dynamic Island script & face UI.";
      changes.push(`switched to **Moody for iPhone** (\`Comment "${updated.cta_keyword}"\`)`);
    } else if (lower.includes("macbook") || lower.includes("mac notch")) {
      updated.product_focus = "Moody – Teleprompter for Mac (Notch)";
      if (wasIphone && !customCta && !lower.includes("cta") && !lower.includes("keyword")) {
        updated.cta_keyword = "Moody";
      }
      updated.dm_funnel_copy = `Comment "${updated.cta_keyword}" to get the link -> Auto-DM: "Thanks! Please see DMs."`;
      updated.visual_direction =
        "External close-up of MacBook notch over deep blue/indigo blueprint grid (#060913 -> #2F5BFF), monospaced white script scrolling on Frame 1.";
      changes.push(`switched to **Moody for Mac** (\`Comment "${updated.cta_keyword}"\`)`);
    } else if (lower.includes("cue") || lower.includes("remote")) {
      updated.product_focus = "Moody Remote Control & Cue";
      if (!customCta) updated.cta_keyword = "Moody";
      changes.push("highlighted **Moody Cue & Remote Control**");
    }

    const ctaMatch = userMessage.match(/\b(?:cta|keyword|trigger|comment)\b[^"'\n]{0,20}(?:to|word|=|:)\s*["']?([A-Za-z0-9_-]{2,20})["']?/i);
    if (ctaMatch && ctaMatch[1]) {
      const kw = ctaMatch[1].trim();
      updated.cta_keyword = kw;
      updated.dm_funnel_copy = `Comment "${kw}" to get the link -> Auto-DM: "Thanks! Please see DMs."`;
      changes.push(`updated DM keyword to **Comment "${kw}"**`);
    }

    const audMatch = userMessage.match(/\b(?:target|audience|for)\s+([^.,!\n]{3,80})/i);
    if (audMatch && !["mac", "iphone", "ios", "youtube", "moody", "reels"].includes(audMatch[1].trim().toLowerCase())) {
      updated.target_audience_segment = audMatch[1].trim();
      changes.push(`narrowed audience to **${updated.target_audience_segment}**`);
    }

    const hookMatch = userMessage.match(/\bhook\b[^"':\n]{0,20}(?:to|:)\s*["']?([^\n"']{6,140})["']?/i);
    if (hookMatch) {
      updated.hook_pillar = hookMatch[1].trim();
      changes.push(`updated Frame-1 hook to **${updated.hook_pillar}**`);
    }

    if (lower.includes("synth") || lower.includes("music")) {
      updated.audio_direction =
        "Ambient electronic synth bed (Hotel Pools / Airmow style) + monospaced on-screen beats.";
      changes.push("updated audio to **ambient synth**");
    } else if (lower.includes("voiceover") || lower.includes("voice")) {
      updated.audio_direction =
        "Real-time calm voiceover proving voice-activated pause/scroll, backed by subtle ambient synth.";
      changes.push("switched audio to **calm real-time voiceover**");
    }

    if (changes.length === 0) {
      updated.revision_notes.push(userMessage);
      updated.key_message = `${updated.key_message} (${userMessage.slice(0, 100)})`;
      changes.push("incorporated your custom note");
    }

    updated.title = `${updated.target_duration_seconds}s ${updated.product_focus.split("–")[0].trim()} Reel`;
    updated.status = "revising";
    return {
      plan: updated,
      reply: `Updated plan: ${changes.join(", ")}. Current spec: **${updated.target_duration_seconds}s** (${updated.aspect_ratio}) for **${updated.product_focus}**.`,
      mode: "browser_demo",
    };
  },

  decidePlan(
    plan: ContentPlan,
    decision: "approve" | "revise" | "disapprove",
    feedback?: string
  ): { plan: ContentPlan; reply: string; mode: string } {
    if (decision === "approve") {
      return {
        plan: { ...plan, status: "approved" },
        reply: `Approved **${plan.target_duration_seconds}s ${plan.product_focus}** plan. Running Research Panel...`,
        mode: "approved",
      };
    }
    if (decision === "disapprove") {
      const fresh = this.startPlan({
        override_duration_seconds: plan.target_duration_seconds,
        override_product: plan.product_focus,
      });
      const pillars = DEFAULT_BRAND_PROFILE.taste.hook_pillars;
      const altPillar = pillars.find((p) => p !== plan.hook_pillar) || pillars[1];
      fresh.plan.hook_pillar = altPillar;
      fresh.plan.aspect_ratio = plan.aspect_ratio;
      fresh.plan.status = "disapproved";
      if (feedback) fresh.plan.revision_notes = [feedback];
      return {
        plan: fresh.plan,
        reply: `Reset draft with a fresh hook angle: **${altPillar}**.`,
        mode: "reset",
      };
    }
    const res = this.sendPlanMessage(plan, feedback || "Sharpen the Frame-1 hook.");
    if (feedback && !res.plan.revision_notes.includes(feedback)) {
      res.plan.revision_notes.push(feedback);
    }
    return res;
  },

  runResearch(plan: ContentPlan, customKeywords: string[] = []): ResearchBundle {
    const isIphone = plan.product_focus.toLowerCase().includes("iphone");
    const cleanCustom = customKeywords.map((k) => k.trim()).filter(Boolean);
    const seeds = Array.from(
      new Set([
        ...cleanCustom,
        ...(isIphone
          ? ["teleprompter app iphone", "batch record reels", "voice activated teleprompter", "eye contact camera"]
          : ["macbook teleprompter", "invisible teleprompter", "zoom eye contact", "notch app mac"]),
      ])
    ).slice(0, 8);

    const customTrends = cleanCustom.map((kw, i) => ({
      keyword: kw,
      trend_score: Math.max(72, 93 - i * 4),
      momentum: i === 0 ? ("breakout" as const) : ("rising" as const),
      source: "User Seed + Trends Intelligence",
      recommended_placement: "hook" as const,
    }));

    return {
      id: `res-${uid()}`,
      plan_id: plan.id,
      seed_keywords: seeds,
      trends_source_mode: "curated_fallback",
      agent_findings: [
        {
          agent_name: "Hook & Keyword Miner",
          agent_role: "Analyzes @mjarosz.img top 100k–1.2M Reels vs low performers",
          focus_keywords: seeds.slice(0, 4),
          summary:
            "Top 8 breakout Reels skip talking-head intros, open on physical hardware in Frame 1, and pair concrete utility with a Comment-to-DM keyword.",
          recommended_hooks: isIphone
            ? [
                "How do you record 10 videos in an hour?",
                "If you sound weird on a teleprompter, watch this.",
              ]
            : [
                "Why did nobody tell me you can put an invisible teleprompter right in your Mac's notch?",
                "You're the expert. The camera just keeps making you forget it.",
              ],
          avoid_patterns: [
            "50/50 talking-head split screen (1.4k view ceiling)",
            "Mentioning $39 price in first 3 seconds",
          ],
        },
        {
          agent_name: "Competitor & Creator Scout",
          agent_role: "Scans rival Mac notch utilities & creator-tool accounts",
          focus_keywords: ["mac notch utility", "invisible zoom notes", "creator workflow"],
          summary:
            "Rival tools win with 'secret Mac feature' POVs and anti-subscription framing while routing DMs via ManyChat triggers.",
          recommended_hooks: [
            "My secret for never forgetting lines on client Zoom calls:",
            "Stop looking sideways at your second monitor during demos.",
          ],
          avoid_patterns: ["Generic tiny screen recordings", "Corporate explainer voiceovers"],
        },
        {
          agent_name: "Comment & Objection Miner",
          agent_role: "Turns real @mjarosz.img comment skeptics into retention loops",
          focus_keywords: ["screen share invisible", "eye movement", "voice activated pause"],
          summary:
            "Top comments ask 'does it leak on Zoom?' and 'why do eyes move?'. Showing narrow notch width and screen-share hiding drives shares.",
          recommended_hooks: ["And yes—it completely disappears the second you share your screen."],
          avoid_patterns: ["Ignoring screen-share privacy"],
        },
        {
          agent_name: "Google Trends Agent",
          agent_role: "Scores rising vs declining keywords for caption optimization",
          focus_keywords: ["teleprompter for mac", "invisible teleprompter screen share", "eye contact camera trick"],
          summary:
            "Maximized rising/breakout search terms in description while stripping declining phrases like 'cue card script reader'.",
          recommended_hooks: ["Include 'teleprompter for mac' & 'invisible teleprompter' in caption"],
          avoid_patterns: ["Avoid declining 'cue card script reader'"],
        },
      ],
      google_trends: [
        ...customTrends,
        {
          keyword: isIphone ? "teleprompter app iphone" : "teleprompter for mac",
          trend_score: 88,
          momentum: "breakout",
          source: "Trends Intelligence",
          recommended_placement: "caption",
        },
        {
          keyword: "invisible teleprompter screen share",
          trend_score: 84,
          momentum: "rising",
          source: "Trends Intelligence",
          recommended_placement: "hook",
        },
        {
          keyword: "eye contact camera trick",
          trend_score: 79,
          momentum: "rising",
          source: "Trends Intelligence",
          recommended_placement: "hook",
        },
        {
          keyword: "voice activated teleprompter",
          trend_score: 74,
          momentum: "rising",
          source: "Trends Intelligence",
          recommended_placement: "caption",
        },
        {
          keyword: "cue card script reader",
          trend_score: 24,
          momentum: "declining",
          source: "Trends Intelligence",
          recommended_placement: "avoid",
        },
      ],
      panel_discussion: [
        {
          speaker: "Hook & Keyword Miner",
          role: "Taste & Retention Analyst",
          stance: "Propose Frame-1 Hardware Hook",
          point: `Open immediately on hardware in Frame 1 tailored to ${plan.target_audience_segment}.`,
        },
        {
          speaker: "Google Trends Agent",
          role: "Search & Caption Optimizer",
          stance: "Inject Rising Terms",
          point: `Pack ${cleanCustom.length > 0 ? `'${cleanCustom[0]}' and ` : ""}'${isIphone ? "teleprompter app iphone" : "teleprompter for mac"}' into caption.`,
        },
        {
          speaker: "Competitor Scout",
          role: "Niche Differentiation",
          stance: "Show Screen-Share Hiding",
          point: "Visually proving Zoom/Meet invisibility sets Moody apart from generic floating boxes.",
        },
        {
          speaker: "Comment & Objection Miner",
          role: "Conversion Guard",
          stance: "Lock DM Trigger",
          point: `Close with Comment "${plan.cta_keyword}" to drive 10x–40x comment velocity into auto-DMs.`,
        },
      ],
      panel_consensus_angle: `Open Frame 1 on a tight external hardware shot for ${plan.target_audience_segment}, prove voice-activated pacing & screen-share invisibility within ${plan.target_duration_seconds}s, weave ${seeds.slice(0, 3).join(", ")} into caption, and end with Comment "${plan.cta_keyword}".`,
      selected_hooks: [
        ...(cleanCustom.length > 0
          ? [`The ${cleanCustom[0]} secret right inside your camera lens.`]
          : []),
        isIphone
          ? "How do you record 10 videos in an hour?"
          : "Why did nobody tell me you can put an invisible teleprompter right in your Mac's notch?",
        "You're the expert. The camera just keeps making you forget it.",
      ],
      caption_keywords: Array.from(
        new Set([
          ...cleanCustom,
          isIphone ? "teleprompter app iphone" : "teleprompter for mac",
          "invisible teleprompter screen share",
          "eye contact camera trick",
          "voice activated teleprompter",
        ])
      ).slice(0, 6),
      excluded_keywords: ["cue card script reader", "free teleprompter software"],
    };
  },

  generateStoryboard(plan: ContentPlan, research: ResearchBundle): { storyboard: Storyboard; mode: string } {
    const chunks = partitionDuration(plan.target_duration_seconds);
    const isIphone = plan.product_focus.toLowerCase().includes("iphone");
    const hookText = research.selected_hooks[0] || plan.hook_pillar;
    let cursor = 0;

    const scenes: StoryboardScene[] = chunks.map((dur, idx) => {
      const start = cursor;
      const end = cursor + dur;
      cursor = end;
      if (idx === 0) {
        return {
          scene_number: 1,
          label: "Frame-1 Hardware Hook",
          start_sec: start,
          end_sec: end,
          duration_sec: dur,
          shot_type: isIphone ? "Warm amber studio close-up on iPhone stand" : "Angled macro close-up on MacBook notch",
          visual_description: isIphone
            ? "Warm amber circular light behind iPhone on desk stand with Dynamic Island script active."
            : "External camera tilted toward MacBook screen on deep blue grid (#060913 -> #2F5BFF) with white script scrolling in notch.",
          on_screen_text: hookText,
          voiceover_line: "Say exactly what you meant to say—without looking away from the lens.",
          ui_overlay_cue: "White pill-box monospaced hook + live scrolling notch text",
          audio_cue: "Immediate voiceover + subtle synth swell",
        };
      }
      if (idx === chunks.length - 1) {
        return {
          scene_number: idx + 1,
          label: "DM Trigger CTA",
          start_sec: start,
          end_sec: end,
          duration_sec: dur,
          shot_type: "Crisp Moody UI lockup + Comment CTA",
          visual_description: "Clean dark indigo blueprint grid card highlighting Moody voice beam and DM keyword prompt.",
          on_screen_text: `Comment "${plan.cta_keyword}" for the link`,
          voiceover_line: `Comment "${plan.cta_keyword}" below and I'll DM you the link.`,
          ui_overlay_cue: `Animated pill CTA: Comment "${plan.cta_keyword}" -> DM`,
          audio_cue: "Clean synth resolve",
        };
      }
      return {
        scene_number: idx + 1,
        label: idx % 2 === 1 ? "Voice-Follow Proof" : "Screen-Share Invisibility",
        start_sec: start,
        end_sec: end,
        duration_sec: dur,
        shot_type: "Macro push-in on camera lens & Moody voice beam",
        visual_description: "Speaker pauses mid-sentence; notch text halts instantly, then resumes on voice—invisible on Zoom screen share.",
        on_screen_text: "Scrolls with your voice. Invisible on Zoom.",
        voiceover_line: "Pause to think—it waits. Share your screen—nobody sees a thing.",
        ui_overlay_cue: "Active #2F5BFF voice beam + hidden-from-share badge",
        audio_cue: "Voiceover aligned with live text scroll",
      };
    });

    return {
      storyboard: {
        id: `sb-${uid()}`,
        plan_id: plan.id,
        research_id: research.id,
        total_duration_seconds: plan.target_duration_seconds,
        aspect_ratio: plan.aspect_ratio,
        hook_text: hookText,
        scenes,
        caption_draft: `Your notes sit invisibly right under your camera—built for ${research.caption_keywords.slice(0, 3).join(", ")}.\n\n💬 Comment "${plan.cta_keyword}" and I'll send you the link.`,
        pinned_comment: `💬 Comment "${plan.cta_keyword}" to get the link 👇`,
        dm_auto_reply: `Thanks! Please see DMs. Direct link: https://moodyteleprompter.com/?utm_source=ig&utm_medium=social&utm_content=dm_trigger`,
        hashtags: ["#moodyteleprompter", "#macbookapps", "#videotips", "#solopreneur"],
        status: "draft",
        revision_count: 0,
      },
      mode: "browser_demo",
    };
  },

  reviseStoryboard(
    plan: ContentPlan,
    research: ResearchBundle,
    storyboard: Storyboard,
    decision: "approve" | "revise" | "disapprove",
    feedback?: string
  ): { storyboard: Storyboard; mode: string } {
    if (decision === "approve") {
      return { storyboard: { ...storyboard, status: "approved" }, mode: "approved" };
    }
    const next: Storyboard = structuredClone(storyboard);
    const fb = (feedback || "").trim();
    const lower = fb.toLowerCase();

    if (decision === "disapprove" && !fb) {
      const hooks = research.selected_hooks.length > 0 ? research.selected_hooks : [storyboard.hook_text];
      const nextIdx = (next.revision_count + 1) % hooks.length;
      next.hook_text = hooks[nextIdx];
      next.scenes[0].on_screen_text = next.hook_text;
      next.scenes[0].label = `Fresh Hook Angle v${next.revision_count + 2}`;
    } else if (fb) {
      const clipMatch = lower.match(/\b(?:clip|scene)\s*(\d+)\b/);
      let targetIdx = 0;
      if (clipMatch) {
        targetIdx = Math.max(0, Math.min(next.scenes.length - 1, Number(clipMatch[1]) - 1));
      } else if (lower.includes("last") || lower.includes("cta") || lower.includes("ending")) {
        targetIdx = next.scenes.length - 1;
      }

      if (lower.includes("caption") || lower.includes("hashtag")) {
        next.caption_draft = `${next.caption_draft}\n\nNote applied: ${fb}`;
      } else if (lower.includes("hook") && targetIdx === 0) {
        next.hook_text = fb.replace(/^change hook to\s*/i, "").replace(/^["']|["']$/g, "");
        next.scenes[0].on_screen_text = next.hook_text;
      } else {
        const sc = next.scenes[targetIdx];
        sc.visual_description = `${sc.visual_description} — Creative update: ${fb}`;
        sc.ui_overlay_cue = `${sc.ui_overlay_cue} (${fb.slice(0, 48)})`;
      }
    }

    next.status = decision === "revise" ? "revising" : "disapproved";
    next.revision_count = storyboard.revision_count + 1;
    return { storyboard: next, mode: "browser_demo" };
  },

  planVideoClips(
    plan: ContentPlan,
    storyboard: Storyboard
  ): { clip_plan: ClipPlanPanelBundle; mode: string } {
    const rates = { veo_standard: 0.4, veo_fast: 0.15, omni_adapter: 0.12, programmatic_ui: 0.0 };
    let totalCost = 0;
    let naiveCost = 0;

    const allocations: ClipAllocation[] = storyboard.scenes.map((scene, idx) => {
      const dur = Math.max(2, Math.round(scene.duration_sec));
      const billable = dur <= 4 ? 4 : dur <= 6 ? 6 : 8;
      const naive = Number((billable * rates.veo_standard).toFixed(2));
      naiveCost += naive;

      const isCta = idx === storyboard.scenes.length - 1 || scene.label.toLowerCase().includes("cta");
      const engine: ClipAllocation["assigned_engine"] = isCta
        ? "programmatic_ui"
        : idx === 0
        ? "veo_standard"
        : "veo_fast";
      const est = Number((billable * rates[engine]).toFixed(2));
      totalCost += est;

      return {
        scene_number: scene.scene_number,
        label: scene.label,
        duration_sec: dur,
        assigned_engine: engine,
        engine_display_name:
          engine === "programmatic_ui"
            ? "Programmatic UI + FFmpeg ($0/s)"
            : engine === "veo_standard"
            ? "Google Veo 3.1 Standard"
            : "Google Veo 3.1 Fast (Cost-Optimized)",
        rationale: isCta
          ? "Crisp vector/FFmpeg rendering prevents AI text garbling at $0 cost."
          : idx === 0
          ? "Frame-1 hero hardware close-up gets highest fidelity."
          : "Secondary demo beat runs identically on Veo Fast at 62% lower cost.",
        estimated_cost_usd: est,
        naive_veo_standard_cost_usd: naive,
        vo_constraint_note: isCta
          ? "Exact duration fit; zero AI hallucination risk."
          : `VO constraint: ${billable}s clip trimmed cleanly to ${dur}s in ${plan.aspect_ratio}.`,
        model_prompt: `Vertical 9:16 moody hardware close-up (#060913 to #2F5BFF blueprint grid), ${scene.visual_description}`,
        negative_prompt: "garbled text, talking head face-cam, bright daylight, watermark",
      };
    });

    const savings = naiveCost > 0 ? Number((((naiveCost - totalCost) / naiveCost) * 100).toFixed(1)) : 0;
    return {
      clip_plan: {
        storyboard_id: storyboard.id,
        total_duration_seconds: storyboard.total_duration_seconds,
        panel_dialogue: [
          {
            speaker: "VO Constraint Engineer",
            role: "Veo Limits",
            stance: "Enforce 4s/6s/8s Snap",
            point: "Keep AI prompts purely cinematic/hardware-focused and composite crisp Moody pill captions programmatically.",
          },
          {
            speaker: "Cost & Model Router",
            role: "Unit Economics",
            stance: `Save ${savings}%`,
            point: `Routing Frame 1 to Veo Standard, mid clips to Veo Fast, and CTA to Programmatic UI cuts cost from $${naiveCost.toFixed(2)} to $${totalCost.toFixed(2)}.`,
          },
          {
            speaker: "Paka Prompting Agent",
            role: "Visual Architect",
            stance: "Lock Moody Palette",
            point: "Every prompt locks #060913/#2F5BFF or #F59E0B studio lighting and external macro lens angle.",
          },
        ],
        allocations,
        total_estimated_cost_usd: Number(totalCost.toFixed(2)),
        naive_cost_usd: Number(naiveCost.toFixed(2)),
        savings_percent: savings,
      },
      mode: "browser_demo",
    };
  },

  async createVideo(
    storyboard: Storyboard,
    clipPlan: ClipPlanPanelBundle
  ): Promise<VideoProjectResult> {
    const jobId = uid();
    let finalUrl = "";

    // Generate a real playable WebM animation right in the browser when running on static GitHub Pages!
    if (typeof document !== "undefined" && typeof MediaRecorder !== "undefined") {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 450;
        canvas.height = 800;
        const ctx = canvas.getContext("2d");
        if (ctx && typeof canvas.captureStream === "function") {
          const stream = canvas.captureStream(20);
          const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
          const chunks: BlobPart[] = [];
          recorder.ondataavailable = (e) => {
            if (e.data.size > 0) chunks.push(e.data);
          };
          const done = new Promise<string>((resolve) => {
            recorder.onstop = () => {
              const blob = new Blob(chunks, { type: "video/webm" });
              resolve(URL.createObjectURL(blob));
            };
          });
          recorder.start();
          const totalMs = Math.min(4000, storyboard.total_duration_seconds * 400);
          const start = performance.now();
          await new Promise<void>((res) => {
            const draw = () => {
              const elapsed = performance.now() - start;
              const p = Math.min(1, elapsed / totalMs);
              ctx.fillStyle = "#060913";
              ctx.fillRect(0, 0, 450, 800);
              ctx.strokeStyle = "rgba(96,165,250,0.12)";
              for (let x = 0; x < 450; x += 30) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, 800);
                ctx.stroke();
              }
              for (let y = 0; y < 800; y += 30) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(450, y);
                ctx.stroke();
              }
              // Mac notch bar
              ctx.fillStyle = "#0b1226";
              ctx.strokeStyle = "#2f5bff";
              ctx.lineWidth = 2;
              ctx.fillRect(45, 250, 360, 150);
              ctx.strokeRect(45, 250, 360, 150);
              ctx.fillStyle = "#000000";
              ctx.fillRect(175, 250, 100, 20);
              ctx.fillStyle = "#f8fafc";
              ctx.font = "bold 16px monospace";
              ctx.fillText(storyboard.hook_text.slice(0, 34), 60, 160);
              ctx.font = "14px monospace";
              ctx.fillStyle = "#93c5fd";
              ctx.fillText("Moody Notch Prompter • Voice Synced", 65, 315 - p * 18);
              ctx.fillStyle = "#2f5bff";
              ctx.fillRect(65, 378, 80 + 220 * Math.abs(Math.sin(p * 9)), 5);

              if (elapsed < totalMs) {
                requestAnimationFrame(draw);
              } else {
                recorder.stop();
                res();
              }
            };
            requestAnimationFrame(draw);
          });
          finalUrl = await done;
        }
      } catch {
        finalUrl = "";
      }
    }

    return {
      job_id: jobId,
      storyboard_id: storyboard.id,
      mode_summary:
        "GitHub Pages Browser Demo Render (connect local ./start.sh FastAPI backend for full FFmpeg MP4 + live Veo)",
      final_video_url: finalUrl,
      final_duration_sec: storyboard.total_duration_seconds,
      resolution: "720x1280",
      total_cost_usd: clipPlan.total_estimated_cost_usd,
      savings_percent: clipPlan.savings_percent,
      clips: clipPlan.allocations.map((a) => ({
        scene_number: a.scene_number,
        engine_used: a.engine_display_name,
        mode: a.assigned_engine === "programmatic_ui" ? "programmatic_ui" : "demo_synth",
        duration_sec: a.duration_sec,
        clip_url: finalUrl || "#demo-clip",
        prompt_used: a.model_prompt,
        status: "ready",
      })),
      caption_final: storyboard.caption_draft,
      pinned_comment: storyboard.pinned_comment,
      dm_auto_reply: storyboard.dm_auto_reply,
      hashtags: storyboard.hashtags,
      approval_status: "pending_approval",
    };
  },
};
