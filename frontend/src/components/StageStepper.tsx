"use client";

import React from "react";
import {
  Check,
  Clapperboard,
  Compass,
  Film,
  Search,
  Sparkles,
} from "lucide-react";
import type { ContentPlan, HealthInfo } from "@/lib/api";

export type StageId = "brand" | "plan" | "research" | "storyboard" | "studio";

interface StageStepperProps {
  currentStage: StageId;
  unlockedStages: Record<StageId, boolean>;
  onSelectStage: (stage: StageId) => void;
  health: HealthInfo | null;
  plan: ContentPlan | null;
}

export const STAGE_META: {
  id: StageId;
  label: string;
  subtitle: string;
  icon: React.ReactNode;
}[] = [
  {
    id: "brand",
    label: "Overview & Taste",
    subtitle: "Product DNA, palette & @mjarosz.img performance benchmarks",
    icon: <Sparkles className="h-4 w-4" />,
  },
  {
    id: "plan",
    label: "Content Plan",
    subtitle: "Collaborate with the Planning Agent on duration, hook & funnel",
    icon: <Compass className="h-4 w-4" />,
  },
  {
    id: "research",
    label: "Research & Trends",
    subtitle: "Parallel creator scouts, Google Trends & agent panel debate",
    icon: <Search className="h-4 w-4" />,
  },
  {
    id: "storyboard",
    label: "Storyboard",
    subtitle: "Multi-clip beat sheet, captions & Comment-to-DM funnel",
    icon: <Clapperboard className="h-4 w-4" />,
  },
  {
    id: "studio",
    label: "VO Studio",
    subtitle: "Cost-optimized Veo/Omni routing, prompting & final approval",
    icon: <Film className="h-4 w-4" />,
  },
];

export default function StageStepper({
  currentStage,
  unlockedStages,
  onSelectStage,
  health,
  plan,
}: StageStepperProps) {
  const activeIdx = STAGE_META.findIndex((s) => s.id === currentStage);

  return (
    <>
      {/* Desktop macOS Translucent Sidebar (Functional Layer) */}
      <aside className="liquid-chrome hidden w-64 shrink-0 flex-col justify-between border-r p-4 lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="space-y-6">
          {/* App Identity */}
          <div className="flex items-center gap-3 px-2 pt-1">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-b from-[#0A84FF] to-[#0055D4] text-sm font-semibold text-white shadow-sm">
              M
            </div>
            <div className="min-w-0">
              <div className="truncate text-[14px] font-semibold tracking-tight text-[var(--label-primary)]">
                Moody Studio
              </div>
              <div className="truncate text-[12px] text-[var(--label-secondary)]">
                @mjarosz.img
              </div>
            </div>
          </div>

          {/* Workflow Navigation */}
          <nav aria-label="Workflow stages" className="space-y-1">
            <div className="px-2.5 pb-1 text-[11px] font-medium text-[var(--label-tertiary)]">
              Workflow
            </div>
            {STAGE_META.map((st, idx) => {
              const isActive = currentStage === st.id;
              const isUnlocked = unlockedStages[st.id];
              const isDone = activeIdx > idx && isUnlocked;

              return (
                <button
                  key={st.id}
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => isUnlocked && onSelectStage(st.id)}
                  className={`apple-press flex w-full items-center justify-between rounded-[10px] px-2.5 py-2 text-left text-[13px] font-medium transition-colors ${
                    isActive
                      ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                      : isUnlocked
                      ? "text-[var(--label-primary)] hover:bg-[var(--bg-fill)]"
                      : "cursor-not-allowed text-[var(--label-tertiary)] opacity-55"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className={
                        isActive
                          ? "text-[var(--accent)]"
                          : "text-[var(--label-secondary)]"
                      }
                    >
                      {st.icon}
                    </span>
                    <span>{st.label}</span>
                  </span>
                  {isDone && (
                    <Check
                      className="h-3.5 w-3.5 text-[var(--green-text)]"
                      aria-label="Completed"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Active Campaign Context */}
          {plan && (
            <div className="apple-surface-subtle rounded-xl p-3 text-[12px]">
              <div className="text-[11px] font-medium text-[var(--label-tertiary)]">
                Active Campaign
              </div>
              <div className="mt-1 truncate font-medium text-[var(--label-primary)]">
                {plan.product_focus.split("–")[0].trim()}
              </div>
              <div className="tabular mt-0.5 text-[var(--label-secondary)]">
                {plan.target_duration_seconds}s · {plan.aspect_ratio} · DM &ldquo;
                {plan.cta_keyword}&rdquo;
              </div>
            </div>
          )}
        </div>

        {/* Quiet Runtime Status */}
        <div className="border-t border-[var(--separator)] pb-8 pt-3 text-[12px]">
          <div className="flex items-center gap-2 px-1">
            <span
              className="h-2 w-2 rounded-full"
              style={{
                backgroundColor: health?.gemini_configured
                  ? "var(--green)"
                  : "var(--orange)",
              }}
            />
            <span className="font-medium text-[var(--label-primary)]">
              {health?.gemini_configured ? "Gemini + Veo Live" : "Studio Demo Mode"}
            </span>
          </div>
          <p className="mt-1 px-1 text-[11px] text-[var(--label-secondary)]">
            {health?.gemini_configured
              ? "Live agents & Veo generation active."
              : "FFmpeg stitcher active. Add GEMINI_API_KEY for live Veo."}
          </p>
        </div>
      </aside>

      {/* Mobile Compact Translucent Header (below lg) */}
      <header className="liquid-chrome sticky top-0 z-30 border-b px-4 py-3 lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-b from-[#0A84FF] to-[#0055D4] text-xs font-semibold text-white">
              M
            </div>
            <div>
              <div className="text-[14px] font-semibold text-[var(--label-primary)]">
                Moody Studio
              </div>
              <div className="text-[11px] text-[var(--label-secondary)]">
                {STAGE_META[activeIdx]?.label}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto">
            {STAGE_META.map((st) => {
              const isActive = currentStage === st.id;
              const isUnlocked = unlockedStages[st.id];
              return (
                <button
                  key={st.id}
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => isUnlocked && onSelectStage(st.id)}
                  title={st.label}
                  className={`apple-press flex h-9 min-w-[36px] items-center justify-center rounded-lg px-2 text-xs font-medium ${
                    isActive
                      ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                      : isUnlocked
                      ? "text-[var(--label-secondary)] hover:bg-[var(--bg-fill)]"
                      : "opacity-35"
                  }`}
                >
                  {st.icon}
                </button>
              );
            })}
          </div>
        </div>
      </header>
    </>
  );
}