"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Clapperboard,
  Clock,
  RefreshCw,
  ThumbsDown,
} from "lucide-react";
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
      {/* Top Storyboard Summary */}
      <div className="moody-card flex flex-col gap-4 rounded-2xl p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Clapperboard className="h-4 w-4 text-blue-400" />
            <span className="font-mono text-[11px] text-blue-300">
              STAGE 4 — MULTI-CLIP STORYBOARD APPROVAL
            </span>
            <span className="rounded-full bg-slate-800 px-2.5 py-0.5 font-mono text-[10px] text-slate-300">
              REV #{storyboard.revision_count}
            </span>
          </div>
          <h2 className="mt-1 text-lg font-bold text-white">
            {storyboard.total_duration_seconds}s ({storyboard.aspect_ratio}) •{" "}
            {storyboard.scenes.length} Stitched Clips
          </h2>
          <p className="mt-0.5 text-xs text-slate-300">
            Hook Overlay:{" "}
            <span className="rounded bg-white px-2 py-0.5 font-mono text-[#060913]">
              {storyboard.hook_text}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <Clock className="h-4 w-4 text-blue-400" />
          <span className="text-white">
            Total: {storyboard.total_duration_seconds}s
          </span>
        </div>
      </div>

      {/* Scene-by-Scene Clip Breakdown */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {storyboard.scenes.map((scene) => (
          <div
            key={scene.scene_number}
            className="moody-card flex flex-col justify-between rounded-2xl p-5"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="rounded-lg bg-[#2F5BFF]/20 px-2.5 py-1 font-mono text-[11px] font-semibold text-blue-300">
                  CLIP {scene.scene_number} • {scene.start_sec}s–{scene.end_sec}s (
                  {scene.duration_sec}s)
                </span>
                <span className="text-[11px] font-medium text-slate-400">
                  {scene.label}
                </span>
              </div>

              <div>
                <div className="font-mono text-[10px] text-slate-400">SHOT FRAMING</div>
                <div className="text-xs font-medium text-white">{scene.shot_type}</div>
              </div>

              <div>
                <div className="font-mono text-[10px] text-slate-400">VISUAL ACTION</div>
                <p className="text-xs leading-relaxed text-slate-300">
                  {scene.visual_description}
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="font-mono text-[10px] text-slate-400">
                  PILL-BOX ON-SCREEN TEXT
                </div>
                <div className="mt-1 inline-block rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#060913]">
                  {scene.on_screen_text}
                </div>
                <div className="mt-2 font-mono text-[10px] text-slate-400">
                  VOICEOVER / SCRIPT
                </div>
                <p className="mt-0.5 text-xs italic text-slate-200">
                  &quot;{scene.voiceover_line}&quot;
                </p>
              </div>
            </div>

            <div className="mt-3 border-t border-slate-800/80 pt-2.5 text-[11px] text-slate-400">
              <div>
                <span className="font-mono text-[10px] text-blue-300">UI CUE: </span>
                {scene.ui_overlay_cue}
              </div>
              <div className="mt-1">
                <span className="font-mono text-[10px] text-amber-300">AUDIO: </span>
                {scene.audio_cue}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Trends-Optimized Caption & DM Funnel Preview */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="moody-card rounded-2xl p-5">
          <div className="font-mono text-[10px] text-emerald-300">
            GOOGLE TRENDS-OPTIMIZED CAPTION DRAFT
          </div>
          <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-slate-200">
            {storyboard.caption_draft}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {storyboard.hashtags.map((tag) => (
              <span
                key={tag}
                className="rounded bg-blue-500/15 px-2 py-0.5 font-mono text-[10px] text-blue-300"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="moody-card space-y-3 rounded-2xl p-5">
          <div>
            <div className="font-mono text-[10px] text-blue-300">PINNED COMMENT</div>
            <div className="mt-1 rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs text-white">
              {storyboard.pinned_comment}
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] text-amber-300">
              MANYCHAT / AUTO-DM REPLY
            </div>
            <div className="mt-1 rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs text-slate-200">
              {storyboard.dm_auto_reply}
            </div>
          </div>
        </div>
      </div>

      {/* Approval / Revision Controls */}
      <div className="moody-card space-y-3 rounded-2xl p-5">
        <label className="block font-mono text-xs text-slate-300">
          Request changes to any clip, hook, pacing, or caption (optional for approval):
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="e.g. 'Make Clip 2 show Zoom screen-share comparison' or 'Change hook to target real estate agents'"
            className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => onDecision("disapprove", feedback || undefined)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20 disabled:opacity-50"
            >
              <ThumbsDown className="h-3.5 w-3.5" />
              Disapprove
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => onDecision("revise", feedback || undefined)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs font-medium text-amber-200 hover:bg-amber-500/20 disabled:opacity-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Revise Storyboard
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => onDecision("approve")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F5BFF] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_0_24px_rgba(47,91,255,0.45)] hover:bg-blue-600 disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              {loading ? "Preparing VO Panel..." : "Approve & Open VO Studio"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
