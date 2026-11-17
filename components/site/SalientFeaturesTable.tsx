"use client";

import { useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type FeatureRow = { id: string; group: string; parameter: string; value: string; unit: string | null; highlight: boolean };

const ALL = "All";

/** Single tabbed data table for the project's salient features. */
export function SalientFeaturesTable({ rows }: { rows: FeatureRow[] }) {
  const groups = [ALL, ...Array.from(new Set(rows.map((r) => r.group)))];
  const [active, setActive] = useState(ALL);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const uid = useId();
  const visible = active === ALL ? rows : rows.filter((r) => r.group === active);
  const showGroup = active === ALL;

  function onKeyDown(e: React.KeyboardEvent, i: number) {
    const last = groups.length - 1;
    const next = e.key === "ArrowRight" ? (i === last ? 0 : i + 1) : e.key === "ArrowLeft" ? (i === 0 ? last : i - 1) : e.key === "Home" ? 0 : e.key === "End" ? last : null;
    if (next === null) return;
    e.preventDefault();
    setActive(groups[next]);
    tabRefs.current[next]?.focus();
  }

  return (
    <div className="card card-elevated overflow-hidden">
      {/* Toolbar with tabs */}
      <div className="flex flex-col gap-3 border-b border-line px-4 pt-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div role="tablist" aria-label="Feature groups" className="-mb-px flex gap-1 overflow-x-auto [scrollbar-width:none]">
          {groups.map((g, i) => {
            const selected = g === active;
            const count = g === ALL ? rows.length : rows.filter((r) => r.group === g).length;
            return (
              <button
                key={g}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${uid}-tab-${i}`}
                aria-selected={selected}
                aria-controls={`${uid}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(g)}
                onKeyDown={(e) => onKeyDown(e, i)}
                className={cn(
                  "group inline-flex shrink-0 items-center gap-2 border-b-2 px-3 pb-3 pt-1 text-sm font-semibold transition-colors",
                  selected ? "border-brand text-navy-900" : "border-transparent text-muted hover:text-navy-900",
                )}
              >
                {g}
                <span
                  className={cn(
                    "rounded-full px-1.5 py-px font-mono text-[0.62rem] tabular-nums",
                    selected ? "bg-brand-50 text-brand" : "bg-surface text-muted group-hover:text-navy-900",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
        <p className="hidden pb-3 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-muted sm:block" aria-live="polite">
          {visible.length} {visible.length === 1 ? "parameter" : "parameters"}
        </p>
      </div>

      {/* Single table */}
      <div role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${groups.indexOf(active)}`} className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Salient features: {active === ALL ? "all parameters" : active}</caption>
          <thead>
            <tr className="bg-surface/70 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-muted">
              <th scope="col" className="w-14 px-4 py-3 font-semibold sm:px-6">#</th>
              <th scope="col" className="px-4 py-3 font-semibold sm:px-6">Parameter</th>
              {showGroup && <th scope="col" className="hidden px-4 py-3 font-semibold sm:px-6 md:table-cell">Category</th>}
              <th scope="col" className="px-4 py-3 text-right font-semibold sm:px-6">Value</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {visible.map((r, i) => (
              <tr key={r.id} className="transition-colors hover:bg-surface/60">
                <td className="px-4 py-4 font-mono text-xs tabular-nums text-muted sm:px-6">{String(i + 1).padStart(2, "0")}</td>
                <th scope="row" className="px-4 py-4 font-medium text-ink sm:px-6">
                  <span className="inline-flex flex-wrap items-center gap-2">
                    {r.parameter}
                    {r.highlight && <span className="rounded-full bg-energy/10 px-2 py-px text-[0.62rem] font-semibold uppercase tracking-wider text-energy">Key</span>}
                  </span>
                </th>
                {showGroup && (
                  <td className="hidden px-4 py-4 sm:px-6 md:table-cell">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-0.5 text-xs font-medium text-muted">
                      <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
                      {r.group}
                    </span>
                  </td>
                )}
                <td className="whitespace-nowrap px-4 py-4 text-right sm:px-6">
                  <span className="font-semibold tabular-nums text-navy-900">{r.value}</span>
                  {r.unit && <span className="ml-1.5 text-xs font-medium text-muted">{r.unit}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
