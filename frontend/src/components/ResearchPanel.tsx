"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  Bot,
  Flame,
  MessageCircle,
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
      {/* Header + Seed Keyword Rerun */}
      <div className="moody-card flex flex-col gap-4 rounded-2xl p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] text-blue-300">
              STAGE 3 — MULTI-AGENT RESEARCH &amp; GOOGLE TRENDS PANEL
            </span>
            <span className="rounded-full border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-slate-300">
              {research.trends_source_mode === "live_pytrends"
                ? "LIVE GOOGLE TRENDS"
                : "CURATED TRENDS ENGINE"}
            </span>
          </div>
          <h2 className="mt-1 text-lg font-bold text-white">
            4 Parallel Research Agents + Panel Consensus
          </h2>
          <p className="text-xs text-slate-400">
            Seeds: {research.seed_keywords.join(" • ")}
          </p>
        </div>

        <form onSubmit={handleRerun} className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              value={kwInput}
              onChange={(e) => setKwInput(e.target.value)}
              placeholder="Add custom keywords (comma-separated)"
              className="w-64 rounded-xl border border-slate-700 bg-slate-950 py-2 pl-8 pr-3 text-xs text-white placeholder:text-slate-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-blue-400/50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Re-run Panel
          </button>
        </form>
      </div>

      {/* 4 Parallel Agent Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {research.agent_findings.map((agent) => (
          <div key={agent.agent_name} className="moody-card rounded-2xl p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Bot className="h-4 w-4 text-blue-400" />
                <div>
                  <h3 className="text-sm font-semibold text-white">{agent.agent_name}</h3>
                  <p className="text-[11px] text-slate-400">{agent.agent_role}</p>
                </div>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-300">{agent.summary}</p>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {agent.focus_keywords.map((kw) => (
                <span
                  key={kw}
                  className="rounded-md border border-blue-400/20 bg-blue-500/10 px-2 py-0.5 font-mono text-[10px] text-blue-300"
                >
                  {kw}
                </span>
              ))}
            </div>

            <div className="mt-3 space-y-1 border-t border-slate-800/80 pt-3 text-[11px]">
              <div className="font-mono text-[10px] text-emerald-300">RECOMMENDED HOOKS</div>
              {agent.recommended_hooks.map((h) => (
                <div key={h} className="text-slate-200">
                  • {h}
                </div>
              ))}
              <div className="pt-1 font-mono text-[10px] text-rose-300">AVOID</div>
              {agent.avoid_patterns.map((a) => (
                <div key={a} className="text-slate-400">
                  ✕ {a}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Google Trends Table + Agent Panel Discussion */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Google Trends Matrix */}
        <div className="moody-card rounded-2xl p-5 lg:col-span-6">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Flame className="h-4 w-4 text-amber-400" />
              Google Trends Keyword Ranking
            </div>
            <span className="font-mono text-[10px] text-slate-400">
              MAXIMIZE IN DESCRIPTION
            </span>
          </div>

          <div className="space-y-2">
            {research.google_trends.map((t) => (
              <div
                key={t.keyword}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs"
              >
                <div className="flex items-center gap-2">
                  {t.momentum === "declining" ? (
                    <TrendingDown className="h-3.5 w-3.5 text-rose-400" />
                  ) : (
                    <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
                  )}
                  <span className="font-medium text-white">{t.keyword}</span>
                </div>
                <div className="flex items-center gap-2 font-mono text-[10px]">
                  <span className="text-slate-400">{t.trend_score}/100</span>
                  <span
                    className={`rounded-md px-2 py-0.5 uppercase ${
                      t.momentum === "breakout"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : t.momentum === "rising"
                        ? "bg-blue-500/20 text-blue-300"
                        : t.momentum === "declining"
                        ? "bg-rose-500/20 text-rose-300"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {t.momentum} → {t.recommended_placement}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Panel Debate Transcript */}
        <div className="moody-card flex flex-col justify-between rounded-2xl p-5 lg:col-span-6">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
              <MessageCircle className="h-4 w-4 text-blue-400" />
              Multi-Agent Panel Discussion
            </div>
            <div className="space-y-2.5">
              {research.panel_discussion.map((turn, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">{turn.speaker}</span>
                    <span className="rounded bg-blue-500/15 px-2 py-0.5 font-mono text-[10px] text-blue-300">
                      {turn.stance}
                    </span>
                  </div>
                  <p className="mt-1 leading-relaxed text-slate-300">{turn.point}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs">
            <div className="font-mono text-[10px] text-emerald-300">
              PANEL CONSENSUS ANGLE
            </div>
            <p className="mt-1 text-slate-100">{research.panel_consensus_angle}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {research.caption_keywords.map((kw) => (
                <span
                  key={kw}
                  className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] text-emerald-200"
                >
                  + {kw}
                </span>
              ))}
              {research.excluded_keywords.map((kw) => (
                <span
                  key={kw}
                  className="rounded bg-rose-500/20 px-2 py-0.5 font-mono text-[10px] text-rose-200 line-through"
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* CTA to Stage 4 Storyboard */}
      <div className="flex justify-end">
        <button
          type="button"
          disabled={loading}
          onClick={onBuildStoryboard}
          className="inline-flex items-center gap-2 rounded-xl bg-[#2F5BFF] px-5 py-3 text-sm font-semibold text-white shadow-[0_0_24px_rgba(47,91,255,0.45)] hover:bg-blue-600 disabled:opacity-50"
        >
          {loading ? "Architecting Storyboard..." : "Generate Multi-Clip Storyboard"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
