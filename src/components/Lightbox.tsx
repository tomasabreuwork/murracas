"use client";
import { useEffect, useRef, useState } from "react";
import type { ImageKey } from "@/content/site";
import Picture from "./Picture";

type Item = { image: ImageKey; title: string; alt: string; category: string };

/**
 * Visualização ampliada acessível: <dialog> nativo (foco preso, Esc fecha),
 * setas do teclado, swipe no telemóvel e devolução do foco ao fechar.
 */
export default function Lightbox({ items, startIndex, onClose }: { items: Item[]; startIndex: number; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState(Math.max(0, startIndex));
  const touch = useRef<number | null>(null);
  const it = items[i];

  useEffect(() => {
    const d = ref.current!;
    const opener = document.activeElement as HTMLElement | null;
    d.showModal();
    window.__lenis?.stop();
    document.body.style.overflow = "hidden";
    const onCancel = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    d.addEventListener("cancel", onCancel);
    return () => {
      d.removeEventListener("cancel", onCancel);
      document.body.style.overflow = "";
      window.__lenis?.start();
      opener?.focus({ preventScroll: true });
    };
  }, [onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setI((v) => (v + 1) % items.length);
      if (e.key === "ArrowLeft") setI((v) => (v - 1 + items.length) % items.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [items.length]);

  const prev = () => setI((v) => (v - 1 + items.length) % items.length);
  const next = () => setI((v) => (v + 1) % items.length);

  return (
    <dialog
      ref={ref}
      aria-label={`${it.title} — ${i + 1} de ${items.length}`}
      className="m-0 h-[100dvh] max-h-none w-screen max-w-none bg-ink/97 p-0 text-wheat backdrop:bg-ink/80 open:animate-[lb-in_.5s_cubic-bezier(.16,1,.3,1)]"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
        touch.current = null;
      }}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between px-5 py-4 sm:px-8">
          <p className="eyebrow text-wheat/60 tabular-nums">
            {String(i + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
          </p>
          <button type="button" onClick={onClose} className="grid h-12 w-12 place-items-center rounded-full border border-wheat/25 text-xl transition-colors hover:border-gold hover:text-gold" aria-label="Fechar">
            ✕
          </button>
        </div>

        <figure className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20">
          <Picture key={it.image} name={it.image} alt={it.alt} sizes="100vw" className="contents" imgClassName="h-auto max-h-full w-auto max-w-full animate-[lb-img_.7s_cubic-bezier(.16,1,.3,1)] object-contain" />
          <button type="button" onClick={prev} aria-label="Imagem anterior" className="absolute left-3 top-1/2 hidden h-14 w-14 -translate-y-1/2 place-items-center rounded-full border border-wheat/25 bg-ink/50 transition-colors hover:border-gold hover:text-gold sm:grid">
            ←
          </button>
          <button type="button" onClick={next} aria-label="Imagem seguinte" className="absolute right-3 top-1/2 hidden h-14 w-14 -translate-y-1/2 place-items-center rounded-full border border-wheat/25 bg-ink/50 transition-colors hover:border-gold hover:text-gold sm:grid">
            →
          </button>
        </figure>

        <div className="flex items-end justify-between gap-4 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 sm:px-8">
          <div>
            <p className="eyebrow text-gold">{it.category}</p>
            <p className="display mt-1 text-3xl">{it.title}</p>
            <p className="mt-1 text-xs text-wheat/45">Imagem ilustrativa</p>
          </div>
          <div className="flex gap-2 sm:hidden">
            <button type="button" onClick={prev} aria-label="Imagem anterior" className="grid h-12 w-12 place-items-center rounded-full border border-wheat/25">
              ←
            </button>
            <button type="button" onClick={next} aria-label="Imagem seguinte" className="grid h-12 w-12 place-items-center rounded-full border border-wheat/25">
              →
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
