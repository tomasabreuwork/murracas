"use client";
import { useEffect, useRef } from "react";
import { intro } from "@/content/site";
import { gsap, MOTION_OK } from "@/lib/gsap";
import Picture from "./Picture";
import Chapter from "./Chapter";

export default function Intro() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      // cada imagem desloca-se a uma velocidade diferente (profundidade)
      root.current!.querySelectorAll<HTMLElement>("[data-speed]").forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: Number(el.dataset.speed) * 1 },
          {
            yPercent: Number(el.dataset.speed) * -1,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });
      // revelação das imagens por "cortina"
      root.current!.querySelectorAll<HTMLElement>(".i-reveal").forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: "inset(100% 0 0 0)" },
          { clipPath: "inset(0% 0 0 0)", duration: 1.6, ease: "expo.inOut", scrollTrigger: { trigger: el, start: "top 85%", once: true } },
        );
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="sobre" ref={root} className="relative overflow-hidden bg-paper py-24 sm:py-32 lg:py-44">
      <div className="mx-auto grid max-w-[1600px] gap-16 px-5 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:px-12">
        <div className="lg:col-span-6 lg:pt-10">
          <Chapter n={intro.chapter} label={intro.chapterLabel} />
          <h2 data-split className="display mt-8 text-[clamp(2.6rem,9vw,6.4rem)] text-charcoal">
            {intro.title[0]} <em className="text-earth">{intro.title[1]}</em>
          </h2>
          <div className="mt-10 max-w-[36rem] space-y-5 text-[1.05rem] leading-relaxed text-charcoal/80 lg:ml-[12%]">
            {intro.paragraphs.map((p) => (
              <p key={p} data-reveal>
                {p}
              </p>
            ))}
          </div>
          <dl data-reveal className="mt-12 grid max-w-[36rem] grid-cols-3 border-t border-charcoal/15 pt-6 lg:ml-[12%]">
            {[
              ["Materiais", "Ferro, aço, inox"],
              ["Escala", "Da peça à estrutura"],
              ["Formato", "Sempre por medida"],
            ].map(([k, v]) => (
              <div key={k} className="pr-3">
                <dt className="eyebrow text-earth">{k}</dt>
                <dd className="mt-2 text-sm leading-snug text-charcoal">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Composição assimétrica */}
        <div className="relative h-[34rem] sm:h-[44rem] lg:col-span-6 lg:h-auto lg:min-h-[48rem]">
          <figure data-speed="6" className="absolute left-0 top-0 w-[62%] sm:w-[58%]">
            <div className="i-reveal aspect-[3/4] overflow-hidden">
              <Picture name={intro.images[0].image} alt={intro.images[0].alt} sizes="(min-width:1024px) 28vw, 60vw" imgClassName="warm-grade h-full w-full object-cover" />
            </div>
          </figure>
          <figure data-speed="14" className="absolute bottom-6 right-0 w-[56%] sm:w-[50%] lg:bottom-0">
            <div className="i-reveal aspect-[4/5] overflow-hidden">
              <Picture name={intro.images[1].image} alt={intro.images[1].alt} sizes="(min-width:1024px) 24vw, 55vw" imgClassName="warm-grade h-full w-full object-cover" />
            </div>
          </figure>
          <figure data-speed="22" className="absolute bottom-[38%] right-[8%] hidden w-[28%] sm:block lg:bottom-[52%]">
            <div className="i-reveal crop-marks aspect-square overflow-hidden p-2">
              <Picture name={intro.images[2].image} alt={intro.images[2].alt} sizes="14vw" imgClassName="h-full w-full object-cover grayscale-[0.4]" />
            </div>
          </figure>
          <p className="absolute -bottom-2 left-0 text-[0.65rem] uppercase tracking-[0.2em] text-charcoal/45 lg:bottom-auto lg:left-auto lg:right-0 lg:top-0">
            Imagens ilustrativas
          </p>
        </div>
      </div>
    </section>
  );
}
