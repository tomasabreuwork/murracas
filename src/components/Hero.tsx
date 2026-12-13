"use client";
import { useEffect, useRef } from "react";
import { hero, company } from "@/content/site";
import { gsap, MOTION_OK } from "@/lib/gsap";
import Picture from "./Picture";
import Sparks from "./Sparks";
import { scrollToTarget } from "./MotionProvider";
import { onIntroDone } from "./Loader";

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
      // 1) o nome surge letra a letra; 2) ~2 s depois, a frase
      const tl = gsap.timeline({ paused: true });
      off = onIntroDone(() => tl.play());
      tl.fromTo(el.querySelector(".h-media"), { scale: 1.18 }, { scale: 1.05, duration: 2.6, ease: "expo.out" }, 0)
        .to(el.querySelectorAll(".h-char"), { y: 0, duration: 1.3, stagger: 0.06 }, 0.15)
        .fromTo(el.querySelector(".h-rule"), { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: "expo.inOut" }, 0.9)
        .to(el.querySelectorAll(".h-phrase"), { opacity: 1, y: 0, duration: 1.4, stagger: 0.15 }, 2.1)
        .to(el.querySelectorAll(".h-fade"), { opacity: 1, duration: 1 }, 2.6);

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

  const [before, after] = hero.phrase.split(hero.italicWord);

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

      {/* Sombras para legibilidade do título ao centro */}
      <div aria-hidden className="absolute inset-0 bg-ink/45" />
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(31_27_23/0.75)_0%,rgb(31_27_23/0.25)_60%,transparent_100%)]" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink to-transparent" />

      <div className="hidden md:block">
        <Sparks ox={0.66} oy={0.6} density={0.9} />
      </div>

      <div className="h-content relative z-10 mx-auto flex w-full max-w-[1600px] flex-1 flex-col items-center justify-center px-5 py-28 text-center sm:px-8">
        <h1 className="display overflow-hidden pb-[0.06em] text-[clamp(2.8rem,13.5vw,12rem)] uppercase leading-[0.9] tracking-[0.01em] text-wheat">
          <span className="sr-only">{company.name}</span>
          <span aria-hidden className="flex">
            {company.name.split("").map((c, i) => (
              <span key={i} className="h-char inline-block">
                {c}
              </span>
            ))}
          </span>
        </h1>
        <span aria-hidden className="h-rule mt-5 block h-px w-24 origin-center bg-gold sm:w-32" />

        <p className="display mt-6 max-w-[22ch] text-[clamp(1.7rem,6.2vw,3.4rem)] leading-[1.05] text-wheat/95">
          <span className="h-phrase inline-block">{before.trim()}</span>{" "}
          <em className="h-phrase inline-block text-gold">{hero.italicWord}</em>{" "}
          <span className="h-phrase inline-block">{after.trim()}</span>
        </p>

        <a
          href="#contacto"
          onClick={(e) => {
            e.preventDefault();
            scrollToTarget("#contacto");
          }}
          className="h-fade btn btn-ghost-light mt-10"
        >
          Pedir orçamento
        </a>
      </div>

      {/* Indicação de scroll */}
      <button
        type="button"
        onClick={() => scrollToTarget("#sobre")}
        className="h-fade absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-3 text-wheat/70 transition-colors hover:text-wheat"
        aria-label="Descer para a secção seguinte"
      >
        <span className="relative block h-12 w-px overflow-hidden bg-wheat/20">
          <span className="absolute inset-0 bg-gold motion-safe:animate-[scroll-cue_2.2s_cubic-bezier(0.76,0,0.24,1)_infinite]" />
        </span>
      </button>

      <p className="absolute right-5 top-24 z-10 hidden text-[0.65rem] uppercase tracking-[0.2em] text-wheat/40 md:block lg:right-12">
        Imagem ilustrativa
      </p>
    </section>
  );
}
