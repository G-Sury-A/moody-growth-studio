"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  RotateCcw,
  SlidersHorizontal,
  X,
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

const DURATIONS = [10, 15, 30, 60];

export default function BrandTastePanel({
  brand,
  onUpdateBrand,
  onResetBrand,
  onStartPlanning,
  loading,
}: BrandTastePanelProps) {
  const [editing, setEditing] = useState(false);
  const [showBenchmarks, setShowBenchmarks] = useState(false);
  const [promiseDraft, setPromiseDraft] = useState(brand.brand_promise);
  const [worksDraft, setWorksDraft] = useState(brand.taste.what_works.join("\n"));
  const [failsDraft, setFailsDraft] = useState(brand.taste.what_fails.join("\n"));
  const [selectedDuration, setSelectedDuration] = useState(10);
  const [selectedProduct, setSelectedProduct] = useState(
    brand.products[0]?.id || "moody_mac"
  );

  useEffect(() => {
    setPromiseDraft(brand.brand_promise);
    setWorksDraft(brand.taste.what_works.join("\n"));
    setFailsDraft(brand.taste.what_fails.join("\n"));
  }, [brand]);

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
    <div className="space-y-8">
      {/* Hero + Signature Moody Notch Motif */}
      <section className="apple-surface overflow-hidden rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-[62ch] space-y-3">
            <p className="text-[13px] font-medium text-[var(--accent)]">
              {brand.taste.creator_name} · {brand.taste.creator_handle}
            </p>
            <h2 className="apple-display text-3xl font-semibold text-[var(--label-primary)] sm:text-[34px]">
              {brand.app_name}
            </h2>
            <p className="text-[15px] leading-relaxed text-[var(--label-secondary)]">
              {brand.brand_promise}
            </p>

            {/* Quiet Tabular Metrics Strip */}
            <div className="tabular flex flex-wrap gap-x-6 gap-y-2 pt-2 text-[13px] text-[var(--label-secondary)]">
              <span>
                <strong className="font-semibold text-[var(--label-primary)]">
                  {brand.taste.followers.toLocaleString()}
                </strong>{" "}
                followers
              </span>
              <span>
                <strong className="font-semibold text-[var(--label-primary)]">
                  {brand.taste.total_reels}
                </strong>{" "}
                reels audited
              </span>
              <span>
                <strong className="font-semibold text-[var(--label-primary)]">
                  {brand.taste.median_views.toLocaleString()}
                </strong>{" "}
                median views
              </span>
              <span>
                <strong className="font-semibold text-[var(--green-text)]">
                  100K – 1.2M
                </strong>{" "}
                breakouts
              </span>
            </div>
          </div>

          {/* Signature Craft Detail: Miniature MacBook Notch Prompter */}
          <div
            aria-hidden="true"
            className="w-full max-w-[280px] shrink-0 overflow-hidden rounded-xl border border-black/15 bg-[#0A0F1F] p-3 text-white shadow-lg"
          >
            <div className="mx-auto mb-2 flex h-4 w-20 items-center justify-center rounded-b-md bg-black">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0A84FF]" />
            </div>
            <div className="rounded-lg border border-white/10 bg-[#101830] px-3 py-2.5">
              <p className="font-mono text-[11px] leading-snug text-slate-200">
                Say exactly what you meant to say—eyes locked on the lens.
              </p>
              <div className="mt-2 h-1 w-3/5 rounded-full bg-[#0A84FF]" />
            </div>
          </div>
        </div>

        {/* Action Bar: Segmented Pickers + Single Prominent Primary Action */}
        <div className="mt-7 flex flex-col gap-4 border-t border-[var(--separator)] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            {/* Product Segmented Control */}
            <div
              role="group"
              aria-label="Select product"
              className="inline-flex rounded-[10px] bg-[var(--bg-fill)] p-1"
            >
              {brand.products.map((p) => {
                const active = selectedProduct === p.id;
                const shortName = p.id.includes("mac")
                  ? "Mac Notch"
                  : p.id.includes("iphone")
                  ? "iPhone"
                  : "Remote & Cue";
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedProduct(p.id)}
                    className={`apple-press rounded-[8px] px-3 py-1.5 text-[12px] font-medium transition-all ${
                      active
                        ? "bg-[var(--bg-grouped)] text-[var(--label-primary)] shadow-xs"
                        : "text-[var(--label-secondary)] hover:text-[var(--label-primary)]"
                    }`}
                  >
                    {shortName}
                  </button>
                );
              })}
            </div>

            {/* Duration Segmented Control */}
            <div
              role="group"
              aria-label="Select default duration"
              className="tabular inline-flex rounded-[10px] bg-[var(--bg-fill)] p-1"
            >
              {DURATIONS.map((sec) => {
                const active = selectedDuration === sec;
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setSelectedDuration(sec)}
                    className={`apple-press rounded-[8px] px-2.5 py-1.5 text-[12px] font-medium transition-all ${
                      active
                        ? "bg-[var(--bg-grouped)] text-[var(--label-primary)] shadow-xs"
                        : "text-[var(--label-secondary)] hover:text-[var(--label-primary)]"
                    }`}
                  >
                    {sec}s
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className="apple-press inline-flex items-center gap-1.5 rounded-[10px] bg-[var(--bg-fill)] px-3.5 py-2 text-[13px] font-medium text-[var(--label-primary)] hover:bg-[var(--bg-fill-hover)]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {editing ? "Close Editor" : "Edit Taste"}
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => onStartPlanning(selectedDuration, selectedProduct)}
              className="apple-press inline-flex items-center gap-2 rounded-[10px] bg-[var(--accent)] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              {loading ? "Starting…" : "Start Content Plan"}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Progressive Disclosure: Taste Rule Editor */}
      <AnimatePresence>
        {editing && (
          <motion.section
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ type: "spring", bounce: 0, duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="apple-surface space-y-4 rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-[15px] font-semibold text-[var(--label-primary)]">
                  Customize Brand &amp; Creator Taste
                </h3>
                <button
                  type="button"
                  disabled={loading}
                  onClick={onResetBrand}
                  className="apple-press inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--label-secondary)] hover:text-[var(--label-primary)] disabled:opacity-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restore Defaults
                </button>
              </div>
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-[var(--label-secondary)]">
                  Brand Promise
                </label>
                <textarea
                  rows={2}
                  value={promiseDraft}
                  onChange={(e) => setPromiseDraft(e.target.value)}
                  className="w-full rounded-xl border border-[var(--separator)] bg-[var(--bg-grouped-secondary)] px-3.5 py-2.5 text-[13px] text-[var(--label-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[12px] font-medium text-[var(--green-text)]">
                    What Works (one per line)
                  </label>
                  <textarea
                    rows={5}
                    value={worksDraft}
                    onChange={(e) => setWorksDraft(e.target.value)}
                    className="w-full rounded-xl border border-[var(--separator)] bg-[var(--bg-grouped-secondary)] px-3.5 py-2.5 text-[13px] text-[var(--label-primary)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[12px] font-medium text-[var(--red-text)]">
                    What Fails (one per line)
                  </label>
                  <textarea
                    rows={5}
                    value={failsDraft}
                    onChange={(e) => setFailsDraft(e.target.value)}
                    className="w-full rounded-xl border border-[var(--separator)] bg-[var(--bg-grouped-secondary)] px-3.5 py-2.5 text-[13px] text-[var(--label-primary)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleSave}
                  className="apple-press rounded-[10px] bg-[var(--accent)] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Taste Signals: Two Clean Grouped Lists */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="apple-surface rounded-2xl p-5">
          <h3 className="mb-3 text-[14px] font-semibold text-[var(--label-primary)]">
            What Worked (100K – 1.2M Reels)
          </h3>
          <ul className="divide-y divide-[var(--separator)]">
            {brand.taste.what_works.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 py-2.5 text-[13px] text-[var(--label-primary)] first:pt-0 last:pb-0"
              >
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--green-text)]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="apple-surface rounded-2xl p-5">
          <h3 className="mb-3 text-[14px] font-semibold text-[var(--label-primary)]">
            What Underperformed
          </h3>
          <ul className="divide-y divide-[var(--separator)]">
            {brand.taste.what_fails.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 py-2.5 text-[13px] text-[var(--label-secondary)] first:pt-0 last:pb-0"
              >
                <X className="mt-0.5 h-4 w-4 shrink-0 text-[var(--red-text)]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Product Suite & Visual Palette (Quiet Inset Grouped Rows) */}
      <div className="grid gap-6 lg:grid-cols-5">
        <section className="apple-surface rounded-2xl p-5 lg:col-span-3">
          <h3 className="mb-3 text-[14px] font-semibold text-[var(--label-primary)]">
            Product Lineup &amp; Funnel Triggers
          </h3>
          <div className="divide-y divide-[var(--separator)]">
            {brand.products.map((p) => (
              <div
                key={p.id}
                className="flex flex-col justify-between gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="text-[13px] font-semibold text-[var(--label-primary)]">
                    {p.name}
                  </div>
                  <div className="text-[12px] text-[var(--label-secondary)]">
                    {p.platform} · {p.pricing}
                  </div>
                </div>
                <span className="inline-flex w-fit shrink-0 rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-medium text-[var(--accent)]">
                  Comment &ldquo;{p.cta_keyword}&rdquo;
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="apple-surface rounded-2xl p-5 lg:col-span-2">
          <h3 className="mb-3 text-[14px] font-semibold text-[var(--label-primary)]">
            Brand Palette
          </h3>
          <div className="divide-y divide-[var(--separator)]">
            {brand.color_palette.map((c) => (
              <div
                key={c.hex}
                className="flex items-center gap-3 py-2 first:pt-0 last:pb-0"
              >
                <span
                  className="h-5 w-5 shrink-0 rounded-full border border-black/15"
                  style={{ backgroundColor: c.hex }}
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-medium text-[var(--label-primary)]">
                    {c.name}
                  </div>
                </div>
                <span className="tabular font-mono text-[11px] text-[var(--label-secondary)]">
                  {c.hex}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Progressive Disclosure: Audited Benchmarks */}
      <section className="apple-surface rounded-2xl">
        <button
          type="button"
          onClick={() => setShowBenchmarks((v) => !v)}
          className="apple-press flex w-full items-center justify-between px-5 py-4 text-left"
        >
          <div>
            <div className="text-[14px] font-semibold text-[var(--label-primary)]">
              Audited @mjarosz.img Post Benchmarks ({brand.benchmarks.length})
            </div>
            <div className="text-[12px] text-[var(--label-secondary)]">
              Inspect individual Reels view counts, shares, and DM trigger lift
            </div>
          </div>
          <ChevronDown
            className={`h-4 w-4 text-[var(--label-secondary)] transition-transform duration-200 ${
              showBenchmarks ? "rotate-180" : ""
            }`}
          />
        </button>

        <AnimatePresence>
          {showBenchmarks && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ type: "spring", bounce: 0, duration: 0.28 }}
              className="overflow-hidden border-t border-[var(--separator)]"
            >
              <div className="overflow-x-auto px-5 py-3">
                <table className="w-full text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-[var(--separator)] text-[11px] font-medium text-[var(--label-tertiary)]">
                      <th className="py-2 pr-4">Post</th>
                      <th className="py-2 pr-4">Views</th>
                      <th className="py-2 pr-4">Comments</th>
                      <th className="py-2 pr-4">Shares</th>
                      <th className="py-2">Takeaway</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--separator)]">
                    {brand.benchmarks.map((b) => (
                      <tr key={b.id}>
                        <td className="py-2.5 pr-4">
                          <div className="font-medium text-[var(--label-primary)]">
                            {b.title}
                          </div>
                          <div className="text-[12px] text-[var(--label-secondary)]">
                            {b.format} · {b.cta_type}
                          </div>
                        </td>
                        <td className="tabular py-2.5 pr-4 font-medium">
                          <span
                            style={{
                              color:
                                b.verdict === "winner"
                                  ? "var(--green-text)"
                                  : b.verdict === "mid"
                                  ? "var(--orange-text)"
                                  : "var(--red-text)",
                            }}
                          >
                            {b.views > 0 ? b.views.toLocaleString() : "Carousel"}
                          </span>
                        </td>
                        <td className="tabular py-2.5 pr-4 text-[var(--label-secondary)]">
                          {b.comments.toLocaleString()}
                        </td>
                        <td className="tabular py-2.5 pr-4 text-[var(--label-secondary)]">
                          {b.shares.toLocaleString()}
                        </td>
                        <td className="py-2.5 text-[12px] text-[var(--label-secondary)]">
                          {b.takeaway}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </div>
  );
}
