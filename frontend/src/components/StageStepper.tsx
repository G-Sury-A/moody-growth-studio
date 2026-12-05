"use client";

import React from "react";
import { Check, Clapperboard, Compass, Cpu, Film, Sparkles } from "lucide-react";
import type { HealthInfo } from "@/lib/api";

export type StageId = "brand" | "plan" | "research" | "storyboard" | "studio";

interface StageStepperProps {
  currentStage: StageId;
  unlockedStages: Record<StageId, boolean>;
  onSelectStage: (stage: StageId) => void;
  health: HealthInfo | null;
}

const STAGES: { id: StageId; step: string; label: string; icon: React.ReactNode }[] = [
  { id: "brand", step: "01", label: "Brand & Taste", icon: <Sparkles className="h-4 w-4" /> },
  { id: "plan", step: "02", label: "Plan Agent", icon: <Compass className="h-4 w-4" /> },
  { id: "research", step: "03", label: "Research & Trends", icon: <Cpu className="h-4 w-4" /> },
  { id: "storyboard", step: "04", label: "Storyboard", icon: <Clapperboard className="h-4 w-4" /> },
  { id: "studio", step: "05", label: "VO Studio & Approve", icon: <Film className="h-4 w-4" /> },
];

export default function StageStepper({
  currentStage,
  unlockedStages,
  onSelectStage,
  health,
}: StageStepperProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-blue-400/15 bg-[#060913]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-400/30 bg-[#2F5BFF]/20 font-mono text-lg font-bold text-white shadow-[0_0_24px_rgba(47,91,255,0.45)]">
            M
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-semibold tracking-tight text-white">
                Moody Growth Studio
              </h1>
              <span className="rounded-full border border-blue-400/30 bg-blue-500/10 px-2 py-0.5 font-mono text-[11px] text-blue-300">
                @mjarosz.img
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Multi-Agent Content, Google Trends &amp; Cost-Optimized VO Video Engine
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {STAGES.map((st, idx) => {
            const isActive = currentStage === st.id;
            const isUnlocked = unlockedStages[st.id];
            const isPast =
              STAGES.findIndex((x) => x.id === currentStage) > idx && isUnlocked;

            return (
              <button
                key={st.id}
                type="button"
                disabled={!isUnlocked}
                onClick={() => isUnlocked && onSelectStage(st.id)}
                className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-all ${
                  isActive
                    ? "border-[#2F5BFF] bg-[#2F5BFF]/20 text-white shadow-[0_0_18px_rgba(47,91,255,0.3)]"
                    : isUnlocked
                    ? "border-slate-700/80 bg-slate-900/70 text-slate-300 hover:border-blue-400/40 hover:text-white"
                    : "cursor-not-allowed border-slate-800/60 bg-slate-950/40 text-slate-600"
                }`}
              >
                {isPast ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  st.icon
                )}
                <span className="font-mono text-[10px] opacity-70">{st.step}</span>
                <span>{st.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-[11px] font-mono">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 ${
              health?.gemini_configured
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                : "border-amber-500/30 bg-amber-500/10 text-amber-300"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                health?.gemini_configured ? "bg-emerald-400" : "bg-amber-400"
              }`}
            />
            {health?.gemini_configured ? "LIVE GEMINI + VEO" : "DEMO STUDIO MODE"}
          </span>
        </div>
      </div>
    </header>
  );
}
