import Image from "next/image";
import { preload } from "react-dom";
import { img } from "@/lib/images";
import { DISTRICTS, MUNICIPALITIES, NEIGHBOURS, NEPAL, PROJECT_MUNICIPALITIES, RIVERS, TAPLEJUNG, project } from "./skyMap";
import { SkyFlightMotion } from "./SkyFlightMotion";
import css from "./sky.module.css";

/** Project site: centre of the project area given in the salient features (27°24′08″–27°26′52″N, 87°36′40″–87°37′15″E). */
export const SITE = project(87.616, 27.425);

/**
 * Places pinned on the map. The motion script keeps each one over its map position as the camera moves.
 * `w` is the range of view widths, in map units, in which the label shows (the camera zooms from 2,600 down to 22).
 */
const PLACES = [
  { id: "ktm", label: "Kathmandu", at: project(85.324, 27.717), kind: "city", w: "280,1800" },
  { id: "everest", label: "Everest 8,849 m", at: project(86.925, 27.988), kind: "peak", w: "280,1800" },
  { id: "kangch", label: "Kangchenjunga 8,586 m", at: project(88.147, 27.703), kind: "peak", w: "60,1800" },
  { id: "district", label: "Taplejung district", at: project(87.86, 27.5), kind: "area", w: "70,420" },
  { id: "meringden", label: "Meringden", at: project(87.535, 27.405), kind: "area", w: "22,75" },
  { id: "mikwakhola", label: "Mikwakhola", at: project(87.66, 27.53), kind: "area", w: "22,75" },
  { id: "site", label: "Mewa Khola Hydroelectric Project", at: SITE, kind: "site", w: "0,1800" },
] as const;

/** A cloud layer's background. Tiled at `size` px wide (smaller reads as further away), or stretched to cover. */
const cloud = (name: string, size?: number, position?: string): React.CSSProperties => ({
  backgroundImage: `url(${img(`sky/${name}.webp`)})`,
  ...(size ? { backgroundSize: `${size}px auto`, backgroundRepeat: "repeat", backgroundPosition: position } : {}),
});

/**
 * Home page opening: a flight from above the clouds over South Asia down to the project site in Taplejung.
 * The page scroll drives the flight, so scrolling forward plays it and scrolling back rewinds it.
 */
export function SkyFlight() {
  // The flight sets off as soon as the page is ready, so the opening clouds are fetched first.
  for (const name of ["real-clouds-1", "real-clouds-2"]) preload(img(`sky/${name}.webp`), { as: "image", fetchPriority: "high" });
  return (
    <SkyFlightMotion places={PLACES.map((p) => ({ id: p.id, at: p.at }))} site={SITE}>
      <div className={css.sky} aria-hidden="true">
        <svg className={css.map} data-map>
          <g data-camera>
            <path d={NEIGHBOURS} className={css.land} vectorEffect="non-scaling-stroke" />
            <path d={RIVERS} className={css.river} vectorEffect="non-scaling-stroke" />
            <path d={NEPAL} className={css.nepal} vectorEffect="non-scaling-stroke" />
            <path d={DISTRICTS} className={css.districts} vectorEffect="non-scaling-stroke" data-w="60,1000" />
            <path d={TAPLEJUNG} className={css.taplejung} vectorEffect="non-scaling-stroke" data-w="0,700" />
            <path d={PROJECT_MUNICIPALITIES} className={css.projectArea} vectorEffect="non-scaling-stroke" data-w="0,110" />
            <path d={MUNICIPALITIES} className={css.municipalities} vectorEffect="non-scaling-stroke" data-w="0,110" />
          </g>
        </svg>

        {PLACES.map((p) => (
          <div key={p.id} className={css.place} data-place={p.id} data-kind={p.kind} data-w={p.w}>
            <span className={css.dot} />
            <span className={css.placeLabel}>{p.label}</span>
          </div>
        ))}

        <div className={css.photo} data-photo>
          <Image src={img("powerhouse-penstock.jpg")} alt="" fill sizes="100vw" className="object-cover" />
        </div>

        {/* Seen from high up, the ground is darker and bluer; this lifts as the clouds part, so the white cloud tops stand out. */}
        <div className={css.haze} data-haze />

        {/* Real cumulus fields the flight starts above (NASA MODIS Terra true-colour imagery,
            public domain, cut out from the ocean behind them), then a fog bank it passes through
            before the site appears. */}
        <div className={css.clouds} data-clouds="high">
          <span style={cloud("real-clouds-2")} data-drift="-0.6" />
          <span style={cloud("real-clouds-1")} data-drift="1" />
        </div>
        <div className={css.clouds} data-clouds="low">
          <span style={cloud("cloud-b")} data-drift="1" />
          <span style={cloud("cloud-a")} data-drift="-1" />
        </div>
      </div>

      <div className={css.captions}>
        <div className="container-x">
          <div className={css.caption} data-caption="0,0.11">
            <p className={css.eyebrow}>Mewa Khola Hydroelectric Project</p>
            <h2 className={css.captionTitle}>Fly to the Mewa Khola</h2>
            <p>Scroll to descend through the clouds to the project site in Taplejung, eastern Nepal.</p>
          </div>
          <div className={css.caption} data-caption="0.19,0.36">
            <p className={css.eyebrow}>Nepal</p>
            <h2 className={css.captionTitle}>To the far east of the country</h2>
            <p>The project lies about 230 km east of Kathmandu as the crow flies.</p>
          </div>
          <div className={css.caption} data-caption="0.45,0.58">
            <p className={css.eyebrow}>Taplejung district</p>
            <h2 className={css.captionTitle}>Below Kangchenjunga</h2>
            <p>Southwest of the world’s third-highest mountain, the project spans the rural municipalities of Meringden and Mikwakhola.</p>
          </div>
          <div className={css.caption} data-caption="0.8,1.01">
            <p className={css.eyebrow}>27°25′N 87°37′E · Meringden and Mikwakhola</p>
            <h2 className={css.captionTitle}>Mewa Khola Hydroelectric Project</h2>
            <p>The penstock and powerhouse of the 50 MW run-of-river scheme.</p>
          </div>
        </div>
      </div>
    </SkyFlightMotion>
  );
}
