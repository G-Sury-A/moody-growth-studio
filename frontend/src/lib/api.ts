import { staticFallback } from "./staticFallback";

export interface ProductItem {
  id: string;
  name: string;
  platform: string;
  pricing: string;
  tagline: string;
  core_features: string[];
  cta_keyword: string;
  destination_url: string;
}

export interface ColorSwatch {
  name: string;
  hex: string;
  usage: string;
}

export interface ReelBenchmark {
  id: string;
  date: string;
  title: string;
  format: string;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  hook_style: string;
  visual_pattern: string;
  cta_type: string;
  verdict: "winner" | "mid" | "underperformed";
  takeaway: string;
}

export interface TasteProfile {
  creator_handle: string;
  creator_name: string;
  location: string;
  bio_lines: string[];
  followers: number;
  total_reels: number;
  median_views: number;
  breakout_threshold: number;
  what_works: string[];
  what_fails: string[];
  hook_pillars: string[];
  visual_rules: string[];
  audio_rules: string[];
  funnel_rules: string[];
}

export interface BrandProfile {
  app_name: string;
  brand_promise: string;
  target_audience: string[];
  objections_to_preempt: string[];
  color_palette: ColorSwatch[];
  typography_style: string;
  products: ProductItem[];
  taste: TasteProfile;
  benchmarks: ReelBenchmark[];
}

export interface ContentPlan {
  id: string;
  title: string;
  product_focus: string;
  target_duration_seconds: number;
  aspect_ratio: "9:16" | "16:9" | "1:1";
  hook_pillar: string;
  target_audience_segment: string;
  visual_direction: string;
  audio_direction: string;
  cta_keyword: string;
  dm_funnel_copy: string;
  key_message: string;
  status: "draft" | "revising" | "approved" | "disapproved";
  revision_notes: string[];
}

export interface PlanChatMessage {
  role: "user" | "agent";
  content: string;
}

export interface AgentFinding {
  agent_name: string;
  agent_role: string;
  focus_keywords: string[];
  summary: string;
  recommended_hooks: string[];
  avoid_patterns: string[];
}

export interface TrendKeyword {
  keyword: string;
  trend_score: number;
  momentum: "rising" | "breakout" | "steady" | "declining";
  source: string;
  recommended_placement: "hook" | "caption" | "hashtags" | "avoid";
}

export interface PanelTurn {
  speaker: string;
  role: string;
  stance: string;
  point: string;
}

export interface ResearchBundle {
  id: string;
  plan_id: string;
  seed_keywords: string[];
  agent_findings: AgentFinding[];
  google_trends: TrendKeyword[];
  trends_source_mode: "live_pytrends" | "curated_fallback";
  panel_discussion: PanelTurn[];
  panel_consensus_angle: string;
  selected_hooks: string[];
  caption_keywords: string[];
  excluded_keywords: string[];
}

export interface StoryboardScene {
  scene_number: number;
  label: string;
  start_sec: number;
  end_sec: number;
  duration_sec: number;
  shot_type: string;
  visual_description: string;
  on_screen_text: string;
  voiceover_line: string;
  ui_overlay_cue: string;
  audio_cue: string;
}

export interface Storyboard {
  id: string;
  plan_id: string;
  research_id: string;
  total_duration_seconds: number;
  aspect_ratio: string;
  hook_text: string;
  scenes: StoryboardScene[];
  caption_draft: string;
  pinned_comment: string;
  dm_auto_reply: string;
  hashtags: string[];
  status: "draft" | "revising" | "approved" | "disapproved";
  revision_count: number;
}

export interface ClipAllocation {
  scene_number: number;
  label: string;
  duration_sec: number;
  assigned_engine: "veo_fast" | "veo_standard" | "omni_adapter" | "programmatic_ui";
  engine_display_name: string;
  rationale: string;
  estimated_cost_usd: number;
  naive_veo_standard_cost_usd: number;
  vo_constraint_note: string;
  model_prompt: string;
  negative_prompt: string;
}

export interface ClipPlanPanelBundle {
  storyboard_id: string;
  total_duration_seconds: number;
  panel_dialogue: PanelTurn[];
  allocations: ClipAllocation[];
  total_estimated_cost_usd: number;
  naive_cost_usd: number;
  savings_percent: number;
}

export interface VideoClipArtifact {
  scene_number: number;
  engine_used: string;
  mode: "live_veo" | "live_omni" | "programmatic_ui" | "demo_synth";
  duration_sec: number;
  clip_url: string;
  prompt_used: string;
  status: string;
}

export interface VideoProjectResult {
  job_id: string;
  storyboard_id: string;
  mode_summary: string;
  final_video_url: string;
  final_duration_sec: number;
  resolution: string;
  total_cost_usd: number;
  savings_percent: number;
  clips: VideoClipArtifact[];
  caption_final: string;
  pinned_comment: string;
  dm_auto_reply: string;
  hashtags: string[];
  approval_status: "pending_approval" | "approved" | "changes_requested";
  approval_note?: string | null;
}

export interface HealthInfo {
  status: string;
  gemini_configured: boolean;
  gemini_text_model: string;
  veo_fast_model: string;
  veo_standard_model: string;
  omni_configured: boolean;
  omni_provider_name: string;
  live_google_trends_enabled: boolean;
}

