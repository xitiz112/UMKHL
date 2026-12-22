"use client";

import { useRef, useState } from "react";
import css from "./pages.module.css";

/** Core values: pick a name to read what it means in practice. */
export function CoreValues({ values }: { values: { title: string; description: string }[] }) {
  const [sel, setSel] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: React.KeyboardEvent) => {
    const last = values.length - 1;
    const to = { ArrowDown: sel === last ? 0 : sel + 1, ArrowUp: sel === 0 ? last : sel - 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setSel(to);
    tabs.current[to]?.focus();
  };
  return (
    <div className={css.values}>
      <div role="tablist" aria-label="Core values" aria-orientation="vertical" className={css.valueTabs} onKeyDown={onKey}>
        {values.map((v, i) => (
          <button
            key={v.title}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`value-tab-${i}`}
            aria-selected={i === sel}
            aria-controls="value-panel"
            tabIndex={i === sel ? 0 : -1}
            onClick={() => setSel(i)}
          >
            {v.title}
          </button>
        ))}
      </div>
      <div id="value-panel" role="tabpanel" aria-labelledby={`value-tab-${sel}`} className={css.valueText}>
        {/* Every description shares one grid cell, so the panel never changes height. */}
        <div className="grid">
          {values.map((v, i) => (
            <p key={v.title} className="col-start-1 row-start-1" style={{ visibility: i === sel ? "visible" : "hidden" }}>{v.description}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
