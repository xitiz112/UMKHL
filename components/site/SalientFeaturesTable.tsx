"use client";

import { useId, useRef, useState } from "react";
import css from "./pages.module.css";

export type FeatureRow = { id: string; group: string; parameter: string; value: string; unit: string | null; highlight: boolean };

const ALL = "All";

/** Single tabbed data table for the project's salient features. */
export function SalientFeaturesTable({ rows }: { rows: FeatureRow[] }) {
  const groups = [ALL, ...Array.from(new Set(rows.map((r) => r.group)))];
  const [active, setActive] = useState(ALL);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const uid = useId();
  const visible = active === ALL ? rows : rows.filter((r) => r.group === active);

  function onKeyDown(e: React.KeyboardEvent, i: number) {
    const last = groups.length - 1;
    const next = e.key === "ArrowRight" ? (i === last ? 0 : i + 1) : e.key === "ArrowLeft" ? (i === 0 ? last : i - 1) : e.key === "Home" ? 0 : e.key === "End" ? last : null;
    if (next === null) return;
    e.preventDefault();
    setActive(groups[next]);
    tabRefs.current[next]?.focus();
  }

  return (
    <div>
      <div role="tablist" aria-label="Feature groups" className={css.filters}>
        {groups.map((g, i) => (
          <button
            key={g}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${uid}-tab-${i}`}
            aria-selected={g === active}
            aria-controls={`${uid}-panel`}
            tabIndex={g === active ? 0 : -1}
            onClick={() => setActive(g)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={css.filter}
          >
            {g}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${groups.indexOf(active)}`}>
        <table className={css.table}>
          <caption className="sr-only">Salient features: {active === ALL ? "all parameters" : active}</caption>
          <thead className="sr-only">
            <tr>
              <th scope="col">Parameter</th>
              <th scope="col">Value</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r.id}>
                <th scope="row">{r.parameter}</th>
                <td>{r.value}{r.unit && ` ${r.unit}`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
