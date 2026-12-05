"use client";

import React, { useState } from "react";
import { ArrowUp, Check, RotateCcw } from "lucide-react";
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

const QUICK_SUGGESTIONS = [
  "Make it 15 seconds with a tighter hook",
  "Make this a 30-second video about screen-share invisibility",
  "Switch to Moody for iPhone with warm amber lighting",
  "Use ambient synth music instead of voiceover",
];

function FormattedMessage({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return (
    <span className="whitespace-pre-wrap">
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={i} className="font-semibold">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith("`") && part.endsWith("`")) {
          return (
            <code
              key={i}
              className="rounded bg-black/10 px-1 py-0.5 font-mono text-[12px] dark:bg-white/10"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        return <React.Fragment key={i}>{part}</React.Fragment>;
      })}
    </span>
  );
}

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
      {/* Left: Apple Messages-style Strategist Thread */}
      <section className="apple-surface flex flex-col rounded-2xl lg:col-span-7">
        <div className="border-b border-[var(--separator)] px-5 py-4">
          <h2 className="text-[15px] font-semibold text-[var(--label-primary)]">
            Planning Agent
          </h2>
          <p className="text-[12px] text-[var(--label-secondary)]">
            Pre-seeded from @mjarosz.img taste. Tell me any change to duration, product, or tone.
          </p>
        </div>

        <div
          className="flex-1 space-y-3 overflow-y-auto px-5 py-4"
          style={{ maxHeight: 430 }}
        >
          {messages.map((m, idx) => {
            const isUser = m.role === "user";
            return (
              <div
                key={idx}
                className={`flex ${isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-[13px] leading-relaxed ${
                    isUser
                      ? "rounded-br-sm bg-[var(--accent)] text-white"
                      : "rounded-bl-sm bg-[var(--bg-grouped-secondary)] text-[var(--label-primary)]"
                  }`}
                >
                  <FormattedMessage text={m.content} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Quiet Suggestion Chips */}
        <div className="flex flex-wrap gap-1.5 border-t border-[var(--separator)] px-5 pt-3">
          {QUICK_SUGGESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={loading}
              onClick={() => onSendMessage(q)}
              className="apple-press rounded-full bg-[var(--bg-fill)] px-3 py-1 text-[12px] text-[var(--label-secondary)] hover:bg-[var(--bg-fill-hover)] hover:text-[var(--label-primary)] disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Message Composer */}
        <form onSubmit={handleSend} className="flex items-center gap-2 p-4">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask to change duration (10s, 30s, 1 min), product, hook, or audio…"
            className="flex-1 rounded-full border border-[var(--separator)] bg-[var(--bg-grouped-secondary)] px-4 py-2.5 text-[13px] text-[var(--label-primary)] placeholder:text-[var(--label-tertiary)] focus:border-[var(--accent)] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send message"
            className="apple-press flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] disabled:opacity-40"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </form>
      </section>

      {/* Right: Clean macOS Strategy Inspector */}
      <aside className="apple-surface flex flex-col justify-between rounded-2xl p-5 lg:col-span-5">
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[12px] font-medium text-[var(--label-secondary)]">
                Strategy Summary
              </div>
              <h3 className="apple-display mt-0.5 text-[18px] font-semibold text-[var(--label-primary)]">
                {plan.title}
              </h3>
            </div>
            <span
              className="rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize"
              style={{
                backgroundColor:
                  plan.status === "approved"
                    ? "var(--green-soft)"
                    : plan.status === "disapproved"
                    ? "var(--red-soft)"
                    : "var(--orange-soft)",
                color:
                  plan.status === "approved"
                    ? "var(--green-text)"
                    : plan.status === "disapproved"
                    ? "var(--red-text)"
                    : "var(--orange-text)",
              }}
            >
              {plan.status}
            </span>
          </div>

          <dl className="divide-y divide-[var(--separator)] rounded-xl bg-[var(--bg-grouped-secondary)] px-4">
            <div className="flex items-center justify-between py-2.5 text-[13px]">
              <dt className="text-[var(--label-secondary)]">Duration</dt>
              <dd className="tabular font-semibold text-[var(--label-primary)]">
                {plan.target_duration_seconds}s ({plan.aspect_ratio})
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5 text-[13px]">
              <dt className="text-[var(--label-secondary)]">DM Trigger</dt>
              <dd className="font-semibold text-[var(--accent)]">
                Comment &ldquo;{plan.cta_keyword}&rdquo;
              </dd>
            </div>
            <div className="py-2.5 text-[13px]">
              <dt className="text-[12px] text-[var(--label-secondary)]">Product</dt>
              <dd className="mt-0.5 font-medium text-[var(--label-primary)]">
                {plan.product_focus}
              </dd>
            </div>
            <div className="py-2.5 text-[13px]">
              <dt className="text-[12px] text-[var(--label-secondary)]">Hook Angle</dt>
              <dd className="mt-0.5 text-[var(--label-primary)]">
                {plan.hook_pillar}
              </dd>
            </div>
            <div className="py-2.5 text-[13px]">
              <dt className="text-[12px] text-[var(--label-secondary)]">Visual Direction</dt>
              <dd className="mt-0.5 text-[var(--label-primary)]">
                {plan.visual_direction}
              </dd>
            </div>
            <div className="py-2.5 text-[13px]">
              <dt className="text-[12px] text-[var(--label-secondary)]">Audio</dt>
              <dd className="mt-0.5 text-[var(--label-primary)]">
                {plan.audio_direction}
              </dd>
            </div>
          </dl>
        </div>

        {/* Equal-sized buttons; style distinguishes primary action (buttons.md) */}
        <div className="mt-5 space-y-3 border-t border-[var(--separator)] pt-4">
          <input
            type="text"
            value={revisionNote}
            onChange={(e) => setRevisionNote(e.target.value)}
            placeholder="Optional revision note…"
            className="w-full rounded-[10px] border border-[var(--separator)] bg-[var(--bg-grouped-secondary)] px-3 py-2 text-[13px] text-[var(--label-primary)] placeholder:text-[var(--label-tertiary)] focus:border-[var(--accent)] focus:outline-none"
          />

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => onDecision("disapprove", revisionNote || undefined)}
              className="apple-press inline-flex items-center justify-center gap-1 rounded-[10px] bg-[var(--bg-fill)] px-3 py-2 text-[13px] font-medium text-[var(--red-text)] hover:bg-[var(--bg-fill-hover)] disabled:opacity-50"
            >
              Reset
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => onDecision("revise", revisionNote || undefined)}
              className="apple-press inline-flex items-center justify-center gap-1 rounded-[10px] bg-[var(--bg-fill)] px-3 py-2 text-[13px] font-medium text-[var(--label-primary)] hover:bg-[var(--bg-fill-hover)] disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Revise
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => onDecision("approve")}
              className="apple-press inline-flex items-center justify-center gap-1 rounded-[10px] bg-[var(--accent)] px-3 py-2 text-[13px] font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              <Check className="h-3.5 w-3.5" />
              Approve
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}