"use client";
import { useEffect, useRef } from "react";
import { difference } from "@/content/site";
import { gsap, MOTION_OK } from "@/lib/gsap";
import Chapter from "./Chapter";

/** Desenho técnico de uma secção de viga em I que se "traça" com o scroll. */
function BeamDrawing() {
  return (
    <svg viewBox="0 0 320 360" className="h-full w-full" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.4" className="d-path">
        <path d="M60 40h200v34h-86v212h86v34H60v-34h86V74H60z" />
      </g>
      <g stroke="currentColor" strokeWidth=".8" opacity=".55" className="d-path">
        <path d="M40 40v280M34 40h12M34 320h12" />
        <path d="M60 352h200M60 346v12M260 346v12" />
        <path d="M146 180h28M160 166v28" />
        <path d="M280 40v34M274 40h12M274 74h12" />
        <circle cx="160" cy="180" r="70" strokeDasharray="3 6" />
      </g>
      <g fill="currentColor" className="d-text" fontFamily="var(--font-body)" fontSize="10" letterSpacing="1.5">
        <text x="20" y="184" transform="rotate(-90 20 184)" textAnchor="middle">H 280</text>
        <text x="160" y="348" textAnchor="middle">B 200</text>
        <text x="292" y="61">tf 34</text>
      </g>
    </svg>
  );
}

export default function Difference() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current!;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      // Frase revelada palavra a palavra, sincronizada com o scroll
      gsap.fromTo(
        el.querySelectorAll(".d-word"),
        { opacity: 0.14 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: "none",
          scrollTrigger: { trigger: el.querySelector(".d-statement"), start: "top 80%", end: "bottom 45%", scrub: true },
        },
      );
      // Desenho técnico a traçar-se
      el.querySelectorAll<SVGGeometryElement>(".d-path path, .d-path circle").forEach((p) => {
        const len = p.getTotalLength();
        gsap.fromTo(
          p,
          { strokeDasharray: len, strokeDashoffset: len },
          { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: el.querySelector(".d-drawing"), start: "top 85%", end: "bottom 40%", scrub: true } },
        );
      });
      gsap.from(el.querySelectorAll(".d-text text"), {
        opacity: 0,
        stagger: 0.15,
        scrollTrigger: { trigger: el.querySelector(".d-drawing"), start: "center 60%", once: true },
      });
      gsap.to(el.querySelector(".d-drawing"), {
        rotate: 8,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
      });
    });
    return () => mm.revert();
  }, []);

  const words = difference.statement.split(" ");

  return (
    <section ref={root} aria-labelledby="dif-titulo" className="relative overflow-hidden bg-wheat py-24 text-charcoal sm:py-32 lg:py-44">
      <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-12">
        <Chapter n={difference.chapter} label={difference.chapterLabel} />

        <div className="relative mt-10 grid gap-12 lg:grid-cols-12">
          <h2 id="dif-titulo" className="d-statement display relative z-10 text-[clamp(2.9rem,9.5vw,8.8rem)] lg:col-span-10">
            {words.map((w, i) => (
              <span key={i} className={`d-word ${i >= 4 ? "italic text-earth" : ""}`}>
                {w}{" "}
              </span>
            ))}
          </h2>
          <div className="d-drawing pointer-events-none absolute z-0 opacity-60 -right-24 top-[62%] hidden h-[26rem] w-[23rem] -translate-y-1/2 text-earth/70 lg:block xl:-right-4">
            <BeamDrawing />
          </div>
        </div>

        <ol className="mt-20 grid border-t border-charcoal/20 sm:grid-cols-2 lg:mt-28 lg:grid-cols-5">
          {difference.points.map((p, i) => (
            <li
              key={p.title}
              data-reveal
              className="group border-b border-charcoal/20 py-8 sm:pr-8 lg:border-b-0 lg:border-r lg:px-6 lg:py-10 lg:first:pl-0 lg:last:border-r-0"
            >
              <span className="eyebrow text-earth">0{i + 1}</span>
              <h3 className="mt-4 text-xl font-semibold leading-snug tracking-tight">{p.title}</h3>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-charcoal/70">{p.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
