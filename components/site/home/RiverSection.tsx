"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { OPEN_STATION, type Station } from "./Stations";
import css from "./home.module.css";

export type Scheme = {
  capacity: number; // MW
  discharge: number; // m³/s
  head: string; // e.g. "198.78 m"
  tunnel: string; // e.g. "4,820 m"
  line: string; // e.g. "132 kV"
};

type Geo = {
  w: number;
  h: number;
  ground: string;
  ridges: string[];
  pond: string;
  tail: string;
  tunnel: string;
  gate: [number, number];
  house: [number, number, number, number]; // powerhouse x, y, width, height
  pylons: [number, number][]; // base of each tower
  pylonH: number;
  homes: [number, number][];
  head: { x: number; top: number; bottom: number; to: number };
  strata: number;
};

const WIDE: Geo = {
  w: 1440,
  h: 520,
  ground:
    "M0 214 L176 214 L196 196 C250 176 300 104 372 88 C430 76 470 136 548 130 C636 122 668 30 742 26 C826 22 858 150 914 206 C974 248 1006 326 1036 386 L1044 398 L1156 398 L1166 420 L1222 420 C1262 392 1290 356 1338 326 C1378 302 1410 290 1440 284",
  ridges: [
    "M0 190 C90 120 150 60 260 40 C360 22 420 70 520 20 C640 -40 700 -150 800 -160 C900 -168 960 -60 1060 -30 C1180 4 1260 -90 1440 -110 V420 H0 Z",
    "M0 230 C140 190 220 90 340 70 C470 50 560 110 700 60 C860 4 940 40 1040 110 C1160 190 1280 130 1440 90 V450 H0 Z",
  ],
  pond: "M0 198 H186 V216 H0 Z",
  tail: "M1156 408 H1236 L1222 422 H1164 Z",
  tunnel: "M180 224 L872 258 C900 260 912 268 928 286 L1052 388",
  gate: [186, 190],
  house: [1048, 352, 100, 48],
  pylons: [[1206, 420], [1300, 350], [1404, 293]],
  pylonH: 96,
  homes: [[1258, 381], [1330, 330], [1358, 315], [1432, 285]],
  head: { x: 828, top: 258, bottom: 388, to: 1046 },
  strata: 58,
};

const NARROW: Geo = {
  w: 420,
  h: 400,
  ground:
    "M0 128 L66 128 L76 118 C100 100 116 60 148 54 C176 50 188 80 212 60 C232 42 246 34 258 60 C276 102 286 200 312 254 L320 262 L382 262 L388 276 L420 276",
  ridges: [
    "M0 110 C60 60 100 -20 180 -10 C250 0 290 -60 420 -50 V300 H0 Z",
    "M0 140 C80 90 120 20 200 20 C290 20 320 90 420 60 V320 H0 Z",
  ],
  pond: "M0 114 H70 V130 H0 Z",
  tail: "M382 267 H420 V278 H388 Z",
  tunnel: "M66 136 L226 154 C240 156 246 160 254 170 L326 254",
  gate: [70, 106],
  house: [322, 222, 56, 42],
  pylons: [[404, 276]],
  pylonH: 84,
  homes: [],
  head: { x: 200, top: 154, bottom: 254, to: 322 },
  strata: 46,
};

/** Parts of the wide drawing that explain themselves on hover. `at` is where the note points, `box` the hover area. */
const PARTS = [
  { station: 0, at: [150, 178], box: [0, 150, 240, 150], align: "start" },
  { station: 2, at: [560, 216], box: [240, 208, 640, 90], align: "center" },
  { station: 3, at: [1098, 330], box: [1030, 320, 136, 135], align: "center" },
  { station: 4, at: [1330, 236], box: [1180, 190, 260, 270], align: "end" },
] as const;
type Part = (typeof PARTS)[number];

/** A lattice tower drawn from its base point. Returns the path and the wire attachment height. */
function tower([x, y]: [number, number], h: number) {
  const t = y - h;
  return `M${x - 11} ${y + 6} L${x} ${t} L${x + 11} ${y + 6} M${x - 14} ${t + 18} H${x + 14} M${x - 18} ${t + 34} H${x + 18} M${x - 7} ${y - h * 0.36} L${x + 9} ${y - 4} M${x + 7} ${y - h * 0.36} L${x - 9} ${y - 4}`;
}

