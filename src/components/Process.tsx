"use client";
import { useEffect, useRef, useState } from "react";
import { process as proc } from "@/content/site";
import { gsap, ScrollTrigger, MOTION_OK, DESKTOP } from "@/lib/gsap";
import Picture from "./Picture";
import Chapter from "./Chapter";

/**
 * Da ideia à realidade.
 * Desktop: o palco fica fixo; o scroll avança as 4 etapas, as imagens trocam
 * por "cortina" e uma linha de progresso acompanha.
 * Telemóvel: etapas em coluna, cada uma com a sua imagem, e uma linha
 * vertical que se preenche ao descer.
 */
export default function Process() {
  const root = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const n = proc.steps.length;

  useEffect(() => {
    const el = root.current!;
    const mm = gsap.matchMedia();

    mm.add(DESKTOP, () => {
      const st = ScrollTrigger.create({
        trigger: el.querySelector(".p-track"),
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          setStep(Math.min(n - 1, Math.floor(self.progress * n)));
          el.style.setProperty("--pp", String(self.progress));
        },
      });
      return () => st.kill();
    });

    mm.add(`${MOTION_OK} and (max-width: 1023px)`, () => {
      gsap.fromTo(
        el.querySelector(".p-line-mobile"),
        { scaleY: 0 },
        { scaleY: 1, ease: "none", scrollTrigger: { trigger: el.querySelector(".p-list"), start: "top 60%", end: "bottom 60%", scrub: true } },
      );
    });

    return () => mm.revert();
  }, [n]);

  return (
    <section ref={root} aria-labelledby="processo-titulo" className="relative bg-paper">
      <div className="p-track relative lg:h-[400vh]">
        <div className="lg:sticky lg:top-0 lg:flex lg:h-[100svh] lg:items-center lg:overflow-hidden">
          <div className="mx-auto grid w-full max-w-[1600px] gap-12 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-12 lg:gap-8 lg:px-12 lg:py-0">
            {/* Coluna de texto */}
            <div className="lg:col-span-5 lg:flex lg:flex-col lg:justify-center">
              <Chapter n={proc.chapter} label={proc.chapterLabel} />
              <h2 id="processo-titulo" className="display mt-8 text-[clamp(2.8rem,9vw,6.6rem)] text-charcoal">
                {proc.title.split(" ").slice(0, 2).join(" ")} <em className="text-earth">{proc.title.split(" ").slice(2).join(" ")}</em>
              </h2>

              {/* Progresso desktop */}
              <div className="mt-12 hidden items-center gap-5 lg:flex" aria-hidden>
                <span className="display text-6xl tabular-nums text-charcoal">{proc.steps[step].n}</span>
                <div className="relative h-px flex-1 bg-charcoal/15">
                  <span className="absolute inset-y-0 left-0 origin-left bg-earth" style={{ width: "100%", transform: "scaleX(var(--pp, 0))" }} />
                  {proc.steps.map((s, i) => (
                    <span
                      key={s.n}
                      className={`absolute top-1/2 h-2 w-2 -translate-y-1/2 rounded-full transition-colors duration-500 ${i <= step ? "bg-earth" : "bg-charcoal/20"}`}
                      style={{ left: `calc(${(i / (n - 1)) * 100}% - 4px)` }}
                    />
                  ))}
                </div>
                <span className="eyebrow text-charcoal/50">/ 0{n}</span>
              </div>

              <div className="relative mt-12 lg:mt-10 lg:min-h-[13rem]">
                <span aria-hidden className="absolute left-[0.45rem] top-2 h-full w-px bg-charcoal/15 lg:hidden" />
                <span aria-hidden className="p-line-mobile absolute left-[0.45rem] top-2 h-full w-px origin-top bg-earth lg:hidden" />
                <ol className="p-list space-y-16 lg:space-y-0">
                  {proc.steps.map((s, i) => (
                    <li
                      key={s.n}
                      aria-current={step === i ? "step" : undefined}
                      className={`relative pl-10 transition-all duration-700 ease-[var(--ease-out-expo)] lg:absolute lg:inset-x-0 lg:top-0 lg:pl-0 ${
                        step === i ? "lg:translate-y-0 lg:opacity-100" : "lg:pointer-events-none lg:translate-y-6 lg:opacity-0"
                      }`}
                    >
                      <span aria-hidden className="absolute left-0 top-2 h-[0.95rem] w-[0.95rem] rounded-full border border-earth bg-paper lg:hidden" />
                      <p className="eyebrow text-earth lg:hidden">{s.n}</p>
                      <h3 className="display mt-2 text-[clamp(2.2rem,6vw,3.6rem)] uppercase tracking-[-0.01em] text-charcoal lg:mt-0">
                        {s.title}
                      </h3>
                      <p className="mt-4 max-w-md text-[1.05rem] leading-relaxed text-charcoal/75">{s.text}</p>
                      <div className="mt-8 aspect-[4/3] overflow-hidden lg:hidden">
                        <Picture name={s.image} alt={s.alt} sizes="100vw" imgClassName="warm-grade h-full w-full object-cover" />
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* Palco de imagens (desktop) */}
            <div className="relative hidden lg:col-span-6 lg:col-start-7 lg:block lg:h-[78svh]">
              {proc.steps.map((s, i) => (
                <div
                  key={s.n}
                  className="absolute inset-0 overflow-hidden transition-[clip-path] duration-[1.2s] ease-[var(--ease-in-out-quart)]"
                  style={{ clipPath: i <= step ? "inset(0 0 0 0)" : "inset(100% 0 0 0)", zIndex: i }}
                  aria-hidden={i !== step}
                >
                  <Picture
                    name={s.image}
                    alt={s.alt}
                    sizes="50vw"
                    className="block h-full w-full"
                    imgClassName={`warm-grade h-full w-full object-cover transition-transform duration-[1.8s] ease-[var(--ease-out-expo)] ${i === step ? "scale-100" : "scale-110"}`}
                  />
                </div>
              ))}
              <div aria-hidden className="crop-marks pointer-events-none absolute -inset-4 z-10 [--c:var(--color-earth)]" />
              <p className="absolute -bottom-8 right-0 text-[0.65rem] uppercase tracking-[0.2em] text-charcoal/45">Imagens ilustrativas</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
