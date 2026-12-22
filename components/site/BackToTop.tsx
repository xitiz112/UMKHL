"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";

const SIZE = 52;
const STROKE = 2.5;
const R = (SIZE - STROKE) / 2;
const CIRC = 2 * Math.PI * R;

export function BackToTop() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const y = window.scrollY;
      setProgress(max > 0 ? Math.min(1, y / max) : 0);
      setVisible(y > 400);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const scrollToTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      title="Back to top"
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      style={{ width: SIZE, height: SIZE }}
      className={cn(
        "group fixed bottom-6 right-6 z-40 grid place-items-center rounded-full",
        "bg-navy-950/70 text-white backdrop-blur-md ring-1 ring-white/15",
        "shadow-[0_10px_30px_-8px_rgb(6_20_51/0.55)]",
        "transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
        "hover:scale-110 hover:bg-navy-950/85 hover:shadow-[0_14px_40px_-8px_rgb(13_108_138/0.6)] active:scale-95",
        "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky",
        "motion-reduce:transition-none",
        visible ? "visible translate-y-0 scale-100 opacity-100" : "invisible translate-y-6 scale-75 opacity-0"
      )}
    >
      {/* Scroll-progress ring */}
      <svg
        className="pointer-events-none absolute inset-0 -rotate-90"
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="btt-gradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--color-sky)" />
            <stop offset="100%" stopColor="var(--color-brand)" />
          </linearGradient>
        </defs>
        <circle cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth={STROKE} />
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          fill="none"
          stroke="url(#btt-gradient)"
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRC}
          strokeDashoffset={CIRC * (1 - progress)}
          className="transition-[stroke-dashoffset] duration-150 ease-out"
        />
      </svg>

      {/* Arrow: slides up and out, a second one slides in from below on hover */}
      <span className="relative h-5 w-5 overflow-hidden">
        <ArrowUp
          className="absolute inset-0 h-5 w-5 transition-transform duration-300 ease-out group-hover:-translate-y-6 motion-reduce:transition-none"
          aria-hidden="true"
        />
        <ArrowUp
          className="absolute inset-0 h-5 w-5 translate-y-6 text-sky transition-transform duration-300 ease-out group-hover:translate-y-0 motion-reduce:transition-none"
          aria-hidden="true"
        />
      </span>
    </button>
  );
}
