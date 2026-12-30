import Image from "next/image";
import { cn } from "@/lib/utils";
import { img } from "@/lib/images";
import css from "./mosaic.module.css";

/** Project site photos shown as a 2-column, 3-row mosaic (Company Profile). */
export const SITE_MOSAIC = [
  { src: img("headworks-valley.jpg"), caption: "Headworks", alt: "The weir, intake and settling basins in the Mewa Khola valley", cls: "row-span-2" },
  { src: img("powerhouse-generators.jpg"), caption: "Generating units", alt: "The three generating units inside the powerhouse", cls: "" },
  { src: img("switchyard-transformers.jpg"), caption: "132 kV switchyard", alt: "Step-up transformers and the switchyard beside the powerhouse", cls: "" },
  { src: img("tunnel-lined.jpg"), caption: "Headrace tunnel", alt: "Concrete-lined section of the headrace tunnel", cls: "row-span-2" },
];

export function ImageMosaic({ className }: { className?: string }) {
  return (
    <div className={cn(css.mosaic, "grid h-[440px] grid-flow-col grid-cols-2 grid-rows-3 gap-3 md:h-[520px]", className)}>
      {SITE_MOSAIC.map((img) => (
        <figure
          key={img.src}
          className={cn(css.photo, "relative overflow-hidden rounded-[14px]", img.cls)}
        >
          <Image src={img.src} alt={img.alt} fill sizes="(min-width: 1024px) 320px, 50vw" className="object-cover" />
          <figcaption className={cn(css.caption, "absolute bottom-2.5 left-2.5 rounded-md bg-navy-900 px-2.5 pb-1 pt-1.5 text-sm font-medium leading-none text-white")}>
            {img.caption}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
