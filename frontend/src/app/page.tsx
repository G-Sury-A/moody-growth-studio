"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import StageStepper, { STAGE_META, StageId } from "@/components/StageStepper";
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
      setPlanMessages((prev) => [...prev, { role: "agent", content: res.reply }]);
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

  const activeMeta = STAGE_META.find((s) => s.id === stage) || STAGE_META[0];

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col lg:flex-row">
        <StageStepper
          currentStage={stage}
          unlockedStages={unlockedStages}
          onSelectStage={setStage}
          health={health}
          plan={plan}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Translucent macOS Toolbar Header (Functional Layer) */}
          <div className="liquid-chrome sticky top-0 z-20 hidden items-center justify-between border-b px-8 py-3.5 lg:flex">
            <div>
              <h1 className="apple-display text-[17px] font-semibold text-[var(--label-primary)]">
                {activeMeta.label}
              </h1>
              <p className="text-[12px] text-[var(--label-secondary)]">
                {activeMeta.subtitle}
              </p>
            </div>
            {loading && (
              <div className="flex items-center gap-2 rounded-full bg-[var(--bg-fill)] px-3 py-1 text-[12px] font-medium text-[var(--label-secondary)]">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--accent)]" />
                Processing…
              </div>
            )}
          </div>

          <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
            {error && (
              <div
                role="alert"
                className="mb-6 rounded-xl border border-[var(--red)]/30 bg-[var(--red-soft)] px-4 py-3 text-[13px] text-[var(--red-text)]"
              >
                <strong>Unable to complete request:</strong> {error}
              </div>
            )}

            {!brand ? (
              <div className="apple-surface rounded-2xl p-12 text-center text-[14px] text-[var(--label-secondary)]">
                Loading Moody Teleprompter workspace…
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={stage}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ type: "spring", bounce: 0, duration: 0.28 }}
                >
                  {stage === "brand" && (
                    <BrandTastePanel
                      brand={brand}
                      loading={loading}
                      onUpdateBrand={(payload) =>
                        runSafe(async () => {
                          const updated = await studioApi.updateBrand(payload);
                          setBrand(updated);
                        })
                      }
                      onResetBrand={() =>
                        runSafe(async () => {
                          const reset = await studioApi.resetBrand();
                          setBrand(reset);
                        })
                      }
                      onStartPlanning={handleStartPlanning}
                    />
                  )}

                  {stage === "plan" && plan && (
                    <PlanningWorkspace
                      plan={plan}
                      messages={planMessages}
                      loading={loading}
                      onSendMessage={handlePlanMessage}
                      onUpdatePlan={setPlan}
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
                      onUpdateStoryboard={setStoryboard}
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
                      onRequestStoryboardRevision={(note) =>
                        runSafe(async () => {
                          if (!plan || !research || !storyboard) return;
                          const res = await studioApi.reviseStoryboard(
                            plan,
                            research,
                            storyboard,
                            "revise",
                            note
                          );
                          setStoryboard(res.storyboard);
                          setVideoResult(null);
                          setStage("storyboard");
                        })
                      }
                      onBackToStoryboard={() => setStage("storyboard")}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            )}
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}
