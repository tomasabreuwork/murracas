"use client";
import { useEffect, useRef } from "react";
import { hero } from "@/content/site";
import { gsap, MOTION_OK } from "@/lib/gsap";
import Picture from "./Picture";
import Sparks from "./Sparks";
import { onIntroDone } from "./Loader";
import { scrollToTarget } from "./MotionProvider";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  // Vídeo só em ecrãs pequenos: a fonte só é definida aí (não pesa no desktop).
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const mq = window.matchMedia("(max-width: 767px)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const load = () => {
      if (!mq.matches || v.src || saveData) return;
      v.src = `${BASE}/video/hero-mobile.mp4`;
      if (!reduce) v.play().catch(() => {});
    };
    load();
    mq.addEventListener("change", load);
    // pausar quando sai do ecrã para poupar bateria
    const io = new IntersectionObserver(([e]) => {
      if (!v.src || reduce) return;
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(v);
    return () => {
      mq.removeEventListener("change", load);
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    const el = root.current!;
    const mm = gsap.matchMedia();
    let off = () => {};
    mm.add(MOTION_OK, () => {
      gsap.set(el.querySelectorAll(".h-line > span"), { y: 0, yPercent: 110 });
      gsap.set(el.querySelectorAll(".h-fade"), { opacity: 0, y: 20 });
      gsap.set(el.querySelector(".h-media"), { scale: 1.18 });

      off = onIntroDone(() => {
        const tl = gsap.timeline();
        tl.to(el.querySelector(".h-media"), { scale: 1.06, duration: 2.4, ease: "expo.out" })
          .to(el.querySelectorAll(".h-line > span"), { yPercent: 0, duration: 1.4, stagger: 0.1 }, 0.1)
          .to(el.querySelectorAll(".h-fade"), { opacity: 1, y: 0, duration: 1.2, stagger: 0.08 }, 0.6);
      });

      // Parallax ao sair
      gsap.to(el.querySelector(".h-parallax"), {
        yPercent: 22,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
      });
      gsap.to(el.querySelector(".h-content"), {
        yPercent: -18,
        opacity: 0.1,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
      });
    });
    return () => {
      off();
      mm.revert();
    };
  }, []);

  return (
    <section
      id="inicio"
      ref={root}
      aria-label="Apresentação"
      className="grain relative flex min-h-[100svh] flex-col overflow-hidden bg-ink text-wheat"
    >
      <div className="h-parallax absolute inset-0 will-change-transform">
        <div className="h-media absolute inset-0">
          {/* Desktop/tablet: fotografia */}
          <Picture
            name={hero.imageDesktop}
            alt=""
            sizes="100vw"
            priority
            className="absolute inset-0 hidden md:block"
            imgClassName="warm-grade h-full w-full object-cover object-[60%_center]"
          />
          {/* Telemóvel: vídeo real de trabalho em inox */}
          <video
            ref={video}
            className="absolute inset-0 h-full w-full object-cover md:hidden"
            muted
            loop
            playsInline
            preload="none"
            poster={`${BASE}/video/hero-mobile-poster.webp`}
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Sombras para legibilidade */}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-ink/60 md:bg-gradient-to-r md:from-ink/95 md:via-ink/55 md:to-ink/10" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink to-transparent" />

      <div className="hidden md:block">
        <Sparks ox={0.66} oy={0.6} density={0.9} />
      </div>

      <div className="h-content relative z-10 mx-auto flex w-full max-w-[1600px] flex-1 flex-col justify-end px-5 pb-28 pt-32 sm:px-8 md:justify-center md:pb-24 lg:px-12">
        <p className="h-fade eyebrow mb-6 flex items-center gap-3 text-gold">
          <span className="h-px w-8 bg-gold" /> {hero.eyebrow}
        </p>

        <h1 className="display max-w-[14ch] text-[clamp(3.1rem,13.5vw,9.5rem)] text-wheat md:text-[clamp(4.5rem,8.4vw,9.5rem)]">
          {hero.titleLines.map((line) => (
            <span key={line} className="h-line block overflow-hidden pb-[0.08em]">
              <span className="block">
                {line.split(" ").map((w, i, arr) =>
                  w === hero.italicWord ? (
                    <em key={i} className="text-gold">
                      {w}
                      {i < arr.length - 1 ? " " : ""}
                    </em>
                  ) : (
                    <span key={i}>
                      {w}
                      {i < arr.length - 1 ? " " : ""}
                    </span>
                  ),
                )}
              </span>
            </span>
          ))}
        </h1>

        <p className="h-fade mt-7 max-w-[34rem] text-[1.02rem] leading-relaxed text-wheat/80 md:text-lg">{hero.subtitle}</p>

        <div className="h-fade mt-9 flex flex-col gap-3 xs:flex-row">
          <a
            href="#trabalhos"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget("#trabalhos");
            }}
            className="btn btn-gold"
          >
            Explorar trabalhos <span className="arrow" aria-hidden>→</span>
          </a>
          <a
            href="#contacto"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget("#contacto");
            }}
            className="btn btn-ghost-light"
          >
            Pedir orçamento
          </a>
        </div>
      </div>

      {/* Rodapé do hero */}
      <div className="h-fade absolute inset-x-0 bottom-0 z-10 mx-auto flex max-w-[1600px] items-end justify-between px-5 pb-7 sm:px-8 lg:px-12">
        <p className="eyebrow text-wheat/60">
          Ferro <span className="text-gold">·</span> Aço <span className="text-gold">·</span> Inox
        </p>
        <button
          type="button"
          onClick={() => scrollToTarget("#sobre")}
          className="group flex items-center gap-3 text-wheat/70 transition-colors hover:text-wheat"
          aria-label="Descer para a secção seguinte"
        >
          <span className="eyebrow hidden sm:inline">Descer</span>
          <span className="relative block h-12 w-px overflow-hidden bg-wheat/20">
            <span className="absolute inset-0 bg-gold motion-safe:animate-[scroll-cue_2.2s_cubic-bezier(0.76,0,0.24,1)_infinite]" />
          </span>
        </button>
      </div>

      <p className="absolute right-5 top-24 z-10 hidden text-[0.65rem] uppercase tracking-[0.2em] text-wheat/40 md:block lg:right-12">
        Imagem ilustrativa
      </p>
    </section>
  );
}
