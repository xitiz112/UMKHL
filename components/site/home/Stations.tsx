"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import css from "./home.module.css";

export type Station = { name: string; image: string; focus?: string; alt: string; figure?: string; text: string };

/** Fired by the hero drawing to open a station further down the page. */
export const OPEN_STATION = "umkhl:open-station";

// Must match the media query around `.track` in home.module.css.
const PINNED = "(min-width: 1024px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)";

/**
 * The five structures the water passes, in order. On large screens the section holds still while
 * scrolling carries the water from one to the next; elsewhere it is a plain accordion.
 */
export function Stations({ stations, heading }: { stations: Station[]; heading: React.ReactNode }) {
  const [open, setOpen] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const target = useRef<number | null>(null); // station a click is scrolling towards
  const n = stations.length;

  const go = (i: number) => {
    setOpen(i);
    const el = track.current;
    if (!el || !window.matchMedia(PINNED).matches) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const to = top + ((i + 0.5) / n) * (el.offsetHeight - window.innerHeight);
    if (Math.abs(to - window.scrollY) < 2) return;
    target.current = i;
    window.scrollTo({ top: to });
  };
  const goRef = useRef(go);
  goRef.current = go;

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const pinned = window.matchMedia(PINNED);
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!pinned.matches) return;
      const p = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / (el.offsetHeight - window.innerHeight)));
      el.style.setProperty("--travel", String(p));
      const i = Math.min(n - 1, Math.floor(p * n));
      // While a click scrolls past other stations, keep the chosen one open.
      if (target.current !== null && target.current !== i) return;
      target.current = null;
      setOpen(i);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const release = () => {
      target.current = null;
    };
    const onOpen = (e: Event) => {
      if (!pinned.matches) el.scrollIntoView();
      goRef.current((e as CustomEvent<number>).detail);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("wheel", release, { passive: true });
    window.addEventListener("touchstart", release, { passive: true });
    window.addEventListener("keydown", release);
    window.addEventListener("scrollend", release);
    window.addEventListener(OPEN_STATION, onOpen);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("wheel", release);
      window.removeEventListener("touchstart", release);
      window.removeEventListener("keydown", release);
      window.removeEventListener("scrollend", release);
      window.removeEventListener(OPEN_STATION, onOpen);
    };
  }, [n]);

  return (
    <div ref={track} className={css.track}>
      <div className={css.stage}>
        <div className="container-x">
          {heading}
          <ol className={css.stations}>
            {stations.map((s, i) => {
              const isOpen = i === open;
              return (
                <li key={s.name} className={cn(css.station, isOpen && css.stationOpen)}>
                  <h3 className={css.stationHead}>
                    <button type="button" aria-expanded={isOpen} aria-controls={`station-${i}`} onClick={() => go(i)}>
                      {s.name}
                    </button>
                  </h3>
                  <div className={css.stationPhoto}>
                    <Image src={s.image} alt={s.alt} fill sizes="(min-width: 1024px) 420px, 100vw" className="object-cover" style={{ objectPosition: s.focus }} />
                  </div>
                  <div id={`station-${i}`} className={css.stationBody} inert={!isOpen}>
                    {s.figure && <p className={css.stationFigure}>{s.figure}</p>}
                    <p>{s.text}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          <div className={css.pipe} aria-hidden="true">
            <span />
          </div>
        </div>
      </div>
    </div>
  );
}
