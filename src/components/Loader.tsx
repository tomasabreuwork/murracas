"use client";
import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";

export const INTRO_EVENT = "murracas:intro-done";

/** Corre `cb` quando o ecrã de carregamento termina (ou já terminou). */
export function onIntroDone(cb: () => void) {
  if (document.documentElement.dataset.intro === "done") {
    cb();
    return () => {};
  }
  window.addEventListener(INTRO_EVENT, cb, { once: true });
  return () => window.removeEventListener(INTRO_EVENT, cb);
}

const MIN_MS = 900; // tempo mínimo visível (evita um "piscar")
const MAX_MS = 6000; // nunca prende o visitante mais do que isto

/**
 * Ecrã de carregamento: "MURRAÇAS" e uma barra por baixo.
 * A barra acompanha o carregamento real (fontes, imagem/vídeo do hero e a página).
 */
export default function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [show, setShow] = useState(true);

  useEffect(() => {
    const el = root.current!;
    const html = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    html.style.overflow = "hidden";

    // Tarefas a aguardar
    const tasks: Promise<unknown>[] = [
      document.fonts?.ready ?? Promise.resolve(),
      document.readyState === "complete" ? Promise.resolve() : new Promise((r) => window.addEventListener("load", r, { once: true })),
    ];
    const heroImg = [...document.querySelectorAll<HTMLImageElement>("#inicio img")].find((i) => i.offsetParent !== null);
    if (heroImg && !heroImg.complete) {
      tasks.push(
        new Promise((r) => {
          heroImg.addEventListener("load", r, { once: true });
          heroImg.addEventListener("error", r, { once: true });
        }),
      );
    }

    let done = 0;
    let target = 0.08;
    let shown = 0;
    let raf = 0;
    let finished = false;
    tasks.forEach((t) => t.then(() => (done += 1)));

    const finish = () => {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(raf);
      const end = () => {
        html.style.overflow = "";
        window.__lenis?.start();
        html.dataset.intro = "done";
        window.dispatchEvent(new Event(INTRO_EVENT));
        setShow(false);
      };
      if (reduce) {
        gsap.to(el, { opacity: 0, duration: 0.3, onComplete: end });
        return;
      }
      gsap
        .timeline({ onComplete: end })
        .to(bar.current, { scaleX: 1, duration: 0.35, ease: "power2.out" })
        .to(el.querySelector(".ld-inner"), { opacity: 0, y: -12, duration: 0.45, ease: "power2.in" }, "+=0.1")
        .to(el, { clipPath: "inset(0 0 100% 0)", duration: 0.85, ease: "expo.inOut" }, "-=0.15");
    };

    const tick = () => {
      window.__lenis?.stop(); // sem scroll enquanto carrega
      const elapsed = performance.now() - start;
      // progresso real + um avanço lento para nunca parecer parado
      target = Math.max(target, (done / tasks.length) * 0.9, Math.min(0.85, elapsed / 4000));
      shown += (target - shown) * 0.12;
      if (bar.current) bar.current.style.transform = `scaleX(${shown})`;
      if ((done === tasks.length && elapsed > MIN_MS) || elapsed > MAX_MS) finish();
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      html.style.overflow = "";
    };
  }, []);

  if (!show) return null;
  return (
    <div
      ref={root}
      role="status"
      aria-label="A carregar"
      className="fixed inset-0 z-[100] grid place-items-center bg-charcoal text-wheat"
      style={{ clipPath: "inset(0 0 0 0)" }}
    >
      <div className="ld-inner flex flex-col items-center">
        <p className="display text-[clamp(2.6rem,11vw,5.5rem)] uppercase leading-none tracking-[0.02em]">MURRAÇAS</p>
        <span className="relative mt-6 block h-px w-40 overflow-hidden bg-wheat/15 sm:w-56">
          <span ref={bar} className="absolute inset-0 origin-left bg-gold" style={{ transform: "scaleX(0)" }} />
        </span>
      </div>
    </div>
  );
}
