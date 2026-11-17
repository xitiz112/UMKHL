"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { youtubeId } from "@/lib/utils";

type Item = { id: string; type: "IMAGE" | "VIDEO"; url: string; caption: string | null };

export function GalleryGrid({ items }: { items: Item[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);

  const go = useCallback((dir: 1 | -1) => setIndex((i) => (i === null ? i : (i + dir + items.length) % items.length)), [items.length]);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (index !== null && !d.open) d.showModal();
    if (index === null && d.open) d.close();
  }, [index]);

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, go]);

  const current = index !== null ? items[index] : null;
  const thumb = (it: Item) => (it.type === "VIDEO" ? `https://i.ytimg.com/vi/${youtubeId(it.url)}/hqdefault.jpg` : it.url);

  return (
    <>
      <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        {items.map((it, i) => (
          <li key={it.id} className="mb-4 break-inside-avoid">
            <button type="button" onClick={() => setIndex(i)} className="group relative block w-full overflow-hidden rounded-xl bg-surface" aria-label={`Open ${it.type === "VIDEO" ? "video" : "photo"}${it.caption ? `: ${it.caption}` : ""}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={thumb(it)} alt={it.caption ?? ""} loading="lazy" className="w-full transition-transform duration-500 group-hover:scale-[1.03]" />
              {it.type === "VIDEO" && (
                <span className="absolute inset-0 grid place-items-center bg-navy-950/30">
                  <span className="grid size-14 place-items-center rounded-full bg-white/95 text-navy-900"><Play className="ml-0.5 size-5" fill="currentColor" /></span>
                </span>
              )}
              {it.caption && <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/80 to-transparent p-4 pt-10 text-left text-sm text-white opacity-0 transition-opacity group-hover:opacity-100">{it.caption}</span>}
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        onClose={() => setIndex(null)}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-navy-950/95 p-0 text-white backdrop:bg-transparent"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}
      >
        {current && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between p-4 text-sm text-white/70">
              <span>{(index ?? 0) + 1} / {items.length}</span>
              <button type="button" onClick={() => setIndex(null)} aria-label="Close" className="grid size-10 place-items-center rounded-full hover:bg-white/10"><X className="size-5" /></button>
            </div>
            <div className="relative flex flex-1 items-center justify-center px-4 md:px-20">
              {current.type === "VIDEO" ? (
                <iframe className="aspect-video w-full max-w-5xl rounded-xl" src={`https://www.youtube-nocookie.com/embed/${youtubeId(current.url)}?autoplay=1`} title={current.caption ?? "Video"} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
              ) : (
                <div className="relative h-full max-h-[78vh] w-full">
                  <Image src={current.url} alt={current.caption ?? ""} fill sizes="100vw" className="object-contain" />
                </div>
              )}
              {items.length > 1 && (
                <>
                  <button type="button" onClick={() => go(-1)} aria-label="Previous" className="absolute left-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 hover:bg-white/20 md:left-6"><ChevronLeft className="size-5" /></button>
                  <button type="button" onClick={() => go(1)} aria-label="Next" className="absolute right-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 hover:bg-white/20 md:right-6"><ChevronRight className="size-5" /></button>
                </>
              )}
            </div>
            <p className="min-h-16 p-4 text-center text-sm text-white/80">{current.caption}</p>
          </div>
        )}
      </dialog>
    </>
  );
}
