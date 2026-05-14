"use client";

import { useState, useEffect, useCallback } from "react";

interface ImageLightboxProps {
  images: { src: string; alt: string }[];
  initialIndex?: number;
  trigger: React.ReactNode;
}

export function ImageLightbox({ images, initialIndex = 0, trigger }: ImageLightboxProps) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(initialIndex);

  const prev = useCallback(() => setIndex((i) => (i - 1 + images.length) % images.length), [images.length]);
  const next = useCallback(() => setIndex((i) => (i + 1) % images.length), [images.length]);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    document.addEventListener("keydown", handler);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handler);
      document.body.style.overflow = "";
    };
  }, [open, prev, next]);

  return (
    <>
      <div onClick={() => { setIndex(initialIndex); setOpen(true); }} className="cursor-pointer">
        {trigger}
      </div>

      {open && (
        <div className="fixed inset-0 z-[9999] bg-black flex flex-col">
          {/* Top bar */}
          <div className="flex items-center justify-between px-4 py-3 shrink-0">
            <span className="text-white/60 text-sm">
              {index + 1} / {images.length}
            </span>
            <button
              onClick={close}
              className="flex items-center justify-center h-10 w-10 rounded-full bg-white/10 text-white hover:bg-white/20 text-xl transition-colors"
            >
              ✕
            </button>
          </div>

          {/* Main image */}
          <div className="flex-1 flex items-center justify-center relative px-20">
            <button
              onClick={prev}
              className="absolute left-3 top-1/2 -translate-y-1/2 h-14 w-14 rounded-full bg-white/10 text-white hover:bg-white/20 text-2xl transition-colors flex items-center justify-center z-10"
            >
              ←
            </button>

            <img
              src={images[index]?.src}
              alt={images[index]?.alt ?? ""}
              className="max-h-full max-w-full object-contain select-none"
              style={{ maxHeight: "calc(100vh - 180px)" }}
            />

            <button
              onClick={next}
              className="absolute right-3 top-1/2 -translate-y-1/2 h-14 w-14 rounded-full bg-white/10 text-white hover:bg-white/20 text-2xl transition-colors flex items-center justify-center z-10"
            >
              →
            </button>
          </div>

          {/* Thumbnail strip */}
          <div className="flex justify-center gap-2 p-4 overflow-x-auto shrink-0">
            {images.map((img, i) => (
              <img
                key={i}
                src={img.src}
                alt={img.alt ?? ""}
                onClick={() => setIndex(i)}
                className={`h-16 w-16 object-cover rounded cursor-pointer border-2 transition-all flex-shrink-0 ${
                  i === index ? "border-brand-blue opacity-100 scale-110" : "border-white/20 opacity-50 hover:opacity-80"
                }`}
              />
            ))}
          </div>
        </div>
      )}
    </>
  );
}
