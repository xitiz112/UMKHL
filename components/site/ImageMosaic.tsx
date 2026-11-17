import Image from "next/image";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

/** Project site photos shown as a 2-column, 3-row mosaic (home page and Company Profile). */
export const SITE_MOSAIC = [
  { src: "/images/site4.jpg", caption: "Headworks Weir Basin", alt: "Headworks weir structure under construction", cls: "row-span-2" },
  { src: "/images/site1.jpg", caption: "Powerhouse Substructure", alt: "Powerhouse substructure works", cls: "" },
  { src: "/images/site3.jpg", caption: "Desander Chamber", alt: "Desander chambers beside the river", cls: "" },
  { src: "/images/wall.jpg", caption: "River Diversion Wall", alt: "Concrete diversion wall along the Mewa Khola", cls: "row-span-2" },
];

export function ImageMosaic({ className, delay = 120, elevated = false }: { className?: string; delay?: number; elevated?: boolean }) {
  return (
    <Reveal delay={delay} className={cn("grid h-[440px] grid-flow-col grid-cols-2 grid-rows-3 gap-3 md:h-[520px]", className)}>
      {SITE_MOSAIC.map((img) => (
        <figure
          key={img.src}
          className={cn(
            "relative overflow-hidden rounded-xl",
            elevated && "shadow-card transition-[box-shadow,translate] duration-300 hover:-translate-y-0.5 hover:shadow-card-hover motion-reduce:hover:translate-y-0",
            img.cls,
          )}
        >
          <Image src={img.src} alt={img.alt} fill sizes="(min-width: 1024px) 320px, 50vw" className="object-cover" />
          <figcaption className="absolute bottom-2.5 left-2.5 rounded bg-navy-950/75 px-2 py-1 font-mono text-[0.58rem] uppercase tracking-wider text-white backdrop-blur-sm">
            {img.caption}
          </figcaption>
        </figure>
      ))}
    </Reveal>
  );
}
