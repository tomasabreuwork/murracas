"use client";
import { useEffect, useRef, useState } from "react";
import { materials } from "@/content/site";
import { gsap, ScrollTrigger, MOTION_OK } from "@/lib/gsap";
import type { SteelScene } from "@/lib/steelScene";
import Chapter from "./Chapter";
import Picture from "./Picture";

/**
 * Capítulo "matéria-prima". A secção fica fixa enquanto se faz scroll e
 * um perfil metálico em 3D roda e transforma-se: ferro → aço → inox.
 * O Three.js só é carregado quando a secção se aproxima do ecrã.
 */
export default function Materials() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(0);
  const [mode, setMode] = useState<"3d" | "fallback" | "loading">("loading");
  const sceneRef = useRef<SteelScene | null>(null);
  const progressRef = useRef(0);

  // Carregamento preguiçoso da cena 3D
  useEffect(() => {
    const el = root.current!;
    let disposed = false;
    const io = new IntersectionObserver(
      async ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        try {
          const test = document.createElement("canvas");
          if (!test.getContext("webgl2") && !test.getContext("webgl")) throw new Error("sem webgl");
          const { createSteelScene } = await import("@/lib/steelScene");
          if (disposed || !canvas.current) return;
          const lowPower =
            window.matchMedia("(max-width: 767px)").matches || (navigator.hardwareConcurrency ?? 8) <= 4;
          sceneRef.current = createSteelScene(canvas.current, { lowPower });
          sceneRef.current.setProgress(progressRef.current);
          setMode("3d");
        } catch {
          setMode("fallback");
        }
      },
      { rootMargin: "60% 0px" },
    );
    io.observe(el);

    // só renderiza enquanto visível
    const vis = new IntersectionObserver(([e]) => sceneRef.current?.setActive(e.isIntersecting));
    vis.observe(el);

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      sceneRef.current?.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    return () => {
      disposed = true;
      io.disconnect();
      vis.disconnect();
      window.removeEventListener("pointermove", onPointer);
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  // Progresso do scroll → cena + material ativo
  useEffect(() => {
    const el = root.current!;
    const reduce = !window.matchMedia(MOTION_OK).matches;
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        const p = reduce ? 0.5 : self.progress;
        progressRef.current = p;
        sceneRef.current?.setProgress(p);
        setActive(Math.min(2, Math.floor(self.progress * 3)));
        el.style.setProperty("--p", String(self.progress));
      },
    });
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.from(el.querySelector(".m-stage"), {
        scale: 0.94,
        borderRadius: 32,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "top top", scrub: true },
      });
    });
    return () => {
      st.kill();
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={root}
      aria-labelledby="materiais-titulo"
      className="relative h-[280vh] bg-paper motion-reduce:h-auto lg:h-[320vh]"
    >
      <div className="m-stage grain sticky top-0 flex h-[100svh] flex-col overflow-hidden bg-charcoal text-wheat motion-reduce:relative motion-reduce:h-auto motion-reduce:min-h-[100svh]">
        {/* Canvas 3D */}
        <div className="absolute inset-0 lg:left-[30%]">
          <canvas
            ref={canvas}
            aria-hidden="true"
            className={`h-full w-full transition-opacity duration-1000 ${mode === "3d" ? "opacity-100" : "opacity-0"}`}
          />
          {mode === "fallback" && (
            <Picture name="forja-ferro-incandescente" alt="" sizes="70vw" className="absolute inset-0" imgClassName="warm-grade h-full w-full object-cover opacity-50" />
          )}
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_65%_55%,transparent_20%,var(--color-charcoal)_75%)]" />

        <div className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-1 flex-col justify-between px-5 pb-8 pt-24 sm:px-8 lg:justify-center lg:px-12 lg:pt-20">
          <div className="max-w-xl">
            <Chapter n={materials.chapter} label={materials.chapterLabel} tone="light" />
            <h2 id="materiais-titulo" className="display mt-6 text-[clamp(2.4rem,7.5vw,5.4rem)]">
              {materials.title}
            </h2>
          </div>

          <ol className="mt-auto grid gap-3 sm:grid-cols-3 lg:mt-14 lg:max-w-md lg:grid-cols-1 lg:gap-0">
            {materials.items.map((m, i) => (
              <li
                key={m.name}
                className={`relative border-t border-wheat/15 pt-4 transition-opacity duration-700 lg:py-6 ${
                  active === i ? "opacity-100" : "opacity-35 max-sm:hidden motion-reduce:opacity-100 motion-reduce:max-sm:block"
                }`}
                aria-current={active === i ? "step" : undefined}
              >
                <span
                  aria-hidden
                  className="absolute -top-px left-0 h-px bg-gold transition-[width] duration-300"
                  style={{
                    width: `calc(clamp(0, (var(--p, 0) * 3 - ${i}), 1) * 100%)`,
                  }}
                />
                <div className="flex items-baseline gap-4">
                  <span className="eyebrow text-gold">0{i + 1}</span>
                  <h3 className="display text-4xl lg:text-5xl">{m.name}</h3>
                </div>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-wheat/70 lg:pl-9">{m.text}</p>
              </li>
            ))}
          </ol>
        </div>

        <p className="absolute bottom-8 right-5 z-10 hidden text-[0.65rem] uppercase tracking-[0.2em] text-wheat/40 lg:right-12 lg:block">
          Modelo 3D · ferro, aço e inox
        </p>
      </div>
    </section>
  );
}
