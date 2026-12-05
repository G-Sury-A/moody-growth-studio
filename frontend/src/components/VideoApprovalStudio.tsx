"use client";

import React, { useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  DollarSign,
  Download,
  Film,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import type {
  ClipAllocation,
  ClipPlanPanelBundle,
  VideoProjectResult,
} from "@/lib/api";

interface VideoApprovalStudioProps {
  clipPlan: ClipPlanPanelBundle;
  videoResult: VideoProjectResult | null;
  loading: boolean;
  onUpdateClipPlan: (updated: ClipPlanPanelBundle) => void;
  onCreateVideo: () => Promise<void>;
  onApproveVideo: (
    decision: "approve" | "request_changes",
    note?: string
  ) => Promise<void>;
  onBackToStoryboard: () => void;
}

export default function VideoApprovalStudio({
  clipPlan,
  videoResult,
  loading,
  onUpdateClipPlan,
  onCreateVideo,
  onApproveVideo,
  onBackToStoryboard,
}: VideoApprovalStudioProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [approvalNote, setApprovalNote] = useState("");

  const copyText = (key: string, val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleEngineChange = (
    sceneNum: number,
    newEngine: ClipAllocation["assigned_engine"]
  ) => {
    const rates: Record<ClipAllocation["assigned_engine"], number> = {
      veo_standard: 0.4,
      veo_fast: 0.15,
      omni_adapter: 0.12,
      programmatic_ui: 0.0,
    };
    const names: Record<ClipAllocation["assigned_engine"], string> = {
      veo_standard: "Google Veo 3.1 Standard",
      veo_fast: "Google Veo 3.1 Fast (Cost-Optimized)",
      omni_adapter: "Omni Video Adapter",
      programmatic_ui: "Programmatic UI + FFmpeg ($0/s)",
    };

    const nextAllocs = clipPlan.allocations.map((a) => {
      if (a.scene_number !== sceneNum) return a;
      const billable = a.duration_sec <= 4 ? 4 : a.duration_sec <= 6 ? 6 : 8;
      const newCost = Number((billable * rates[newEngine]).toFixed(2));
      return {
        ...a,
        assigned_engine: newEngine,
        engine_display_name: names[newEngine],
        estimated_cost_usd: newEngine === "programmatic_ui" ? 0 : newCost,
      };
    });

    const totalEst = Number(
      nextAllocs.reduce((acc, a) => acc + a.estimated_cost_usd, 0).toFixed(2)
    );
    const savings =
      clipPlan.naive_cost_usd > 0
        ? Number(
            (
              ((clipPlan.naive_cost_usd - totalEst) / clipPlan.naive_cost_usd) *
              100
            ).toFixed(1)
          )
        : 0;

    onUpdateClipPlan({
      ...clipPlan,
      allocations: nextAllocs,
      total_estimated_cost_usd: totalEst,
      savings_percent: savings,
    });
  };

  const handlePromptChange = (sceneNum: number, nextPrompt: string) => {
    onUpdateClipPlan({
      ...clipPlan,
      allocations: clipPlan.allocations.map((a) =>
        a.scene_number === sceneNum ? { ...a, model_prompt: nextPrompt } : a
      ),
    });
  };

  return (
    <div className="space-y-6">
      {/* Cost Optimization & VO Constraints Panel */}
      <div className="moody-card rounded-2xl p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-blue-400" />
              <span className="font-mono text-[11px] text-blue-300">
                STAGE 5 — VO / GEMINI VIDEO / OMNI CLIP PANEL &amp; STITCHER
              </span>
            </div>
            <h2 className="mt-1 text-lg font-bold text-white">
              Cost-Effective Multi-Model Routing &amp; Paka Prompting Agent
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2 font-mono text-xs">
              <span className="text-slate-400">NAIVE VEO STD: </span>
              <span className="text-slate-300 line-through">
                ${clipPlan.naive_cost_usd.toFixed(2)}
              </span>
            </div>
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 font-mono text-xs text-emerald-300">
              <DollarSign className="mr-1 inline h-3.5 w-3.5" />
              OPTIMIZED: ${clipPlan.total_estimated_cost_usd.toFixed(2)} (
              {clipPlan.savings_percent}% SAVED)
            </div>
          </div>
        </div>

        {/* Panel Dialogue */}
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {clipPlan.panel_dialogue.map((turn, i) => (
            <div
              key={i}
              className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-white">{turn.speaker}</span>
                <span className="rounded bg-blue-500/15 px-1.5 py-0.5 font-mono text-[10px] text-blue-300">
                  {turn.stance}
                </span>
              </div>
              <p className="mt-1.5 leading-relaxed text-slate-300">{turn.point}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Clip Allocation & Editable Prompts */}
      <div className="space-y-3">
        {clipPlan.allocations.map((alloc) => (
          <div key={alloc.scene_number} className="moody-card rounded-2xl p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-[#2F5BFF]/20 px-2.5 py-1 font-mono text-xs font-semibold text-blue-300">
                  CLIP {alloc.scene_number} ({alloc.duration_sec}s)
                </span>
                <span className="text-sm font-semibold text-white">{alloc.label}</span>
                <span className="font-mono text-xs text-emerald-300">
                  ${alloc.estimated_cost_usd.toFixed(2)}
                </span>
              </div>

              <select
                value={alloc.assigned_engine}
                onChange={(e) =>
                  handleEngineChange(
                    alloc.scene_number,
                    e.target.value as ClipAllocation["assigned_engine"]
                  )
                }
                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
              >
                <option value="veo_standard">Google Veo 3.1 Standard ($0.40/s)</option>
                <option value="veo_fast">Google Veo 3.1 Fast ($0.15/s)</option>
                <option value="omni_adapter">Omni Video Adapter ($0.12/s)</option>
                <option value="programmatic_ui">
                  Programmatic UI + FFmpeg ($0.00/s)
                </option>
              </select>
            </div>

            <div className="mt-2 grid gap-3 lg:grid-cols-2">
              <div className="space-y-1 text-xs text-slate-300">
                <div>
                  <span className="font-mono text-[10px] text-amber-300">
                    VO CONSTRAINT:{" "}
                  </span>
                  {alloc.vo_constraint_note}
                </div>
                <div>
                  <span className="font-mono text-[10px] text-blue-300">
                    ROUTER RATIONALE:{" "}
                  </span>
                  {alloc.rationale}
                </div>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] text-slate-400">
                  PAKA PROMPT (EDITABLE BEFORE GENERATION)
                </label>
                <textarea
                  rows={2}
                  value={alloc.model_prompt}
                  onChange={(e) =>
                    handlePromptChange(alloc.scene_number, e.target.value)
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-[11px] text-slate-200 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Render / Stitch Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToStoryboard}
          className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-medium text-slate-300 hover:text-white"
        >
          ← Back to Storyboard
        </button>

        <button
          type="button"
          disabled={loading}
          onClick={onCreateVideo}
          className="inline-flex items-center gap-2 rounded-xl bg-[#2F5BFF] px-6 py-3 text-sm font-semibold text-white shadow-[0_0_26px_rgba(47,91,255,0.45)] hover:bg-blue-600 disabled:opacity-50"
        >
          <Sparkles className="h-4 w-4" />
          {loading
            ? "Generating Clips & Stitching via FFmpeg..."
            : videoResult
            ? "Re-Render & Stitch Clips"
            : "Generate Multi-Clip Video & Stitch"}
        </button>
      </div>

      {/* Final Video Player + Launch Kit Approval */}
      {videoResult && (
        <div className="moody-card rounded-2xl border-blue-500/40 p-6">
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Film className="h-4 w-4 text-emerald-400" />
                <span className="font-mono text-xs text-emerald-300">
                  FINAL VIDEO READY FOR APPROVAL
                </span>
              </div>
              <h3 className="mt-1 text-lg font-bold text-white">
                Stitched {videoResult.final_duration_sec}s Reel ({videoResult.resolution})
              </h3>
              <p className="text-xs text-slate-400">{videoResult.mode_summary}</p>
            </div>

            <span
              className={`rounded-full px-3 py-1 font-mono text-xs uppercase ${
                videoResult.approval_status === "approved"
                  ? "bg-emerald-500/20 text-emerald-300"
                  : videoResult.approval_status === "changes_requested"
                  ? "bg-amber-500/20 text-amber-300"
                  : "bg-blue-500/20 text-blue-300"
              }`}
            >
              {videoResult.approval_status.replace("_", " ")}
            </span>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Video Player */}
            <div className="flex flex-col items-center rounded-2xl border border-slate-800 bg-black/70 p-4 lg:col-span-5">
              {videoResult.final_video_url ? (
                <>
                  <video
                    key={videoResult.final_video_url}
                    src={videoResult.final_video_url}
                    controls
                    playsInline
                    className="max-h-[480px] w-auto rounded-xl border border-blue-500/30 shadow-[0_0_30px_rgba(47,91,255,0.25)]"
                  />
                  <a
                    href={videoResult.final_video_url}
                    download={`moody_reel_${videoResult.job_id}.mp4`}
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-blue-400/30 bg-blue-500/15 px-4 py-2.5 text-xs font-semibold text-blue-200 hover:bg-blue-500/25"
                  >
                    <Download className="h-4 w-4" />
                    Download Stitched Video
                  </a>
                </>
              ) : (
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-6 text-center text-xs text-slate-300">
                  Demo preview rendered. Run <code className="text-blue-300">./start.sh</code> locally for full FFmpeg MP4 + live Veo generation.
                </div>
              )}
            </div>

            {/* Launch Kit + Clip Strip + Final Approval */}
            <div className="flex flex-col justify-between space-y-4 lg:col-span-7">
              {/* Individual Stitched Clips */}
              <div>
                <div className="mb-2 font-mono text-[10px] text-slate-400">
                  INDIVIDUAL STITCHED CLIPS ({videoResult.clips.length})
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {videoResult.clips.map((c) => (
                    <a
                      key={c.scene_number}
                      href={c.clip_url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs hover:border-blue-400/50"
                    >
                      <span className="font-medium text-white">
                        Clip {c.scene_number} ({c.duration_sec}s)
                      </span>
                      <span className="font-mono text-[10px] text-blue-300">
                        {c.mode}
                      </span>
                    </a>
                  ))}
                </div>
              </div>

              {/* Copyable Caption & DM Trigger */}
              <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-emerald-300">
                    INSTAGRAM CAPTION + TRENDING KEYWORDS
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        "caption",
                        `${videoResult.caption_final}\n\n${videoResult.hashtags.join(" ")}`
                      )
                    }
                    className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-1 text-[10px] text-slate-200 hover:bg-slate-700"
                  >
                    {copiedKey === "caption" ? (
                      <Check className="h-3 w-3 text-emerald-400" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    Copy Caption
                  </button>
                </div>
                <p className="whitespace-pre-wrap text-slate-200">
                  {videoResult.caption_final}
                </p>
                <div className="font-mono text-[11px] text-blue-300">
                  {videoResult.hashtags.join(" ")}
                </div>

                <div className="border-t border-slate-800 pt-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] text-amber-300">
                      PINNED COMMENT &amp; AUTO-DM
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          "dm",
                          `Pinned: ${videoResult.pinned_comment}\nAuto-DM: ${videoResult.dm_auto_reply}`
                        )
                      }
                      className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-1 text-[10px] text-slate-200 hover:bg-slate-700"
                    >
                      {copiedKey === "dm" ? (
                        <Check className="h-3 w-3 text-emerald-400" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      Copy Funnel
                    </button>
                  </div>
                  <div className="mt-1 text-slate-200">
                    <strong>Pinned:</strong> {videoResult.pinned_comment}
                  </div>
                  <div className="mt-0.5 text-slate-400">
                    <strong>Auto-DM:</strong> {videoResult.dm_auto_reply}
                  </div>
                </div>
              </div>

              {/* Developer Final Sign-Off */}
              <div className="space-y-2.5 border-t border-slate-800 pt-3">
                <input
                  type="text"
                  value={approvalNote}
                  onChange={(e) => setApprovalNote(e.target.value)}
                  placeholder="Optional approval note or change request..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-500"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() =>
                      onApproveVideo("request_changes", approvalNote || undefined)
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs font-medium text-amber-200 hover:bg-amber-500/20"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Request Changes
                  </button>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => onApproveVideo("approve", approvalNote || undefined)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Approve Final Video &amp; Launch Kit
                  </button>
                </div>
                {videoResult.approval_note && (
                  <p className="font-mono text-[11px] text-emerald-300">
                    Status Note: {videoResult.approval_note}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
