from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.agents.planner import build_default_plan, decide_plan, iterate_plan
from app.agents.researcher import run_research_panel
from app.agents.storyboarder import generate_storyboard, revise_storyboard
from app.agents.video_studio import build_clip_plan_panel, decide_final_video, execute_video_creation
from app.brand_store import get_brand_profile, reset_brand_profile, update_brand_profile
from app.config import RENDERS_DIR, settings
from app.models import (
    BrandProfile,
    BrandUpdateRequest,
    PlanDecisionRequest,
    PlanMessageRequest,
    PlanStartRequest,
    ResearchBundle,
    ResearchRunRequest,
    StoryboardGenerateRequest,
    StoryboardReviseRequest,
    VideoApprovalRequest,
    VideoCreateRequest,
    VideoPlanRequest,
    VideoProjectResult,
)

app = FastAPI(
    title="Moody Growth Studio API",
    description="Multi-agent content planning, Google Trends research, storyboarding, and Veo/Omni video studio for @mjarosz.img",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/renders", StaticFiles(directory=str(RENDERS_DIR)), name="renders")


@app.get("/api/health")
def health() -> dict:
    return {
        "status": "ok",
        "gemini_configured": settings.has_gemini,
        "gemini_text_model": settings.gemini_text_model,
        "veo_fast_model": settings.veo_fast_model,
        "veo_standard_model": settings.veo_standard_model,
        "omni_configured": settings.has_omni,
        "omni_provider_name": settings.omni_provider_name,
        "live_google_trends_enabled": settings.enable_live_trends,
    }


@app.get("/api/brand", response_model=BrandProfile)
def api_get_brand() -> BrandProfile:
    return get_brand_profile()


@app.put("/api/brand", response_model=BrandProfile)
def api_update_brand(req: BrandUpdateRequest) -> BrandProfile:
    return update_brand_profile(req)


@app.post("/api/brand/reset", response_model=BrandProfile)
def api_reset_brand() -> BrandProfile:
    return reset_brand_profile()


@app.post("/api/plan/start")
def api_plan_start(req: PlanStartRequest | None = None) -> dict:
    brand = get_brand_profile()
    plan, message = build_default_plan(brand, req)
    return {"plan": plan, "message": message}


@app.post("/api/plan/message")
def api_plan_message(req: PlanMessageRequest) -> dict:
    brand = get_brand_profile()
    updated_plan, reply, mode = iterate_plan(brand, req)
    return {"plan": updated_plan, "reply": reply, "mode": mode}


@app.post("/api/plan/decide")
def api_plan_decide(req: PlanDecisionRequest) -> dict:
    brand = get_brand_profile()
    updated_plan, reply, mode = decide_plan(brand, req)
    return {"plan": updated_plan, "reply": reply, "mode": mode}


@app.post("/api/research/run", response_model=ResearchBundle)
async def api_research_run(req: ResearchRunRequest) -> ResearchBundle:
    brand = get_brand_profile()
    return await run_research_panel(brand, req)


@app.post("/api/storyboard/generate")
def api_storyboard_generate(req: StoryboardGenerateRequest) -> dict:
    brand = get_brand_profile()
    storyboard, mode = generate_storyboard(brand, req)
    return {"storyboard": storyboard, "mode": mode}


@app.post("/api/storyboard/revise")
def api_storyboard_revise(req: StoryboardReviseRequest) -> dict:
    brand = get_brand_profile()
    storyboard, mode = revise_storyboard(brand, req)
    return {"storyboard": storyboard, "mode": mode}


@app.post("/api/video/plan-clips")
def api_video_plan_clips(req: VideoPlanRequest) -> dict:
    brand = get_brand_profile()
    clip_plan, mode = build_clip_plan_panel(brand, req)
    return {"clip_plan": clip_plan, "mode": mode}


@app.post("/api/video/create", response_model=VideoProjectResult)
def api_video_create(req: VideoCreateRequest) -> VideoProjectResult:
    return execute_video_creation(req)


@app.post("/api/video/approve", response_model=VideoProjectResult)
def api_video_approve(req: VideoApprovalRequest) -> VideoProjectResult:
    return decide_final_video(req)
