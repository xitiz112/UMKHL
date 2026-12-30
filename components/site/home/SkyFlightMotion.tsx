"use client";

import { useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";
import css from "./sky.module.css";

type Point = readonly [number, number];

// Camera path in map units (100 = one degree of latitude). It starts over South Asia with Nepal in the middle
// and ends a few kilometres above the site; the width of the view shrinks evenly on a log scale in between.
const START = { x: 20, y: -40, w: 2600 };
const END_W = 22;
const ZOOM: [number, number] = [0.06, 0.76]; // share of the scroll over which the camera descends
const AUTOPLAY_MS = 8000; // length of the whole flight when it plays by itself
let firstMount = true; // the first mount after the document loads (later ones are in-app navigations)

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const ease = (t: number) => t * t * (3 - 2 * t);
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 → 1 → 0 across [a, b], with short fades at each end. */
const window_ = (p: number, a: number, b: number, fade = 0.035) =>
  Math.min(a <= 0 ? 1 : span(p, a - fade, a + fade), b >= 1 ? 1 : 1 - span(p, b - fade, b + fade));

export function SkyFlightMotion({ places, site, children }: { places: { id: string; at: Point }[]; site: Point; children: React.ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const stage = el.firstElementChild as HTMLElement;
    const svg = el.querySelector<SVGSVGElement>("[data-map]")!;
    const camera = el.querySelector<SVGGElement>("[data-camera]")!;
    const photo = el.querySelector<HTMLElement>("[data-photo]")!;
    const high = el.querySelector<HTMLElement>('[data-clouds="high"]')!;
    const low = el.querySelector<HTMLElement>('[data-clouds="low"]')!;
    const haze = el.querySelector<HTMLElement>("[data-haze]")!;
    const pins = places.map((p) => ({ ...p, node: el.querySelector<HTMLElement>(`[data-place="${p.id}"]`)! }));
    // Anything with data-w="min,max" (map layers and labels) shows while the view width is inside that range.
    const zoomed = [...el.querySelectorAll<HTMLElement | SVGElement>("[data-w]")].map((node) => {
      const [min, max] = node.dataset.w!.split(",").map(Number);
      return { node, min, max };
    });
    const captions = [...el.querySelectorAll<HTMLElement>("[data-caption]")].map((node) => {
      const [a, b] = node.dataset.caption!.split(",").map(Number);
      return { node, a, b };
    });
    const bar = el.querySelector<HTMLElement>("[data-progress]")!;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let W = 0;
    let H = 0;
    let frame = 0;

    const clouds = (layer: HTMLElement, open: number, opacity: number, fadeNear = false) => {
      layer.style.opacity = String(opacity);
      const spans = layer.querySelectorAll<HTMLElement>("span");
      spans.forEach((c, i) => {
        const drift = Number(c.dataset.drift);
        const depth = (i + 1) / spans.length; // 1 = nearest
        // Layers part sideways and grow as the camera descends through them; nearer layers move faster
        // and, when descending past them, fade out before they fill the screen.
        const s = 1 + open * (0.6 + depth * 1.8);
        c.style.transform = `translate3d(${drift * open * 30 * depth}%, ${open * (depth - 0.5) * 10}%, 0) scale(${s})`;
        if (fadeNear) c.style.opacity = String(1 - span(open, 0.15 + (1 - depth) * 0.45, 0.55 + (1 - depth) * 0.45));
      });
    };

    const render = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const p = reduce.matches ? 1 : clamp(-rect.top / Math.max(1, rect.height - H));

      // Camera: log-linear zoom, and the centre slides to the site faster than the zoom so it stays in view.
      const t = ease(span(p, ZOOM[0], ZOOM[1]));
      const w = Math.exp(lerp(Math.log(START.w), Math.log(END_W), t));
      const u = (Math.log(START.w) - Math.log(w)) / (Math.log(START.w) - Math.log(END_W));
      const z = Math.max(W, H * 1.2) / w; // pixels per map unit
      const z0 = Math.max(W, H * 1.2) / START.w;
      // The site's distance from the screen centre, in pixels, shrinks steadily to zero, so it never leaves the view.
      const k = (1 - u) ** 2;
      const cx = site[0] - ((site[0] - START.x) * z0 * k) / z;
      const cy = site[1] - ((site[1] - START.y) * z0 * k) / z;
      camera.setAttribute("transform", `translate(${W / 2} ${H / 2}) scale(${z}) translate(${-cx} ${-cy})`);

      const lw = Math.log(w);
      const F = Math.log(1.35); // fade over a 35% change in zoom
      for (const z_ of zoomed) {
        const show = clamp((Math.log(z_.max * 1.35) - lw) / F) * clamp((lw - Math.log(Math.max(z_.min, 1e-6) / 1.35)) / F);
        z_.node.style.opacity = String(show * span(p, 0.08, 0.16) * (1 - span(p, 0.62, 0.68)));
      }
      for (const pin of pins) {
        const x = W / 2 + (pin.at[0] - cx) * z;
        const y = H / 2 + (pin.at[1] - cy) * z;
        pin.node.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        // Labels near the right edge sit to the left of their pin so they stay on screen.
        const flip = x > W - Math.min(260, W * 0.45);
        if ((pin.node.dataset.flip === "true") !== flip) pin.node.dataset.flip = String(flip);
      }

      clouds(high, ease(span(p, 0, 0.22)), 1 - span(p, 0.16, 0.22), true);
      haze.style.opacity = String(1 - span(p, 0.1, 0.24));
      const into = span(p, 0.56, 0.68);
      const out = span(p, 0.7, 0.84);
      clouds(low, into * 0.35 + ease(out), Math.min(into * 1.1, 1 - out));

      const shown = span(p, 0.64, 0.72);
      photo.style.opacity = String(shown);
      photo.style.transform = `scale(${lerp(1.45, 1, ease(span(p, 0.64, 1)))})`;

      for (const c of captions) c.node.style.opacity = String(reduce.matches ? (c.b > 1 ? 1 : 0) : window_(p, c.a, c.b));
      bar.style.transform = `scaleX(${p})`;
    };

    const resize = () => {
      W = stage.clientWidth;
      H = stage.clientHeight;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      render();
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };

    resize();
    el.dataset.ready = "true";
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resize);
    reduce.addEventListener("change", resize);

    // A reload starts the flight again from the top rather than returning to where the visitor was, so the
    // browser is told not to restore the scroll position of this page.
    const restoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (firstMount && nav?.type === "reload" && !location.hash) window.scrollTo({ top: 0, behavior: "instant" });
    firstMount = false;

    // Autoplay: as soon as the page is at the top, scroll through the flight by itself. It moves the real
    // scroll position, so the scroll bar and everything below stay in step. Any wheel, touch, key or
    // scroll-bar input from the visitor hands control straight back to them.
    let auto = 0;
    const stopAuto = () => {
      cancelAnimationFrame(auto);
      auto = 0;
      for (const e of INPUTS) window.removeEventListener(e, stopAuto);
    };
    const INPUTS = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    const from = window.scrollY;
    const to = el.getBoundingClientRect().top + from + el.offsetHeight - stage.clientHeight;
    if (!reduce.matches && from < 8 && !location.hash && to - from >= 50) {
      for (const e of INPUTS) window.addEventListener(e, stopAuto, { passive: true });
      let elapsed = 0;
      let last = performance.now();
      let expected = from;
      const step = (now: number) => {
        // A gap between what we last set and where the page is means the visitor scrolled (e.g. the scroll bar).
        if (Math.abs(window.scrollY - expected) > 3) return stopAuto();
        elapsed += Math.min(now - last, 50); // a hidden tab resumes where it left off rather than jumping
        last = now;
        const t = Math.min(1, elapsed / AUTOPLAY_MS);
        // Gentle start and finish, steady in between.
        const eased = t < 0.1 ? (t * t) / 0.2 : t > 0.9 ? 0.9 - ((1 - t) * (1 - t)) / 0.2 : t - 0.05;
        expected = Math.round(lerp(from, to, eased / 0.9));
        window.scrollTo({ top: expected, behavior: "instant" });
        expected = window.scrollY;
        if (t < 1) auto = requestAnimationFrame(step);
        else stopAuto();
      };
      auto = requestAnimationFrame(step);
    }

    return () => {
      stopAuto();
      history.scrollRestoration = restoration;
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
      reduce.removeEventListener("change", resize);
    };
  }, [places, site]);

  const skip = () => {
    const el = root.current;
    if (!el) return;
    window.scrollTo({ top: el.getBoundingClientRect().bottom + window.scrollY - 1 });
  };

  return (
    <section ref={root} className={css.flight} aria-label="Flight to the project site">
      <div className={css.stage}>
        {children}
        <div className={css.controls}>
          <div className={css.progress} aria-hidden="true">
            <span data-progress />
          </div>
          <button type="button" onClick={skip} className={css.skip}>
            Skip the flight <ChevronDown aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
