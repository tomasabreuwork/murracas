"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, SplitText, MOTION_OK } from "@/lib/gsap";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

/** Desloca suavemente até um destino (âncora ou número), com ou sem Lenis. */
export function scrollToTarget(target: string | number) {
  const lenis = window.__lenis;
  if (lenis) {
    lenis.scrollTo(target, { offset: 0, duration: 1.4 });
    return;
  }
  if (typeof target === "number") window.scrollTo({ top: target });
  else document.querySelector(target)?.scrollIntoView();
}

/**
 * Scroll suave (só em desktop com rato) + revelações globais.
 * - [data-reveal]       → sobe e aparece ao entrar no ecrã
 * - [data-split]        → título revelado linha a linha
 * Com "reduced motion" nada disto corre e o conteúdo fica visível.
 */
export default function MotionProvider() {
  useEffect(() => {
    const root = document.documentElement;
    const reduce = !window.matchMedia(MOTION_OK).matches;
    if (reduce) {
      root.classList.remove("motion-ok");
      return;
    }

    root.classList.add("motion-ready");
    let lenis: Lenis | undefined;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (fine) {
      lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, anchors: { offset: 0 } });
      window.__lenis = lenis;
      lenis.scrollTo(0, { immediate: true, force: true });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (t: number) => lenis!.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    const ctx = gsap.context(() => {
      // Títulos linha a linha
      document.querySelectorAll<HTMLElement>("[data-split]").forEach((el) => {
        const split = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "split-line" });
        gsap.set(el, { visibility: "visible" });
        gsap.from(split.lines, {
          yPercent: 110,
          duration: 1.3,
          stagger: 0.09,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      // Blocos genéricos
      ScrollTrigger.batch("[data-reveal]", {
        start: "top 90%",
        once: true,
        onEnter: (els) =>
          gsap.to(els, { opacity: 1, y: 0, duration: 1.2, stagger: 0.08, overwrite: true }),
      });
    });

    // Recalcular depois de fontes/imagens
    const refresh = () => ScrollTrigger.refresh();
    ScrollTrigger.clearScrollMemory("manual");
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);

    return () => {
      ctx.revert();
      window.removeEventListener("load", refresh);
      lenis?.destroy();
      delete window.__lenis;
    };
  }, []);

  return null;
}
