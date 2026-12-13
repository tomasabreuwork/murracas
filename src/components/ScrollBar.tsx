"use client";
import { useEffect, useRef } from "react";

/**
 * Barra de scroll personalizada (substitui a do sistema, que fica oculta no CSS).
 * - Polegar dourado proporcional à página, sempre a indicar o progresso
 * - Engrossa ao passar o rato e pode ser arrastada
 * - Clicar na calha salta para esse ponto
 * Só aparece com rato (em ecrãs táteis o scroll é feito com o dedo).
 */
export default function ScrollBar() {
  const track = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const t = track.current!, th = thumb.current!;
    let raf = 0, idle = 0, dragging = false, startY = 0, startScroll = 0;

    const metrics = () => {
      const doc = document.documentElement.scrollHeight;
      const view = window.innerHeight;
      const h = Math.max(48, (view / doc) * t.clientHeight);
      return { doc, view, h, max: doc - view, room: t.clientHeight - h };
    };

    const update = () => {
      const { h, max, room } = metrics();
      const p = max > 0 ? window.scrollY / max : 0;
      th.style.height = `${h}px`;
      th.style.transform = `translate3d(0, ${p * room}px, 0)`;
      t.dataset.active = "true";
      clearTimeout(idle);
      idle = window.setTimeout(() => !dragging && (t.dataset.active = "false"), 1200);
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };

    const scrollTo = (y: number, immediate = false) => {
      const lenis = window.__lenis;
      if (lenis) lenis.scrollTo(y, { immediate });
      else window.scrollTo({ top: y, behavior: immediate ? "instant" : "smooth" });
    };

    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      e.preventDefault();
      const { max, room, h } = metrics();
      if (e.target === th) {
        dragging = true;
        startY = e.clientY;
        startScroll = window.scrollY;
        t.dataset.drag = "true";
        t.setPointerCapture(e.pointerId);
      } else {
        // clique na calha: centrar o polegar nesse ponto
        const r = t.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (e.clientY - r.top - h / 2) / room));
        scrollTo(p * max);
      }
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const { max, room } = metrics();
      scrollTo(startScroll + ((e.clientY - startY) / room) * max, true);
    };
    const up = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      t.dataset.drag = "false";
      t.releasePointerCapture(e.pointerId);
      onScroll();
    };

    t.addEventListener("pointerdown", down);
    t.addEventListener("pointermove", move);
    t.addEventListener("pointerup", up);
    t.addEventListener("pointercancel", up);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const ro = new ResizeObserver(onScroll);
    ro.observe(document.body);
    update();

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(idle);
      ro.disconnect();
      t.removeEventListener("pointerdown", down);
      t.removeEventListener("pointermove", move);
      t.removeEventListener("pointerup", up);
      t.removeEventListener("pointercancel", up);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      ref={track}
      aria-hidden="true"
      data-active="false"
      className="group fixed inset-y-2 right-0 z-[70] hidden w-4 cursor-pointer select-none [@media(pointer:fine)]:block"
    >
      {/* calha */}
      <div className="absolute inset-y-0 right-1.5 w-px bg-wheat/0 transition-colors duration-500 group-hover:bg-earth/30 group-data-[active=true]:bg-earth/20" />
      {/* polegar */}
      <div
        ref={thumb}
        className="absolute right-1 top-0 w-[3px] rounded-full bg-gold opacity-50 transition-[width,right,opacity] duration-300 will-change-transform group-hover:right-[3px] group-hover:w-[7px] group-hover:opacity-100 group-data-[active=true]:opacity-90 group-data-[drag=true]:right-[3px] group-data-[drag=true]:w-[7px] group-data-[drag=true]:opacity-100"
        style={{ boxShadow: "0 0 0 1px rgb(47 42 36 / 0.35)" }}
      />
    </div>
  );
}
