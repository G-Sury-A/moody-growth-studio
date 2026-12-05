"use client";

import React, { useState } from "react";
import {
  Check,
  ChevronDown,
  Copy,
  Download,
  Film,
  RotateCcw,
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
  onRequestStoryboardRevision?: (note: string) => Promise<void>;
  onBackToStoryboard: () => void;
}

export default function VideoApprovalStudio({
  clipPlan,
  videoResult,
  loading,
  onUpdateClipPlan,
  onCreateVideo,
  onApproveVideo,
  onRequestStoryboardRevision,
  onBackToStoryboard,
}: VideoApprovalStudioProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [approvalNote, setApprovalNote] = useState("");
  const [lastRequestedNote, setLastRequestedNote] = useState("");
  const [showPanelNotes, setShowPanelNotes] = useState(false);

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
      veo_fast: "Google Veo 3.1 Fast",
      omni_adapter: "Omni Video Adapter",
      programmatic_ui: "Programmatic UI + FFmpeg",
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
      {/* Cost Optimization Summary + Single Primary Render Button */}
      <section className="apple-surface rounded-2xl p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="apple-display text-[20px] font-semibold text-[var(--label-primary)]">
              VO / Veo &amp; Omni Clip Routing
            </h2>
            <p className="tabular mt-1 text-[13px] text-[var(--label-secondary)]">
              Estimated spend:{" "}
              <strong className="text-[var(--label-primary)]">
                ${clipPlan.total_estimated_cost_usd.toFixed(2)}
              </strong>{" "}
              <span className="line-through opacity-70">
                ${clipPlan.naive_cost_usd.toFixed(2)}
              </span>{" "}
              ·{" "}
              <span className="font-medium text-[var(--green-text)]">
                {clipPlan.savings_percent}% saved
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToStoryboard}
              className="apple-press rounded-[10px] bg-[var(--bg-fill)] px-3.5 py-2 text-[13px] font-medium text-[var(--label-primary)] hover:bg-[var(--bg-fill-hover)]"
            >
              Back to Storyboard
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={onCreateVideo}
              className="apple-press inline-flex items-center gap-2 rounded-[10px] bg-[var(--accent)] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {loading
                ? "Rendering & Stitching…"
                : videoResult
                ? "Re-Render Video"
                : "Generate & Stitch Video"}
            </button>
          </div>
        </div>

        {/* Progressive Disclosure: VO Panel Reasoning */}
        <button
          type="button"
          onClick={() => setShowPanelNotes((v) => !v)}
          className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--accent)]"
        >
          <span>
            {showPanelNotes ? "Hide" : "Show"} VO Constraint &amp; Prompting Panel Notes
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${
              showPanelNotes ? "rotate-180" : ""
            }`}
          />
        </button>

        {showPanelNotes && (
          <div className="mt-3 grid gap-3 border-t border-[var(--separator)] pt-4 md:grid-cols-3">
            {clipPlan.panel_dialogue.map((turn, i) => (
              <div
                key={i}
                className="rounded-xl bg-[var(--bg-grouped-secondary)] p-3.5 text-[12px]"
              >
                <div className="font-semibold text-[var(--label-primary)]">
                  {turn.speaker}
                </div>
                <p className="mt-1 leading-relaxed text-[var(--label-secondary)]">
                  {turn.point}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Per-Clip Routing & Editable Model Prompts */}
      <section className="apple-surface divide-y divide-[var(--separator)] rounded-2xl">
        {clipPlan.allocations.map((alloc) => (
          <div key={alloc.scene_number} className="space-y-3 p-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5">
                <span className="tabular rounded-md bg-[var(--bg-fill)] px-2 py-0.5 text-[12px] font-semibold text-[var(--label-primary)]">
                  Clip {alloc.scene_number} · {alloc.duration_sec}s
                </span>
                <span className="text-[14px] font-semibold text-[var(--label-primary)]">
                  {alloc.label}
                </span>
                <span className="tabular text-[12px] font-medium text-[var(--green-text)]">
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
                className="rounded-[10px] border border-[var(--separator)] bg-[var(--bg-grouped-secondary)] px-3 py-1.5 text-[12px] font-medium text-[var(--label-primary)] focus:border-[var(--accent)] focus:outline-none"
              >
                <option value="veo_standard">Veo 3.1 Standard ($0.40/s)</option>
                <option value="veo_fast">Veo 3.1 Fast ($0.15/s)</option>
                <option value="omni_adapter">Omni Adapter ($0.12/s)</option>
                <option value="programmatic_ui">Programmatic UI + FFmpeg ($0)</option>
              </select>
            </div>

            <div className="text-[12px] text-[var(--label-secondary)]">
              {alloc.vo_constraint_note}
            </div>

            <textarea
              rows={3}
              value={alloc.model_prompt}
              onChange={(e) => handlePromptChange(alloc.scene_number, e.target.value)}
              aria-label={`Prompt for clip ${alloc.scene_number}`}
              className="w-full rounded-xl border border-[var(--separator)] bg-[var(--bg-grouped-secondary)] px-3 py-2 font-mono text-[12px] leading-relaxed text-[var(--label-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
        ))}
      </section>

      {/* Final Stitched Video Preview & Developer Approval */}
      {videoResult && (
        <section className="apple-surface rounded-2xl p-6">
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2 text-[12px] font-medium text-[var(--green-text)]">
                <Film className="h-3.5 w-3.5" />
                <span>Ready for Final Sign-Off</span>
              </div>
              <h3 className="apple-display mt-0.5 text-[20px] font-semibold text-[var(--label-primary)]">
                Stitched {videoResult.final_duration_sec}s Reel ({videoResult.resolution})
              </h3>
              <p className="text-[12px] text-[var(--label-secondary)]">
                {videoResult.mode_summary}
              </p>
            </div>

            <span
              className="w-fit rounded-full px-3 py-1 text-[12px] font-medium capitalize"
              style={{
                backgroundColor:
                  videoResult.approval_status === "approved"
                    ? "var(--green-soft)"
                    : videoResult.approval_status === "changes_requested"
                    ? "var(--orange-soft)"
                    : "var(--accent-soft)",
                color:
                  videoResult.approval_status === "approved"
                    ? "var(--green-text)"
                    : videoResult.approval_status === "changes_requested"
                    ? "var(--orange-text)"
                    : "var(--accent)",
              }}
            >
              {videoResult.approval_status.replace("_", " ")}
            </span>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Cinema Frame (Dark media stage per Apple media guidelines) */}
            <div className="flex flex-col items-center rounded-2xl bg-[#0B0B0D] p-5 lg:col-span-5">
              {videoResult.final_video_url ? (
                <>
                  <video
                    key={videoResult.final_video_url}
                    src={videoResult.final_video_url}
                    controls
                    playsInline
                    className="max-h-[460px] w-auto rounded-xl border border-white/10"
                  />
                  <a
                    href={videoResult.final_video_url}
                    download={`moody_reel_${videoResult.job_id}.mp4`}
                    className="apple-press mt-4 inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-white/12 px-4 py-2.5 text-[13px] font-medium text-white hover:bg-white/20"
                  >
                    <Download className="h-4 w-4" />
                    Download Stitched Video
                  </a>
                </>
              ) : (
                <div className="rounded-xl p-6 text-center text-[13px] text-slate-300">
                  Run <code>./start.sh</code> locally for full FFmpeg MP4 + live Veo rendering.
                </div>
              )}
            </div>

            {/* Launch Kit & Approval Controls */}
            <div className="flex flex-col justify-between space-y-5 lg:col-span-7">
              <div>
                <div className="mb-2 text-[12px] font-medium text-[var(--label-secondary)]">
                  Generated Clips ({videoResult.clips.length})
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  {videoResult.clips.map((c) => (
                    <a
                      key={c.scene_number}
                      href={c.clip_url}
                      target="_blank"
                      rel="noreferrer"
                      className="apple-press flex items-center justify-between gap-2 rounded-xl bg-[var(--bg-grouped-secondary)] px-3 py-2 text-[12px] hover:bg-[var(--bg-fill-hover)]"
                    >
                      <span className="tabular whitespace-nowrap font-medium text-[var(--label-primary)]">
                        Clip {c.scene_number} ({c.duration_sec}s)
                      </span>
                      <span className="truncate text-[11px] text-[var(--label-secondary)]">
                        {c.mode === "programmatic_ui"
                          ? "UI"
                          : c.mode === "demo_synth"
                          ? "Demo"
                          : c.mode}
                      </span>
                    </a>
                  ))}
                </div>
              </div>

              <div className="space-y-3 rounded-xl bg-[var(--bg-grouped-secondary)] p-4 text-[13px]">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold text-[var(--label-primary)]">
                    Caption &amp; Hashtags
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        "caption",
                        `${videoResult.caption_final}\n\n${videoResult.hashtags.join(" ")}`
                      )
                    }
                    className="apple-press inline-flex items-center gap-1 rounded-md bg-[var(--bg-grouped)] px-2.5 py-1 text-[11px] font-medium text-[var(--label-primary)] shadow-2xs"
                  >
                    {copiedKey === "caption" ? (
                      <Check className="h-3 w-3 text-[var(--green-text)]" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    Copy
                  </button>
                </div>
                <p className="whitespace-pre-wrap text-[var(--label-secondary)]">
                  {videoResult.caption_final}
                </p>
                <div className="text-[12px] text-[var(--accent)]">
                  {videoResult.hashtags.join(" ")}
                </div>

                <div className="border-t border-[var(--separator)] pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-semibold text-[var(--label-primary)]">
                      Pinned Comment &amp; DM Reply
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          "dm",
                          `Pinned: ${videoResult.pinned_comment}\nAuto-DM: ${videoResult.dm_auto_reply}`
                        )
                      }
                      className="apple-press inline-flex items-center gap-1 rounded-md bg-[var(--bg-grouped)] px-2.5 py-1 text-[11px] font-medium text-[var(--label-primary)] shadow-2xs"
                    >
                      {copiedKey === "dm" ? (
                        <Check className="h-3 w-3 text-[var(--green-text)]" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      Copy
                    </button>
                  </div>
                  <div className="mt-1 text-[12px] text-[var(--label-primary)]">
                    {videoResult.pinned_comment}
                  </div>
                  <div className="mt-0.5 text-[12px] text-[var(--label-secondary)]">
                    {videoResult.dm_auto_reply}
                  </div>
                </div>
              </div>

              <div className="space-y-3 border-t border-[var(--separator)] pt-4">
                <input
                  type="text"
                  value={approvalNote}
                  onChange={(e) => setApprovalNote(e.target.value)}
                  placeholder="Optional approval note or change request…"
                  className="w-full rounded-[10px] border border-[var(--separator)] bg-[var(--bg-grouped-secondary)] px-3.5 py-2 text-[13px] text-[var(--label-primary)] placeholder:text-[var(--label-tertiary)] focus:border-[var(--accent)] focus:outline-none"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={async () => {
                      const note = approvalNote.trim();
                      setLastRequestedNote(note);
                      setApprovalNote("");
                      await onApproveVideo("request_changes", note || undefined);
                    }}
                    className="apple-press inline-flex items-center gap-1.5 rounded-[10px] bg-[var(--bg-fill)] px-4 py-2 text-[13px] font-medium text-[var(--label-primary)] hover:bg-[var(--bg-fill-hover)] disabled:opacity-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Request Changes
                  </button>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={async () => {
                      const note = approvalNote.trim() || undefined;
                      setLastRequestedNote("");
                      setApprovalNote("");
                      await onApproveVideo("approve", note);
                    }}
                    className="apple-press inline-flex flex-1 items-center justify-center gap-2 rounded-[10px] bg-[var(--accent)] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
                  >
                    <Check className="h-4 w-4" />
                    Approve Launch Kit
                  </button>
                </div>
                {videoResult.approval_note && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <p
                      className={`text-[12px] font-medium ${
                        videoResult.approval_status === "changes_requested"
                          ? "text-[var(--orange-text)]"
                          : "text-[var(--green-text)]"
                      }`}
                    >
                      {videoResult.approval_note}
                    </p>
                    {videoResult.approval_status === "changes_requested" &&
                      onRequestStoryboardRevision && (
                        <button
                          type="button"
                          disabled={loading}
                          onClick={() =>
                            onRequestStoryboardRevision(
                              lastRequestedNote ||
                                videoResult.approval_note ||
                                "Tighten visual pacing and hook clarity"
                            )
                          }
                          className="apple-press rounded-lg bg-[var(--bg-fill)] px-3 py-1 text-[12px] font-medium text-[var(--accent)] hover:bg-[var(--bg-fill-hover)] disabled:opacity-50"
                        >
                          Revise Storyboard with Note →
                        </button>
                      )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