function wires(g: Geo) {
  const pts: [number, number][] = [
    [g.house[0] + g.house[2] - 10, g.house[1]],
    ...g.pylons.map(([x, y]): [number, number] => [x, y - g.pylonH + 34]),
    [g.w + 60, g.pylons[g.pylons.length - 1][1] - g.pylonH - 6],
  ];
  return pts
    .slice(1)
    .map(([x, y], i) => {
      const [px, py] = pts[i];
      return `${i === 0 ? `M${px} ${py} ` : ""}Q${(px + x) / 2} ${Math.max(py, y) + 8} ${x} ${y}`;
    })
    .join(" ");
}

function Drawing({ g, flow, scheme, hot, className, children }: { g: Geo; flow: number; scheme: Scheme; hot?: number; className?: string; children?: React.ReactNode }) {
  const wide = g === WIDE;
  const [hx, hy, hw, hh] = g.house;
  const wire = wires(g);
  const windows = wide ? 5 : 3;
  const lit = (i: number, n: number) => flow > 0 && flow >= (i + 0.5) / n;
  const gap = hw / windows;

  return (
    <svg viewBox={`0 0 ${g.w} ${g.h}`} className={cn(css.drawing, className)} data-hot={hot} aria-hidden="true">
      <path d={g.ridges[0]} className={css.ridgeFar} />
      <path d={g.ridges[1]} className={css.ridgeNear} />

      <path d={g.pond} className={css.water} />
      {g.pylons.map((p) => (
        <path key={p[0]} d={tower(p, g.pylonH)} className={css.pylon} />
      ))}
      <path d={wire} className={css.wire} />
      <path d={wire} data-flow="3" className={css.current} style={{ opacity: flow }} />

      {g.homes.map(([x, y], i) => (
        <g key={x}>
          <path d={`M${x - 13} ${y + 10} V${y - 12} L${x} ${y - 23} L${x + 13} ${y - 12} V${y + 10} Z`} className={css.ground} />
          <rect x={x - 5} y={y - 11} width="10" height="9" className={cn(css.window, lit(i, g.homes.length) && css.windowLit)} />
        </g>
      ))}

      <path d={`${g.ground} V${g.h + 2} H0 Z`} className={css.ground} />
      {[1, 2, 3, 4, 5, 6].map((k) => (
        <path key={k} d={g.ground} transform={`translate(0 ${k * g.strata})`} className={css.strata} />
      ))}

      {/* Headrace tunnel and penstock: the empty bore, then the water inside it */}
      <path d={g.tunnel} className={css.bore} />
      <path d={g.tunnel} pathLength={1} className={css.boreWater} style={{ strokeWidth: flow > 0 ? 3 + flow * 11 : 0 }} />
      <path d={g.tunnel} data-flow="2" className={css.boreStreaks} style={{ opacity: flow > 0 ? 0.35 + flow * 0.65 : 0 }} />
      <path d={g.tail} className={css.water} style={{ opacity: 0.35 + flow * 0.65 }} />

      {/* Intake gate lifts as the slider moves */}
      <rect x={g.gate[0] - 5} y={g.gate[1] - 26} width="10" height="58" className={css.gateFrame} />
      <rect x={g.gate[0] - 3} y={g.gate[1] + 6 - flow * 24} width="6" height="26" className={css.gate} />

      <rect x={hx} y={hy} width={hw} height={hh} className={css.house} />
      <path d={`M${hx - 5} ${hy} L${hx + hw / 2} ${hy - 14} L${hx + hw + 5} ${hy} Z`} className={css.house} />
      {Array.from({ length: windows }, (_, i) => (
        <rect key={i} x={hx + gap * i + gap * 0.22} y={hy + 11} width={gap * 0.56} height={hh * 0.42} className={cn(css.window, lit(i, windows) && css.windowLit)} />
      ))}

      {/* Gross head: the vertical drop that does the work */}
      <path d={`M${g.head.x} ${g.head.top + 14} V${g.head.bottom} M${g.head.x - 6} ${g.head.bottom} H${g.head.to}`} className={css.dimension} />

      {wide ? (
        <g className={css.labels}>
          <text x="44" y="184" className={css.nepali}>मेवा खोला</text>
          <text x="44" y="276">Headworks</text>
          <text x="420" y="282">Headrace tunnel, {scheme.tunnel}</text>
          <text x="812" y="334" textAnchor="end">{scheme.head} drop</text>
          <text x="1098" y="444" textAnchor="middle">Powerhouse</text>
          <text x="1396" y="444" textAnchor="end">{scheme.line} line to the grid</text>
        </g>
      ) : (
        <g className={css.labels}>
          <text x="6" y="102" className={cn(css.nepali, css.nepaliSmall)}>मेवा खोला</text>
          <text x="16" y="178">Headrace tunnel</text>
          <text x="16" y="197">{scheme.tunnel}</text>
          <text x="188" y="236" textAnchor="end">{scheme.head} drop</text>
          <text x="404" y="304" textAnchor="end">Powerhouse</text>
        </g>
      )}
      {children}
    </svg>
  );
}

