import css from "./pages.module.css";

export type Scene = "village" | "grid" | "plant" | "quiet";

const GROUND = "M0 96 C160 78 260 22 420 34 C560 46 600 120 760 122 L1010 122 C1110 120 1210 62 1440 30";
const HOMES: [number, number][] = [[690, 112], [752, 122], [838, 122], [884, 122], [968, 122], [1040, 119]];
const TOWERS: [number, number][] = [[560, 78], [740, 121], [930, 122], [1130, 104]];
const H = 92;

const tower = ([x, y]: [number, number]) => `M${x - 11} ${y + 6} L${x} ${y - H} L${x + 11} ${y + 6} M${x - 18} ${y - H + 30} H${x + 18} M${x - 13} ${y - H + 16} H${x + 13} M${x - 7} ${y - 34} L${x + 9} ${y - 2} M${x + 7} ${y - 34} L${x - 9} ${y - 2}`;
const WIRE = [...TOWERS, [1480, 20] as [number, number]]
  .map(([x, y], i, all) => {
    if (i === 0) return `M${x} ${y - H + 30}`;
    const [px, py] = all[i - 1];
    return `Q${(px + x) / 2} ${Math.max(py, y) - H + 48} ${x} ${y - H + 30}`;
  })
  .join(" ");

/** The ground line under every page title. The same water runs through it on each page; `scene` sets what stands on top. */
export function Terrain({ scene }: { scene: Scene }) {
  return (
    <svg viewBox="0 0 1440 240" preserveAspectRatio="xMidYMax slice" className={css.terrain} aria-hidden="true">
      <path d="M0 40 C120 -20 220 -60 360 -50 C520 -40 600 30 760 -30 C900 -84 980 -190 1120 -190 C1260 -190 1330 -110 1440 -130 V200 H0 Z" className={css.far} />
      <path d="M0 80 C160 20 260 -20 400 0 C560 24 640 70 800 30 C960 -10 1060 -80 1200 -70 C1310 -62 1370 -20 1440 -40 V220 H0 Z" className={css.near} />

      {scene === "grid" && (
        <>
          <path d={TOWERS.map(tower).join(" ")} className={css.line} />
          <path d={WIRE} className={css.line} />
          <path d={WIRE} className={css.current} />
        </>
      )}
      {scene === "village" &&
        HOMES.map(([x, y]) => (
          <g key={x}>
            <path d={`M${x - 17} ${y + 8} V${y - 17} L${x} ${y - 31} L${x + 17} ${y - 17} V${y + 8} Z`} className={css.rock} />
            <rect x={x - 6} y={y - 15} width="12" height="11" className={css.lit} />
          </g>
        ))}
      {scene === "plant" && (
        <>
          <path d="M800 124 V74 H794 L865 54 L936 74 H930 V124 Z" className={css.white} />
          {[812, 835, 858, 881, 904].map((x) => (
            <rect key={x} x={x} y="86" width="14" height="22" className={css.lit} />
          ))}
        </>
      )}

      <path d={`${GROUND} V242 H0 Z`} className={css.rock} />
      {[44, 88, 132].map((dy) => (
        <path key={dy} d={GROUND} transform={`translate(0 ${dy})`} className={css.strata} />
      ))}
      {[css.bore, css.water, css.streaks].map((c) => (
        <path key={c} d="M-20 168 C300 172 520 186 760 188 S1200 196 1460 200" className={c} />
      ))}
    </svg>
  );
}