function isStaticHosting(): boolean {
  return (
    typeof window !== "undefined" &&
    window.location.hostname.endsWith("github.io")
  );
}

async function apiFetch<T>(
  url: string,
  init: RequestInit | undefined,
  fallbackFn: () => T | Promise<T>
): Promise<T> {
  if (isStaticHosting()) {
    return fallbackFn();
  }
  try {
    const res = await fetch(url, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers || {}),
      },
    });
    const contentType = res.headers.get("content-type") || "";
    if (!res.ok || !contentType.includes("application/json")) {
      return fallbackFn();
    }
    return (await res.json()) as T;
  } catch {
    return fallbackFn();
  }
}

export const studioApi = {
  health: () =>
    apiFetch<HealthInfo>("/api/health", undefined, () => staticFallback.health()),
  getBrand: () =>
    apiFetch<BrandProfile>("/api/brand", undefined, () => staticFallback.getBrand()),
  updateBrand: (payload: {
    brand_promise?: string;
    target_audience?: string[];
    what_works?: string[];
    what_fails?: string[];
    hook_pillars?: string[];
  }) =>
    apiFetch<BrandProfile>(
      "/api/brand",
      { method: "PUT", body: JSON.stringify(payload) },
      () => staticFallback.updateBrand(payload)
    ),
  resetBrand: () =>
    apiFetch<BrandProfile>("/api/brand/reset", { method: "POST" }, () =>
      staticFallback.resetBrand()
    ),
  startPlan: (payload?: { override_duration_seconds?: number; override_product?: string }) =>
    apiFetch<{ plan: ContentPlan; message: PlanChatMessage }>(
      "/api/plan/start",
      { method: "POST", body: JSON.stringify(payload || {}) },
      () => staticFallback.startPlan(payload)
    ),
  sendPlanMessage: (plan: ContentPlan, history: PlanChatMessage[], userMessage: string) =>
    apiFetch<{ plan: ContentPlan; reply: string; mode: string }>(
      "/api/plan/message",
      { method: "POST", body: JSON.stringify({ plan, history, user_message: userMessage }) },
      () => staticFallback.sendPlanMessage(plan, userMessage)
    ),
  decidePlan: (
    plan: ContentPlan,
    decision: "approve" | "revise" | "disapprove",
    feedback?: string
  ) =>
    apiFetch<{ plan: ContentPlan; reply: string; mode: string }>(
      "/api/plan/decide",
      { method: "POST", body: JSON.stringify({ plan, decision, feedback }) },
      () => staticFallback.decidePlan(plan, decision, feedback)
    ),
  runResearch: (plan: ContentPlan, customKeywords: string[] = []) =>
    apiFetch<ResearchBundle>(
      "/api/research/run",
      { method: "POST", body: JSON.stringify({ plan, custom_keywords: customKeywords }) },
      () => staticFallback.runResearch(plan, customKeywords)
    ),
  generateStoryboard: (plan: ContentPlan, research: ResearchBundle) =>
    apiFetch<{ storyboard: Storyboard; mode: string }>(
      "/api/storyboard/generate",
      { method: "POST", body: JSON.stringify({ plan, research }) },
      () => staticFallback.generateStoryboard(plan, research)
    ),
  reviseStoryboard: (
    plan: ContentPlan,
    research: ResearchBundle,
    storyboard: Storyboard,
    decision: "approve" | "revise" | "disapprove",
    feedback?: string
  ) =>
    apiFetch<{ storyboard: Storyboard; mode: string }>(
      "/api/storyboard/revise",
      {
        method: "POST",
        body: JSON.stringify({ plan, research, storyboard, decision, feedback }),
      },
      () => staticFallback.reviseStoryboard(plan, research, storyboard, decision, feedback)
    ),
  planVideoClips: (plan: ContentPlan, research: ResearchBundle, storyboard: Storyboard) =>
    apiFetch<{ clip_plan: ClipPlanPanelBundle; mode: string }>(
      "/api/video/plan-clips",
      { method: "POST", body: JSON.stringify({ plan, research, storyboard }) },
      () => staticFallback.planVideoClips(plan, storyboard)
    ),
  createVideo: (
    plan: ContentPlan,
    research: ResearchBundle,
    storyboard: Storyboard,
    clipPlan: ClipPlanPanelBundle
  ) =>
    apiFetch<VideoProjectResult>(
      "/api/video/create",
      {
        method: "POST",
        body: JSON.stringify({ plan, research, storyboard, clip_plan: clipPlan }),
      },
      () => staticFallback.createVideo(storyboard, clipPlan)
    ),
  approveVideo: (
    result: VideoProjectResult,
    decision: "approve" | "request_changes",
    note?: string
  ) =>
    apiFetch<VideoProjectResult>(
      "/api/video/approve",
      { method: "POST", body: JSON.stringify({ result, decision, note }) },
      () => ({
        ...result,
        approval_status: decision === "approve" ? "approved" : "changes_requested",
        approval_note: note || (decision === "approve" ? "Approved for @mjarosz.img!" : "Changes requested."),
      })
    ),
};
