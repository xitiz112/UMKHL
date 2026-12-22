"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Milestone } from "@prisma/client";
import { cn } from "@/lib/utils";
import css from "./home.module.css";

const STATUS: Record<Milestone["status"], string> = { COMPLETED: "Completed", IN_PROGRESS: "In progress", UPCOMING: "Upcoming" };

/** Milestones strung along a tunnel bore: excavated up to the current one, solid rock beyond it. */
export function TunnelRoadmap({ milestones }: { milestones: Milestone[] }) {
  const n = milestones.length;
  const active = milestones.findIndex((m) => m.status === "IN_PROGRESS");
  const lastDone = milestones.reduce((acc, m, i) => (m.status === "COMPLETED" ? i : acc), -1);
  const face = active >= 0 ? active : lastDone;
  const [sel, setSel] = useState(Math.max(face, 0));
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const m = milestones[sel];

  // Scrolling digs the tunnel: the bore grows until it reaches the real working face. `dug` is the share opened so far.
  const rock = useRef<HTMLDivElement>(null);
  const [dug, setDug] = useState(1);
  const bore = ((face + 0.94) / n) * dug;
  useEffect(() => {
    const el = rock.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const p = (vh * 0.92 - el.getBoundingClientRect().top) / (vh * 0.5);
      setDug(Math.round(Math.min(1, Math.max(0, p)) * 500) / 500);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const go = (i: number, focus = false) => {
    const next = Math.min(n - 1, Math.max(0, i));
    setSel(next);
    if (focus) tabs.current[next]?.focus();
  };
  const onKey = (e: React.KeyboardEvent) => {
    const to = { ArrowLeft: sel - 1, ArrowRight: sel + 1, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    go(to, true);
  };

  return (
    <div>
      <div ref={rock} className={css.rock}>
        <div className={css.excavated} style={{ width: `${bore * 100}%` }} aria-hidden="true" />
        <div role="tablist" aria-label="Project milestones" className={css.tabs} style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }} onKeyDown={onKey}>
          {milestones.map((x, i) => (
            <button
              key={x.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`milestone-tab-${i}`}
              aria-selected={i === sel}
              aria-controls="milestone-panel"
              aria-label={`${x.title}, ${STATUS[x.status]}`}
              tabIndex={i === sel ? 0 : -1}
              onClick={() => go(i)}
              className={cn(css.tab, (i + 0.5) / n > bore && css.tabAhead)}
            >
              <span className={css.lamp} />
              <span className={css.tabName}>{x.title}</span>
            </button>
          ))}
        </div>
      </div>

      <div className={cn("container-x", css.milestone)}>
        <div id="milestone-panel" role="tabpanel" aria-labelledby={`milestone-tab-${sel}`} className={css.milestoneBody}>
          <div>
            <p className={css.milestoneMeta}>
              <span className={css.status} data-status={m.status}>{STATUS[m.status]}</span>
              {m.dateLabel}
            </p>
            <h3 className={css.milestoneTitle}>{m.title}</h3>
          </div>
          <div>
            {m.description && <p className={css.milestoneText}>{m.description}</p>}
            <dl className={css.facts}>
              {m.gate && (
                <div>
                  <dt>{m.gate}</dt>
                  <dd>{m.gateDetail}</dd>
                </div>
              )}
              {m.metric && (
                <div>
                  <dt>Key figure</dt>
                  <dd>{m.metric}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
        <div className={css.steps}>
          <button type="button" onClick={() => go(sel - 1)} disabled={sel === 0} aria-label="Previous milestone"><ChevronLeft aria-hidden="true" /></button>
          <button type="button" onClick={() => go(sel + 1)} disabled={sel === n - 1} aria-label="Next milestone"><ChevronRight aria-hidden="true" /></button>
        </div>
      </div>
    </div>
  );
}
