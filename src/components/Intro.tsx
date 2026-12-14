"use client";
import { useEffect, useRef } from "react";
import { intro } from "@/content/site";
import { gsap, MOTION_OK } from "@/lib/gsap";
import Picture from "./Picture";

export default function Intro() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const figs = root.current!.querySelectorAll<HTMLElement>(".i-reveal");
      // revelação rápida: a "cortina" abre de baixo e a foto assenta (zoom-out suave)
      figs.forEach((el, i) => {
        const img = el.querySelector("img");
        const tl = gsap.timeline({
          scrollTrigger: { trigger: el, start: "top 95%", once: true },
          delay: (i % 2) * 0.08,
        });
        tl.fromTo(el, { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 0.9, ease: "power3.out" });
        if (img) tl.fromTo(img, { scale: 1.3 }, { scale: 1.12, duration: 1.2, ease: "power3.out" }, 0);
      });
      // parallax subtil dentro da moldura (a moldura não se mexe)
      root.current!.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -4 },
          { yPercent: 4, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } },
        );
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="sobre" ref={root} className="relative overflow-hidden bg-paper py-24 sm:py-32 lg:py-44">
      <div className="mx-auto grid max-w-[1600px] gap-16 px-5 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:px-12">
        <div className="lg:col-span-6 lg:pt-10">
          <h2 data-split className="display text-[clamp(2.6rem,9vw,6.4rem)] text-charcoal">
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

        {/* Galeria: uma foto principal e duas de apoio, sem sobreposições */}
        <div className="lg:col-span-6">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:gap-5">
            {intro.images.map((img, i) => (
              <figure
                key={img.image}
                className={`i-reveal relative overflow-hidden bg-charcoal/10 ${
                  i === 0 ? "col-span-2 aspect-[4/3] lg:aspect-[5/4]" : "aspect-[4/5]"
                }`}
              >
                <div data-parallax className="h-full w-full">
                  <Picture
                    name={img.image}
                    alt={img.alt}
                    sizes={i === 0 ? "(min-width:1024px) 46vw, 92vw" : "(min-width:1024px) 23vw, 46vw"}
                    className="block h-full w-full"
                    imgClassName="warm-grade h-full w-full object-cover"
                  />
                </div>
              </figure>
            ))}
          </div>
          <p className="mt-4 text-[0.65rem] uppercase tracking-[0.2em] text-charcoal/45">Imagens ilustrativas</p>
        </div>
      </div>
    </section>
  );
}
