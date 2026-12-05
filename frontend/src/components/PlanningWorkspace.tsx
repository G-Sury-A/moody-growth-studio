"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  MessageSquare,
  RefreshCw,
  Send,
  ThumbsDown,
} from "lucide-react";
import type { ContentPlan, PlanChatMessage } from "@/lib/api";

interface PlanningWorkspaceProps {
  plan: ContentPlan;
  messages: PlanChatMessage[];
  loading: boolean;
  onSendMessage: (text: string) => Promise<void>;
  onDecision: (
    decision: "approve" | "revise" | "disapprove",
    feedback?: string
  ) => Promise<void>;
}

const QUICK_PROMPTS = [
  "Make it a 15-second video with a tighter hook",
  "Make this a 30-second video highlighting screen-share invisibility",
  "Switch focus to Moody for iPhone with warm amber studio lighting",
  "Make it a 60-second walkthrough including Moody Cue & Remote",
  "Use ambient synth music instead of voiceover",
];

export default function PlanningWorkspace({
  plan,
  messages,
  loading,
  onSendMessage,
  onDecision,
}: PlanningWorkspaceProps) {
  const [input, setInput] = useState("");
  const [revisionNote, setRevisionNote] = useState("");

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const msg = input.trim();
    setInput("");
    await onSendMessage(msg);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Conversational Planning Agent */}
      <div className="moody-card flex flex-col rounded-2xl p-5 lg:col-span-7">
        <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-blue-400" />
            <h2 className="text-sm font-semibold text-white">
              Stage 2 — Conversational Planning Agent
            </h2>
          </div>
          <span className="rounded-full border border-blue-400/25 bg-blue-500/10 px-2.5 py-0.5 font-mono text-[10px] text-blue-300">
            DEFAULTED TO @mjarosz.img TASTE
          </span>
        </div>

        {/* Chat stream */}
        <div className="flex-1 space-y-3 overflow-y-auto pr-1" style={{ maxHeight: 420 }}>
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`rounded-xl p-3.5 text-xs leading-relaxed ${
                m.role === "agent"
                  ? "border border-slate-800 bg-slate-950/80 text-slate-200"
                  : "ml-8 border border-blue-500/30 bg-[#2F5BFF]/15 text-white"
              }`}
            >
              <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                {m.role === "agent" ? "Planning Agent" : "Developer (Michał)"}
              </div>
              <div className="whitespace-pre-wrap">{m.content}</div>
            </div>
          ))}
        </div>

        {/* Quick Duration / Pivot Chips */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={loading}
              onClick={() => onSendMessage(q)}
              className="rounded-lg border border-slate-700/80 bg-slate-900/70 px-2.5 py-1 text-[11px] text-slate-300 hover:border-blue-400/50 hover:text-white disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input box */}
        <form onSubmit={handleSend} className="mt-3 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tell the agent how to change duration (e.g. 10s, 30s, 1 min), product, hook, or audio..."
            className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F5BFF] px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-600 disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            Send
          </button>
        </form>
      </div>

      {/* Right: Live Content Plan Card + Approve / Revise / Disapprove */}
      <div className="moody-card flex flex-col justify-between rounded-2xl p-5 lg:col-span-5">
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="font-mono text-[10px] text-blue-300">LIVE CONTENT STRATEGY</div>
              <h3 className="text-base font-bold text-white">{plan.title}</h3>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase ${
                plan.status === "approved"
                  ? "bg-emerald-500/20 text-emerald-300"
                  : plan.status === "disapproved"
                  ? "bg-rose-500/20 text-rose-300"
                  : "bg-amber-500/20 text-amber-300"
              }`}
            >
              {plan.status}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5">
              <div className="font-mono text-[10px] text-slate-400">DURATION</div>
              <div className="mt-0.5 font-mono text-sm font-bold text-white">
                {plan.target_duration_seconds}s
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5">
              <div className="font-mono text-[10px] text-slate-400">FORMAT</div>
              <div className="mt-0.5 font-mono text-sm font-bold text-white">
                {plan.aspect_ratio}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5">
              <div className="font-mono text-[10px] text-slate-400">DM TRIGGER</div>
              <div className="mt-0.5 font-mono text-sm font-bold text-blue-300">
                &quot;{plan.cta_keyword}&quot;
              </div>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="font-mono text-[10px] text-slate-400">PRODUCT FOCUS</div>
              <div className="mt-0.5 font-medium text-white">{plan.product_focus}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="font-mono text-[10px] text-slate-400">HOOK PILLAR</div>
              <div className="mt-0.5 text-slate-200">{plan.hook_pillar}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="font-mono text-[10px] text-slate-400">VISUAL DIRECTION</div>
              <div className="mt-0.5 text-slate-200">{plan.visual_direction}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="font-mono text-[10px] text-slate-400">AUDIO &amp; CTA</div>
              <div className="mt-0.5 text-slate-200">{plan.audio_direction}</div>
              <div className="mt-1 font-mono text-[11px] text-blue-300">
                {plan.dm_funnel_copy}
              </div>
            </div>
          </div>
        </div>

        {/* Decision Controls */}
        <div className="mt-5 space-y-2.5 border-t border-slate-800 pt-4">
          <input
            type="text"
            value={revisionNote}
            onChange={(e) => setRevisionNote(e.target.value)}
            placeholder="Optional revision/rejection feedback..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-500"
          />

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => onDecision("disapprove", revisionNote || undefined)}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20 disabled:opacity-50"
            >
              <ThumbsDown className="h-3.5 w-3.5" />
              Disapprove
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => onDecision("revise", revisionNote || undefined)}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-xs font-medium text-amber-200 hover:bg-amber-500/20 disabled:opacity-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Revise
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => onDecision("approve")}
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#2F5BFF] px-3 py-2.5 text-xs font-semibold text-white shadow-[0_0_20px_rgba(47,91,255,0.4)] hover:bg-blue-600 disabled:opacity-50"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {loading ? "Working..." : "Approve"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
