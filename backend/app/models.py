from __future__ import annotations

from typing import Literal, Optional
from pydantic import BaseModel, Field


class ProductItem(BaseModel):
    id: str
    name: str
    platform: str
    pricing: str
    tagline: str
    core_features: list[str]
    cta_keyword: str
    destination_url: str


class ColorSwatch(BaseModel):
    name: str
    hex: str
    usage: str


class ReelBenchmark(BaseModel):
    id: str
    date: str
    title: str
    format: str
    views: int
    likes: int
    comments: int
    shares: int
    hook_style: str
    visual_pattern: str
    cta_type: str
    verdict: Literal["winner", "mid", "underperformed"]
    takeaway: str


class TasteProfile(BaseModel):
    creator_handle: str
    creator_name: str
    location: str
    bio_lines: list[str]
    followers: int
    total_reels: int
    median_views: int
    breakout_threshold: int
    what_works: list[str]
    what_fails: list[str]
    hook_pillars: list[str]
    visual_rules: list[str]
    audio_rules: list[str]
    funnel_rules: list[str]


class BrandProfile(BaseModel):
    app_name: str
    brand_promise: str
    target_audience: list[str]
    objections_to_preempt: list[str]
    color_palette: list[ColorSwatch]
    typography_style: str
    products: list[ProductItem]
    taste: TasteProfile
    benchmarks: list[ReelBenchmark]


class BrandUpdateRequest(BaseModel):
    brand_promise: Optional[str] = None
    target_audience: Optional[list[str]] = None
    what_works: Optional[list[str]] = None
    what_fails: Optional[list[str]] = None
    hook_pillars: Optional[list[str]] = None


class ContentPlan(BaseModel):
    id: str
    title: str
    product_focus: str
    target_duration_seconds: int = Field(ge=3, le=120)
    aspect_ratio: Literal["9:16", "16:9", "1:1"] = "9:16"
    hook_pillar: str
    target_audience_segment: str
    visual_direction: str
    audio_direction: str
    cta_keyword: str
    dm_funnel_copy: str
    key_message: str
    status: Literal["draft", "revising", "approved", "disapproved"] = "draft"
    revision_notes: list[str] = Field(default_factory=list)


class PlanChatMessage(BaseModel):
    role: Literal["user", "agent"]
    content: str


class PlanStartRequest(BaseModel):
    override_duration_seconds: Optional[int] = None
    override_product: Optional[str] = None


class PlanMessageRequest(BaseModel):
    plan: ContentPlan
    history: list[PlanChatMessage]
    user_message: str


class PlanDecisionRequest(BaseModel):
    plan: ContentPlan
    decision: Literal["approve", "revise", "disapprove"]
    feedback: Optional[str] = None


class AgentFinding(BaseModel):
    agent_name: str
    agent_role: str
    focus_keywords: list[str]
    summary: str
    recommended_hooks: list[str]
    avoid_patterns: list[str]


class TrendKeyword(BaseModel):
    keyword: str
    trend_score: int
    momentum: Literal["rising", "breakout", "steady", "declining"]
    source: str
    recommended_placement: Literal["hook", "caption", "hashtags", "avoid"]


class PanelTurn(BaseModel):
    speaker: str
    role: str
    stance: str
    point: str


class ResearchBundle(BaseModel):
    id: str
    plan_id: str
    seed_keywords: list[str]
    agent_findings: list[AgentFinding]
    google_trends: list[TrendKeyword]
    trends_source_mode: Literal["live_pytrends", "curated_fallback"]
    panel_discussion: list[PanelTurn]
    panel_consensus_angle: str
    selected_hooks: list[str]
    caption_keywords: list[str]
    excluded_keywords: list[str]


class ResearchRunRequest(BaseModel):
    plan: ContentPlan
    custom_keywords: list[str] = Field(default_factory=list)


class StoryboardScene(BaseModel):
    scene_number: int
    label: str
    start_sec: float
    end_sec: float
    duration_sec: float
    shot_type: str
    visual_description: str
    on_screen_text: str
    voiceover_line: str
    ui_overlay_cue: str
    audio_cue: str


class Storyboard(BaseModel):
    id: str
    plan_id: str
    research_id: str
    total_duration_seconds: int
    aspect_ratio: str
    hook_text: str
    scenes: list[StoryboardScene]
    caption_draft: str
    pinned_comment: str
    dm_auto_reply: str
    hashtags: list[str]
    status: Literal["draft", "revising", "approved", "disapproved"] = "draft"
    revision_count: int = 0


class StoryboardGenerateRequest(BaseModel):
    plan: ContentPlan
    research: ResearchBundle


class StoryboardReviseRequest(BaseModel):
    plan: ContentPlan
    research: ResearchBundle
    storyboard: Storyboard
    decision: Literal["approve", "revise", "disapprove"]
    feedback: Optional[str] = None


class ClipAllocation(BaseModel):
    scene_number: int
    label: str
    duration_sec: int
    assigned_engine: Literal["veo_fast", "veo_standard", "omni_adapter", "programmatic_ui"]
    engine_display_name: str
    rationale: str
    estimated_cost_usd: float
    naive_veo_standard_cost_usd: float
    vo_constraint_note: str
    model_prompt: str
    negative_prompt: str


class ClipPlanPanelBundle(BaseModel):
    storyboard_id: str
    total_duration_seconds: int
    panel_dialogue: list[PanelTurn]
    allocations: list[ClipAllocation]
    total_estimated_cost_usd: float
    naive_cost_usd: float
    savings_percent: float


class VideoClipArtifact(BaseModel):
    scene_number: int
    engine_used: str
    mode: Literal["live_veo", "live_omni", "programmatic_ui", "demo_synth"]
    duration_sec: float
    clip_url: str
    prompt_used: str
    status: str


class VideoProjectResult(BaseModel):
    job_id: str
    storyboard_id: str
    mode_summary: str
    final_video_url: str
    final_duration_sec: float
    resolution: str
    total_cost_usd: float
    savings_percent: float
    clips: list[VideoClipArtifact]
    caption_final: string
    pinned_comment: string
    dm_auto_reply: string
    hashtags: list[str]
    approval_status: Literal["pending_approval", "approved", "changes_requested"] = "pending_approval"
    approval_note: Optional[str] = None


class VideoPlanRequest(BaseModel):
    plan: ContentPlan
    research: ResearchBundle
    storyboard: Storyboard


class VideoCreateRequest(BaseModel):
    plan: ContentPlan
    research: ResearchBundle
    storyboard: Storyboard
    clip_plan: ClipPlanPanelBundle


class VideoApprovalRequest(BaseModel):
    result: VideoProjectResult
    decision: Literal["approve", "request_changes"]
    note: Optional[str] = None
