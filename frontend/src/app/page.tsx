"use client";

import React, { useEffect, useState } from "react";
import StageStepper, { StageId } from "@/components/StageStepper";
import BrandTastePanel from "@/components/BrandTastePanel";
import PlanningWorkspace from "@/components/PlanningWorkspace";
import ResearchPanel from "@/components/ResearchPanel";
import StoryboardWorkspace from "@/components/StoryboardWorkspace";
import VideoApprovalStudio from "@/components/VideoApprovalStudio";
import {
  BrandProfile,
  ClipPlanPanelBundle,
  ContentPlan,
  HealthInfo,
  PlanChatMessage,
  ResearchBundle,
  Storyboard,
  studioApi,
  VideoProjectResult,
} from "@/lib/api";

export default function MoodyGrowthStudioPage() {
  const [stage, setStage] = useState<StageId>("brand");
  const [health, setHealth] = useState<HealthInfo | null>(null);
  const [brand, setBrand] = useState<BrandProfile | null>(null);
  const [plan, setPlan] = useState<ContentPlan | null>(null);
  const [planMessages, setPlanMessages] = useState<PlanChatMessage[]>([]);
  const [research, setResearch] = useState<ResearchBundle | null>(null);
  const [storyboard, setStoryboard] = useState<Storyboard | null>(null);
  const [clipPlan, setClipPlan] = useState<ClipPlanPanelBundle | null>(null);
  const [videoResult, setVideoResult] = useState<VideoProjectResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [h, b] = await Promise.all([studioApi.health(), studioApi.getBrand()]);
        setHealth(h);
        setBrand(b);
      } catch (e) {
        setError(
          e instanceof Error ? e.message : "Failed to connect to Moody Studio backend."
        );
      }
    })();
  }, []);

  const unlockedStages: Record<StageId, boolean> = {
    brand: Boolean(brand),
    plan: Boolean(plan),
    research: Boolean(research),
    storyboard: Boolean(storyboard),
    studio: Boolean(clipPlan),
  };

  const runSafe = async (fn: () => Promise<void>) => {
    setError(null);
    setLoading(true);
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unexpected error");
    } finally {
      setLoading(false);
    }
  };

  const handleStartPlanning = (durationSec?: number, productFocus?: string) =>
    runSafe(async () => {
      const res = await studioApi.startPlan({
        override_duration_seconds: durationSec,
        override_product: productFocus,
      });
      setPlan(res.plan);
      setPlanMessages([res.message]);
      setResearch(null);
      setStoryboard(null);
      setClipPlan(null);
      setVideoResult(null);
      setStage("plan");
    });

  const handlePlanMessage = (text: string) =>
    runSafe(async () => {
      if (!plan) return;
      const nextHistory: PlanChatMessage[] = [
        ...planMessages,
        { role: "user", content: text },
      ];
      setPlanMessages(nextHistory);
      const res = await studioApi.sendPlanMessage(plan, nextHistory, text);
      setPlan(res.plan);
      setPlanMessages([...nextHistory, { role: "agent", content: res.reply }]);
    });

  const handlePlanDecision = (
    decision: "approve" | "revise" | "disapprove",
    feedback?: string
  ) =>
    runSafe(async () => {
      if (!plan) return;
      const res = await studioApi.decidePlan(plan, decision, feedback);
      setPlan(res.plan);
      setPlanMessages((prev) => [
        ...prev,
        { role: "agent", content: res.reply },
      ]);
      if (decision === "approve") {
        const rb = await studioApi.runResearch(res.plan);
        setResearch(rb);
        setStage("research");
      }
    });

  const handleRerunResearch = (customKeywords: string[]) =>
    runSafe(async () => {
      if (!plan) return;
      const rb = await studioApi.runResearch(plan, customKeywords);
      setResearch(rb);
    });

  const handleBuildStoryboard = () =>
    runSafe(async () => {
      if (!plan || !research) return;
      const res = await studioApi.generateStoryboard(plan, research);
      setStoryboard(res.storyboard);
      setStage("storyboard");
    });

  const handleStoryboardDecision = (
    decision: "approve" | "revise" | "disapprove",
    feedback?: string
  ) =>
    runSafe(async () => {
      if (!plan || !research || !storyboard) return;
      const res = await studioApi.reviseStoryboard(
        plan,
        research,
        storyboard,
        decision,
        feedback
      );
      setStoryboard(res.storyboard);
      if (decision === "approve") {
        const cp = await studioApi.planVideoClips(plan, research, res.storyboard);
        setClipPlan(cp.clip_plan);
        setVideoResult(null);
        setStage("studio");
      }
    });

  const handleCreateVideo = () =>
    runSafe(async () => {
      if (!plan || !research || !storyboard || !clipPlan) return;
      const out = await studioApi.createVideo(plan, research, storyboard, clipPlan);
      setVideoResult(out);
    });

  const handleApproveVideo = (
    decision: "approve" | "request_changes",
    note?: string
  ) =>
    runSafe(async () => {
      if (!videoResult) return;
      const updated = await studioApi.approveVideo(videoResult, decision, note);
      setVideoResult(updated);
    });

  return (
    <div className="min-h-screen pb-16">
      <StageStepper
        currentStage={stage}
        unlockedStages={unlockedStages}
        onSelectStage={setStage}
        health={health}
      />

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        {error && (
          <div className="mb-5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
            <strong>Error:</strong> {error}
          </div>
        )}

        {!brand ? (
          <div className="moody-card rounded-2xl p-10 text-center text-sm text-slate-300">
            Loading Moody Teleprompter brand &amp; @mjarosz.img taste intelligence...
          </div>
        ) : (
          <>
            {stage === "brand" && (
              <BrandTastePanel
                brand={brand}
                loading={loading}
                onUpdateBrand={async (payload) => {
                  const updated = await studioApi.updateBrand(payload);
                  setBrand(updated);
                }}
                onResetBrand={async () => {
                  const reset = await studioApi.resetBrand();
                  setBrand(reset);
                }}
                onStartPlanning={handleStartPlanning}
              />
            )}

            {stage === "plan" && plan && (
              <PlanningWorkspace
                plan={plan}
                messages={planMessages}
                loading={loading}
                onSendMessage={handlePlanMessage}
                onDecision={handlePlanDecision}
              />
            )}

            {stage === "research" && research && (
              <ResearchPanel
                research={research}
                loading={loading}
                onRerunResearch={handleRerunResearch}
                onBuildStoryboard={handleBuildStoryboard}
              />
            )}

            {stage === "storyboard" && storyboard && (
              <StoryboardWorkspace
                storyboard={storyboard}
                loading={loading}
                onDecision={handleStoryboardDecision}
              />
            )}

            {stage === "studio" && clipPlan && (
              <VideoApprovalStudio
                clipPlan={clipPlan}
                videoResult={videoResult}
                loading={loading}
                onUpdateClipPlan={setClipPlan}
                onCreateVideo={handleCreateVideo}
                onApproveVideo={handleApproveVideo}
                onBackToStoryboard={() => setStage("storyboard")}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
