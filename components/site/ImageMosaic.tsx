import Image from "next/image";
import { cn } from "@/lib/utils";

/** Project site photos shown as a 2-column, 3-row mosaic (Company Profile). */
export const SITE_MOSAIC = [
  { src: "/images/site4.jpg", caption: "Headworks Weir Basin", alt: "Headworks weir structure under construction", cls: "row-span-2" },
  { src: "/images/site1.jpg", caption: "Powerhouse Substructure", alt: "Powerhouse substructure works", cls: "" },
  { src: "/images/site3.jpg", caption: "Desander Chamber", alt: "Desander chambers beside the river", cls: "" },
  { src: "/images/wall.jpg", caption: "River Diversion Wall", alt: "Concrete diversion wall along the Mewa Khola", cls: "row-span-2" },
];

export function ImageMosaic({ className }: { className?: string }) {
  return (
    <div className={cn("grid h-[440px] grid-flow-col grid-cols-2 grid-rows-3 gap-3 md:h-[520px]", className)}>
      {SITE_MOSAIC.map((img) => (
        <figure
          key={img.src}
          className={cn("relative overflow-hidden rounded-[14px]", img.cls)}
        >
          <Image src={img.src} alt={img.alt} fill sizes="(min-width: 1024px) 320px, 50vw" className="object-cover" />
          <figcaption className="absolute bottom-2.5 left-2.5 rounded-md bg-navy-900 px-2.5 pb-1 pt-1.5 text-sm font-medium leading-none text-white">
            {img.caption}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
