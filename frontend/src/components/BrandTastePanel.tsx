"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Edit3,
  Palette,
  RotateCcw,
  Save,
  TrendingUp,
  XCircle,
} from "lucide-react";
import type { BrandProfile } from "@/lib/api";

interface BrandTastePanelProps {
  brand: BrandProfile;
  onUpdateBrand: (payload: {
    brand_promise?: string;
    what_works?: string[];
    what_fails?: string[];
  }) => Promise<void>;
  onResetBrand: () => Promise<void>;
  onStartPlanning: (durationSec?: number, productFocus?: string) => Promise<void>;
  loading: boolean;
}

export default function BrandTastePanel({
  brand,
  onUpdateBrand,
  onResetBrand,
  onStartPlanning,
  loading,
}: BrandTastePanelProps) {
  const [editing, setEditing] = useState(false);
  const [promiseDraft, setPromiseDraft] = useState(brand.brand_promise);
  const [worksDraft, setWorksDraft] = useState(brand.taste.what_works.join("\n"));
  const [failsDraft, setFailsDraft] = useState(brand.taste.what_fails.join("\n"));
  const [selectedDuration, setSelectedDuration] = useState(10);
  const [selectedProduct, setSelectedProduct] = useState(brand.products[0]?.id || "moody_mac");

  const handleSave = async () => {
    await onUpdateBrand({
      brand_promise: promiseDraft.trim(),
      what_works: worksDraft
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      what_fails: failsDraft
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setEditing(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Hero Card */}
      <div className="moody-card rounded-2xl p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/25 bg-blue-500/10 px-3 py-1 font-mono text-xs text-blue-300">
              PRE-RESEARCHED APP &amp; CREATOR TASTE INTELLIGENCE
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white">
              {brand.app_name} — {brand.taste.creator_name} ({brand.taste.creator_handle})
            </h2>
            <p className="text-sm leading-relaxed text-slate-300">
              {brand.brand_promise}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/80 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-blue-400/50"
            >
              <Edit3 className="h-3.5 w-3.5" />
              {editing ? "Cancel Edit" : "Edit Taste Rules"}
            </button>
            <button
              type="button"
              onClick={onResetBrand}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/80 px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Default
            </button>
          </div>
        </div>

        {/* Key Account Benchmarks */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
            <div className="font-mono text-[11px] text-slate-400">FOLLOWERS</div>
            <div className="mt-1 text-xl font-bold text-white">
              {brand.taste.followers.toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
            <div className="font-mono text-[11px] text-slate-400">REELS AUDITED</div>
            <div className="mt-1 text-xl font-bold text-white">
              {brand.taste.total_reels}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
            <div className="font-mono text-[11px] text-slate-400">MEDIAN VIEWS</div>
            <div className="mt-1 text-xl font-bold text-amber-300">
              {brand.taste.median_views.toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
            <div className="font-mono text-[11px] text-slate-400">TOP BREAKOUTS</div>
            <div className="mt-1 text-xl font-bold text-emerald-400">
              100K – 1.2M
            </div>
          </div>
        </div>
      </div>

      {/* Inline Editor if toggled */}
      {editing && (
        <div className="moody-card space-y-4 rounded-2xl border-blue-500/40 p-6">
          <h3 className="text-sm font-semibold text-white">
            Customize Brand Promise &amp; Taste Rules
          </h3>
          <div>
            <label className="mb-1 block font-mono text-xs text-slate-400">
              Brand Promise
            </label>
            <textarea
              rows={2}
              value={promiseDraft}
              onChange={(e) => setPromiseDraft(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-xs text-emerald-300">
                What Works (one per line)
              </label>
              <textarea
                rows={6}
                value={worksDraft}
                onChange={(e) => setWorksDraft(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-xs text-rose-300">
                What Fails (one per line)
              </label>
              <textarea
                rows={6}
                value={failsDraft}
                onChange={(e) => setFailsDraft(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2F5BFF] px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"
          >
            <Save className="h-4 w-4" />
            Save Updated Taste Profile
          </button>
        </div>
      )}

      {/* Color Palette + Products + Audience */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Color Palette & Visual DNA */}
        <div className="moody-card rounded-2xl p-5">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
            <Palette className="h-4 w-4 text-blue-400" />
            Color Palette &amp; Visual DNA
          </div>
          <div className="space-y-2.5">
            {brand.color_palette.map((c) => (
              <div
                key={c.hex}
                className="flex items-center gap-3 rounded-xl border border-slate-800/90 bg-slate-950/60 p-2.5"
              >
                <span
                  className="h-8 w-8 shrink-0 rounded-lg border border-white/15"
                  style={{ backgroundColor: c.hex }}
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs font-medium text-white">
                    <span>{c.name}</span>
                    <span className="font-mono text-[10px] text-slate-400">{c.hex}</span>
                  </div>
                  <div className="truncate text-[11px] text-slate-400">{c.usage}</div>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs text-slate-300">
            <span className="font-mono text-[10px] text-blue-300">TYPOGRAPHY: </span>
            {brand.typography_style}
          </p>
        </div>

        {/* Core Product Lineup */}
        <div className="moody-card rounded-2xl p-5">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
            <TrendingUp className="h-4 w-4 text-blue-400" />
            Core Products &amp; Funnel
          </div>
          <div className="space-y-3">
            {brand.products.map((p) => (
              <div
                key={p.id}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="text-xs font-semibold text-white">{p.name}</div>
                  <span className="shrink-0 rounded-md bg-blue-500/15 px-2 py-0.5 font-mono text-[10px] text-blue-300">
                    DM: &quot;{p.cta_keyword}&quot;
                  </span>
                </div>
                <div className="mt-1 text-[11px] text-slate-400">
                  {p.platform} • {p.pricing}
                </div>
                <p className="mt-1.5 text-xs text-slate-300">{p.tagline}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Target Audience & Objections */}
        <div className="moody-card rounded-2xl p-5">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
            <BarChart3 className="h-4 w-4 text-blue-400" />
            Target Audience &amp; Objections
          </div>
          <ul className="space-y-2 text-xs text-slate-300">
            {brand.target_audience.map((aud) => (
              <li
                key={aud}
                className="rounded-lg border border-slate-800/80 bg-slate-950/50 px-3 py-2"
              >
                {aud}
              </li>
            ))}
          </ul>
          <div className="mt-4 font-mono text-[11px] text-amber-300">
            KEY OBJECTIONS TO PREEMPT
          </div>
          <ul className="mt-2 space-y-1.5 text-[11px] text-slate-400">
            {brand.objections_to_preempt.slice(0, 4).map((obj) => (
              <li key={obj}>• {obj}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* What Works vs What Fails */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="moody-card rounded-2xl border-emerald-500/20 p-5">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            What Worked on @mjarosz.img (100K – 1.2M Views)
          </div>
          <ul className="space-y-2 text-xs text-slate-200">
            {brand.taste.what_works.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="text-emerald-400">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="moody-card rounded-2xl border-rose-500/20 p-5">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-rose-300">
            <XCircle className="h-4 w-4" />
            What Failed (1.4K Talking-Head &amp; 8-Like Carousels)
          </div>
          <ul className="space-y-2 text-xs text-slate-300">
            {brand.taste.what_fails.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="text-rose-400">✕</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Reel Benchmarks Table */}
      <div className="moody-card rounded-2xl p-5">
        <h3 className="mb-3 text-sm font-semibold text-white">
          Researched @mjarosz.img Post Benchmarks Driving the Default Plan
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 font-mono text-[11px] text-slate-400">
                <th className="py-2 pr-4">POST / FORMAT</th>
                <th className="py-2 pr-4">VIEWS</th>
                <th className="py-2 pr-4">COMMENTS</th>
                <th className="py-2 pr-4">SHARES</th>
                <th className="py-2 pr-4">CTA</th>
                <th className="py-2">TAKEAWAY</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {brand.benchmarks.map((b) => (
                <tr key={b.id} className="text-slate-300">
                  <td className="py-2.5 pr-4">
                    <div className="font-medium text-white">{b.title}</div>
                    <div className="text-[11px] text-slate-400">{b.format}</div>
                  </td>
                  <td className="py-2.5 pr-4 font-mono">
                    <span
                      className={
                        b.verdict === "winner"
                          ? "text-emerald-400"
                          : b.verdict === "mid"
                          ? "text-amber-300"
                          : "text-rose-400"
                      }
                    >
                      {b.views > 0 ? b.views.toLocaleString() : "Carousel"}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4 font-mono">{b.comments.toLocaleString()}</td>
                  <td className="py-2.5 pr-4 font-mono">{b.shares.toLocaleString()}</td>
                  <td className="py-2.5 pr-4">{b.cta_type}</td>
                  <td className="py-2.5 text-slate-400">{b.takeaway}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Launch Stage 2 CTA */}
      <div className="moody-card flex flex-col gap-4 rounded-2xl border-[#2F5BFF]/40 bg-gradient-to-r from-[#0B1226] to-[#132049] p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-semibold text-white">
            Ready to build a plan from this taste profile?
          </h3>
          <p className="mt-1 text-xs text-slate-300">
            Pick your starting product and default video duration (you can revise anything in Stage 2 chat).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedProduct}
            onChange={(e) => setSelectedProduct(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          >
            {brand.products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name.split("–")[0].trim()}
              </option>
            ))}
          </select>

          <select
            value={selectedDuration}
            onChange={(e) => setSelectedDuration(Number(e.target.value))}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
          >
            <option value={10}>10s Reel</option>
            <option value={15}>15s Reel</option>
            <option value={30}>30s Reel</option>
            <option value={60}>60s Deep Demo</option>
          </select>

          <button
            type="button"
            disabled={loading}
            onClick={() => onStartPlanning(selectedDuration, selectedProduct)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2F5BFF] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(47,91,255,0.45)] hover:bg-blue-600 disabled:opacity-50"
          >
            {loading ? "Starting Planner..." : "Launch Planning Agent"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
