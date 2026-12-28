/** Site photos live in Vercel Blob (uploaded once under images/), not in public/. */
export const IMAGE_BASE = "https://f0ezsjw4wzaawgxf.public.blob.vercel-storage.com/images";

/** Public URL of a site photo, e.g. img("headworks-valley.jpg"). */
export const img = (name: string) => `${IMAGE_BASE}/${name}`;
