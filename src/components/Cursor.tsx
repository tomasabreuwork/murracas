"use client";
import { useEffect, useRef } from "react";

/**
 * Anel que segue o rato (só desktop com rato fino e sem "reduced motion").
 * O cursor nativo mantém-se — o anel é só um reforço visual.
 * Elementos com [data-cursor="texto"] mostram uma etiqueta.
 */
export default function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!mq.matches || !ring.current) return;
    const el = ring.current;
    let x = -100, y = -100, cx = -100, cy = -100, raf = 0, scale = 1, s = 1;

    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      el.style.opacity = "1";
      const t = (e.target as HTMLElement).closest<HTMLElement>("a, button, [data-cursor], label, select, input, textarea");
      const text = t?.dataset.cursor;
      if (text) {
        scale = 2.6;
        label.current!.textContent = text;
        el.dataset.mode = "label";
      } else if (t) {
        scale = 1.7;
        el.dataset.mode = "hover";
      } else {
        scale = 1;
        el.dataset.mode = "";
      }
    };
    const leave = () => (el.style.opacity = "0");
    const loop = () => {
      cx += (x - cx) * 0.2;
      cy += (y - cy) * 0.2;
      s += (scale - s) * 0.18;
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%) scale(${s})`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div
      ref={ring}
      aria-hidden="true"
      className="group pointer-events-none fixed left-0 top-0 z-[90] hidden h-9 w-9 rounded-full border border-gold opacity-0 mix-blend-difference transition-[opacity,background-color,border-color] duration-300 data-[mode=label]:border-transparent data-[mode=label]:bg-gold data-[mode=label]:mix-blend-normal [@media(pointer:fine)]:block"
    >
      <span
        ref={label}
        className="absolute inset-0 grid place-items-center text-[0.3rem] font-semibold uppercase tracking-[0.15em] text-charcoal opacity-0 group-data-[mode=label]:opacity-100"
      />
    </div>
  );
}
