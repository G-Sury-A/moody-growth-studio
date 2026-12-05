"use client";

import React, { useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import type { Storyboard } from "@/lib/api";

interface StoryboardWorkspaceProps {
  storyboard: Storyboard;
  loading: boolean;
  onDecision: (
    decision: "approve" | "revise" | "disapprove",
    feedback?: string
  ) => Promise<void>;
}

export default function StoryboardWorkspace({
  storyboard,
  loading,
  onDecision,
}: StoryboardWorkspaceProps) {
  const [feedback, setFeedback] = useState("");

  return (
    <div className="space-y-6">
      {/* Proportional Timeline Strip */}
      <section className="apple-surface rounded-2xl p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="apple-display text-[20px] font-semibold text-[var(--label-primary)]">
              {storyboard.total_duration_seconds}s Multi-Clip Beat Sheet (
              {storyboard.aspect_ratio})
            </h2>
            <p className="mt-0.5 text-[13px] text-[var(--label-secondary)]">
              {storyboard.scenes.length} sequential clips · Revision #
              {storyboard.revision_count}
            </p>
          </div>
          <span className="tabular rounded-full bg-[var(--bg-fill)] px-3 py-1 text-[12px] font-medium text-[var(--label-primary)]">
            {storyboard.total_duration_seconds}s Total
          </span>
        </div>

        {/* Visual Timeline Bar */}
        <div className="mt-5 flex gap-1.5">
          {storyboard.scenes.map((scene) => {
            const pct =
              (scene.duration_sec / Math.max(1, storyboard.total_duration_seconds)) *
              100;
            return (
              <div
                key={scene.scene_number}
                style={{ width: `${pct}%` }}
                className="rounded-lg bg-[var(--accent-soft)] px-2.5 py-2"
              >
                <div className="tabular truncate text-[11px] font-semibold text-[var(--accent)]">
                  Clip {scene.scene_number} · {scene.duration_sec}s
                </div>
                <div className="truncate text-[11px] text-[var(--label-secondary)]">
                  {scene.label}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Clean Scene Cards */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {storyboard.scenes.map((scene) => (
          <article
            key={scene.scene_number}
            className="apple-surface flex flex-col justify-between rounded-2xl p-5"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-[var(--label-primary)]">
                  Clip {scene.scene_number} · {scene.label}
                </span>
                <span className="tabular text-[12px] font-medium text-[var(--label-secondary)]">
                  {scene.start_sec}s–{scene.end_sec}s
                </span>
              </div>

              <div className="text-[12px] font-medium text-[var(--accent)]">
                {scene.shot_type}
              </div>

              <p className="text-[13px] leading-relaxed text-[var(--label-secondary)]">
                {scene.visual_description}
              </p>

              {/* Signature Pill Overlay Preview */}
              <div className="rounded-xl bg-[var(--bg-grouped-secondary)] p-3">
                <div className="inline-block rounded-md bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-[#1D1D1F] shadow-xs">
                  {scene.on_screen_text}
                </div>
                <p className="mt-2 text-[12px] italic text-[var(--label-secondary)]">
                  &ldquo;{scene.voiceover_line}&rdquo;
                </p>
              </div>
            </div>

            <div className="mt-4 border-t border-[var(--separator)] pt-3 text-[12px] text-[var(--label-secondary)]">
              <div>UI: {scene.ui_overlay_cue}</div>
              <div className="mt-0.5">Audio: {scene.audio_cue}</div>
            </div>
          </article>
        ))}
      </div>

      {/* Caption & DM Funnel Grouped Section */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="apple-surface rounded-2xl p-5">
          <h3 className="mb-2 text-[14px] font-semibold text-[var(--label-primary)]">
            Trends-Optimized Caption
          </h3>
          <p className="max-w-[65ch] whitespace-pre-wrap text-[13px] leading-relaxed text-[var(--label-secondary)]">
            {storyboard.caption_draft}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {storyboard.hashtags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[var(--bg-fill)] px-2.5 py-0.5 text-[12px] text-[var(--label-secondary)]"
              >
                {tag}
              </span>
            ))}
          </div>
        </section>

        <section className="apple-surface divide-y divide-[var(--separator)] rounded-2xl p-5">
          <div className="pb-3">
            <div className="text-[12px] font-medium text-[var(--label-secondary)]">
              Pinned Comment
            </div>
            <div className="mt-1 text-[13px] font-medium text-[var(--label-primary)]">
              {storyboard.pinned_comment}
            </div>
          </div>
          <div className="pt-3">
            <div className="text-[12px] font-medium text-[var(--label-secondary)]">
              ManyChat DM Auto-Reply
            </div>
            <div className="mt-1 text-[13px] text-[var(--label-primary)]">
              {storyboard.dm_auto_reply}
            </div>
          </div>
        </section>
      </div>

      {/* Approval Bar (Single Prominent Primary Action) */}
      <section className="apple-surface flex flex-col gap-3 rounded-2xl p-5 sm:flex-row sm:items-center">
        <input
          type="text"
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="Optional feedback to revise a clip, hook, or caption…"
          className="flex-1 rounded-[10px] border border-[var(--separator)] bg-[var(--bg-grouped-secondary)] px-3.5 py-2 text-[13px] text-[var(--label-primary)] placeholder:text-[var(--label-tertiary)] focus:border-[var(--accent)] focus:outline-none"
        />
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => onDecision("disapprove", feedback || undefined)}
            className="apple-press rounded-[10px] bg-[var(--bg-fill)] px-3.5 py-2 text-[13px] font-medium text-[var(--red-text)] hover:bg-[var(--bg-fill-hover)] disabled:opacity-50"
          >
            Disapprove
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => onDecision("revise", feedback || undefined)}
            className="apple-press inline-flex items-center gap-1.5 rounded-[10px] bg-[var(--bg-fill)] px-3.5 py-2 text-[13px] font-medium text-[var(--label-primary)] hover:bg-[var(--bg-fill-hover)] disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Revise
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => onDecision("approve")}
            className="apple-press inline-flex items-center gap-1.5 rounded-[10px] bg-[var(--accent)] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
          >
            <Check className="h-3.5 w-3.5" />
            {loading ? "Preparing Studio…" : "Approve & Open Studio"}
          </button>
        </div>
      </section>
    </div>
  );
}
