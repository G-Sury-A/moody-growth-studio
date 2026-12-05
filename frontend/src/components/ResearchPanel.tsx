"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  RefreshCw,
  Search,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import type { ResearchBundle } from "@/lib/api";

interface ResearchPanelProps {
  research: ResearchBundle;
  loading: boolean;
  onRerunResearch: (customKeywords: string[]) => Promise<void>;
  onBuildStoryboard: () => Promise<void>;
}

export default function ResearchPanel({
  research,
  loading,
  onRerunResearch,
  onBuildStoryboard,
}: ResearchPanelProps) {
  const [kwInput, setKwInput] = useState("");
  const [activeTab, setActiveTab] = useState<"trends" | "agents" | "debate">("trends");

  const handleRerun = async (e: React.FormEvent) => {
    e.preventDefault();
    const kws = kwInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    await onRerunResearch(kws);
  };

  return (
    <div className="space-y-6">
      {/* Consensus Summary First (layout.md reading order) */}
      <section className="apple-surface rounded-2xl p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-[65ch] space-y-2">
            <div className="flex items-center gap-2 text-[12px] font-medium text-[var(--accent)]">
              <span>Panel Consensus</span>
              <span className="text-[var(--label-tertiary)]">·</span>
              <span className="text-[var(--label-secondary)]">
                {research.trends_source_mode === "live_pytrends"
                  ? "Live Google Trends"
                  : "Curated Trends Index"}
              </span>
            </div>
            <p className="text-[15px] font-medium leading-relaxed text-[var(--label-primary)]">
              {research.panel_consensus_angle.replaceAll("`", "")}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {research.caption_keywords.map((kw) => (
                <span
                  key={kw}
                  className="rounded-full bg-[var(--green-soft)] px-2.5 py-0.5 text-[12px] font-medium text-[var(--green-text)]"
                >
                  + {kw}
                </span>
              ))}
              {research.excluded_keywords.map((kw) => (
                <span
                  key={kw}
                  className="rounded-full bg-[var(--red-soft)] px-2.5 py-0.5 text-[12px] text-[var(--red-text)] line-through"
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onBuildStoryboard}
            className="apple-press inline-flex shrink-0 items-center gap-2 rounded-[10px] bg-[var(--accent)] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
          >
            {loading ? "Building Storyboard…" : "Create Storyboard"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Keyword Seed Bar + Segmented View Switcher */}
        <div className="mt-5 flex flex-col gap-3 border-t border-[var(--separator)] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            className="inline-flex rounded-[10px] bg-[var(--bg-fill)] p-1"
          >
            {[
              { id: "trends", label: "Google Trends" },
              { id: "debate", label: "Panel Discussion" },
              { id: "agents", label: "4 Specialist Agents" },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`apple-press rounded-[8px] px-3 py-1.5 text-[12px] font-medium transition-all ${
                    active
                      ? "bg-[var(--bg-grouped)] text-[var(--label-primary)] shadow-xs"
                      : "text-[var(--label-secondary)] hover:text-[var(--label-primary)]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleRerun} className="flex items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[var(--label-tertiary)]" />
              <input
                type="text"
                value={kwInput}
                onChange={(e) => setKwInput(e.target.value)}
                placeholder="Add seed keywords…"
                className="w-52 rounded-[10px] border border-[var(--separator)] bg-[var(--bg-grouped-secondary)] py-1.5 pl-8 pr-3 text-[12px] text-[var(--label-primary)] placeholder:text-[var(--label-tertiary)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="apple-press inline-flex items-center gap-1.5 rounded-[10px] bg-[var(--bg-fill)] px-3 py-1.5 text-[12px] font-medium text-[var(--label-primary)] hover:bg-[var(--bg-fill-hover)] disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </form>
        </div>
      </section>

      {/* Tab 1: Google Trends Ranked List */}
      {activeTab === "trends" && (
        <section className="apple-surface rounded-2xl p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-[15px] font-semibold text-[var(--label-primary)]">
              Keyword Momentum for Captions &amp; Hooks
            </h3>
            <span className="text-[12px] text-[var(--label-secondary)]">
              Seeds: {research.seed_keywords.join(", ")}
            </span>
          </div>

          <div className="divide-y divide-[var(--separator)]">
            {research.google_trends.map((t) => {
              const isDown = t.momentum === "declining";
              return (
                <div
                  key={t.keyword}
                  className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-2.5">
                    {isDown ? (
                      <TrendingDown className="h-4 w-4 shrink-0 text-[var(--red-text)]" />
                    ) : (
                      <TrendingUp className="h-4 w-4 shrink-0 text-[var(--green-text)]" />
                    )}
                    <span className="text-[14px] font-medium text-[var(--label-primary)]">
                      {t.keyword}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[var(--bg-fill)]">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${t.trend_score}%`,
                          backgroundColor: isDown ? "var(--red)" : "var(--accent)",
                        }}
                      />
                    </div>
                    <span className="tabular w-10 text-right text-[12px] font-medium text-[var(--label-secondary)]">
                      {t.trend_score}
                    </span>
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize"
                      style={{
                        backgroundColor: isDown
                          ? "var(--red-soft)"
                          : t.momentum === "breakout"
                          ? "var(--green-soft)"
                          : "var(--accent-soft)",
                        color: isDown
                          ? "var(--red-text)"
                          : t.momentum === "breakout"
                          ? "var(--green-text)"
                          : "var(--accent)",
                      }}
                    >
                      {t.momentum} · {t.recommended_placement}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Tab 2: Panel Discussion */}
      {activeTab === "debate" && (
        <section className="apple-surface divide-y divide-[var(--separator)] rounded-2xl p-6">
          {research.panel_discussion.map((turn, i) => (
            <div key={i} className="py-4 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-[14px] font-semibold text-[var(--label-primary)]">
                  {turn.speaker}{" "}
                  <span className="font-normal text-[var(--label-secondary)]">
                    · {turn.role}
                  </span>
                </div>
                <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent)]">
                  {turn.stance}
                </span>
              </div>
              <p className="mt-1.5 max-w-[65ch] text-[13px] leading-relaxed text-[var(--label-secondary)]">
                {turn.point}
              </p>
            </div>
          ))}
        </section>
      )}

      {/* Tab 3: 4 Specialist Agent Findings */}
      {activeTab === "agents" && (
        <div className="grid gap-5 md:grid-cols-2">
          {research.agent_findings.map((agent) => (
            <section key={agent.agent_name} className="apple-surface rounded-2xl p-5">
              <h3 className="text-[14px] font-semibold text-[var(--label-primary)]">
                {agent.agent_name}
              </h3>
              <p className="text-[12px] text-[var(--label-secondary)]">
                {agent.agent_role}
              </p>
              <p className="mt-3 text-[13px] leading-relaxed text-[var(--label-primary)]">
                {agent.summary}
              </p>

              <div className="mt-3 space-y-1.5 border-t border-[var(--separator)] pt-3 text-[12px]">
                {agent.recommended_hooks.map((h) => (
                  <div key={h} className="text-[var(--label-primary)]">
                    • {h}
                  </div>
                ))}
                {agent.avoid_patterns.map((a) => (
                  <div key={a} className="text-[var(--red-text)]">
                    Avoid: {a}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}