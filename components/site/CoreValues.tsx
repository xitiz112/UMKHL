"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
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
        <svg className={css.valueQuoteMark} viewBox="0 0 48 36" fill="currentColor" aria-hidden="true">
          <path d="M0 36V22.4C0 9.9 6.3 2.4 18.9 0l2.1 5.1C14 7 10.4 10.9 10.1 16.7H19V36H0Zm27.5 0V22.4C27.5 9.9 33.8 2.4 46.4 0l2.1 5.1c-7 1.9-10.6 5.8-10.9 11.6h8.9V36H27.5Z" />
        </svg>
        {/* Every quote shares one grid cell, so the panel never changes height. */}
        <div className="grid">
          {values.map((v, i) => (
            <figure key={v.title} className={cn("col-start-1 row-start-1", css.valueQuote)} style={{ visibility: i === sel ? "visible" : "hidden" }}>
              <blockquote>
                <p>&ldquo;{v.description}&rdquo;</p>
              </blockquote>
              <figcaption>{v.title}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </div>
  );
}