/** Home page hero: a working cross-section of the scheme. Opening the intake gate sends water to the powerhouse. */
export function RiverSection({ scheme, stations, children }: { scheme: Scheme; stations: Station[]; children: React.ReactNode }) {
  const [gate, setGate] = useState(100);
  const [part, setPart] = useState<Part | null>(null);
  const root = useRef<HTMLElement>(null);
  const flowRef = useRef(1);
  const flow = gate / 100;
  flowRef.current = flow;

  // Streaks in the tunnel and current on the line move at a speed set by the gate.
  // The far ridges lag behind the scroll and lean gently with the pointer, which gives the sky some depth.
  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const paths = [...el.querySelectorAll<SVGPathElement>("[data-flow]")];
    let raf = 0;
    let last = 0;
    let travelled = 0;
    let aim = 0;
    let lean = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") aim = e.clientX / window.innerWidth - 0.5;
    };
    const tick = (t: number) => {
      const dt = Math.min(t - last, 50);
      last = t;
      travelled += dt * 0.09 * flowRef.current;
      for (const p of paths) p.style.strokeDashoffset = String(-travelled * Number(p.dataset.flow));
      lean += (aim - lean) * Math.min(1, dt * 0.004);
      el.style.setProperty("--lean", lean.toFixed(4));
      el.style.setProperty("--scrolled", String(Math.round(window.scrollY)));
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    el.addEventListener("pointermove", onMove);
    return () => {
      el.removeEventListener("pointermove", onMove);
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const mw = (scheme.capacity * flow).toFixed(1);
  const q = (scheme.discharge * flow).toFixed(1);

  return (
    <section ref={root} className={css.hero}>
      <div className={cn("container-x", css.heroTop)}>
        <div>{children}</div>

        <div className={css.control}>
          <p className={css.output}>
            <span className={css.outputNumber}>{mw}</span> MW
          </p>
          <p className={css.outputNote}>from {q} m³ of water a second</p>
          <label htmlFor="intake-gate" className={css.gateLabel}>
            Move the intake gate
          </label>
          <input
            id="intake-gate"
            type="range"
            min={0}
            max={100}
            step={1}
            value={gate}
            onChange={(e) => setGate(Number(e.target.value))}
            aria-valuetext={`${gate}% open, ${mw} megawatts`}
            className={css.range}
            style={{ "--fill": `${gate}%` } as React.CSSProperties}
          />
          <div className={css.rangeEnds} aria-hidden="true">
            <span>Closed</span>
            <span>Fully open</span>
          </div>
        </div>
      </div>

      {/* The notes repeat what "Follow the water" says below, so they stay out of the accessibility tree with the drawing. */}
      <div className={cn(css.scene, css.onlyWide)} aria-hidden="true">
        <Drawing g={WIDE} flow={flow} scheme={scheme} hot={part?.station}>
          {PARTS.map((p) => (
            <rect
              key={p.station}
              x={p.box[0]}
              y={p.box[1]}
              width={p.box[2]}
              height={p.box[3]}
              className={css.hit}
              onPointerEnter={() => setPart(p)}
              onPointerLeave={() => setPart(null)}
              onClick={() => window.dispatchEvent(new CustomEvent(OPEN_STATION, { detail: p.station }))}
            />
          ))}
        </Drawing>
        {part && (
          <div key={part.station} className={css.note} data-align={part.align} style={{ left: `${(part.at[0] / WIDE.w) * 100}%`, bottom: `${(1 - part.at[1] / WIDE.h) * 100}%` }}>
            <strong>{stations[part.station].name}</strong>
            <p>{stations[part.station].text}</p>
            <p className={css.noteHint}>Click to follow the water here</p>
          </div>
        )}
      </div>
      <Drawing g={NARROW} flow={flow} scheme={scheme} className={css.onlyNarrow} />
    </section>
  );
}
