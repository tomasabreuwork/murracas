"use client";
import { useEffect, useRef } from "react";
import { services, contact } from "@/content/site";
import { gsap, MOTION_OK } from "@/lib/gsap";
import Picture from "./Picture";
import Chapter from "./Chapter";
import { scrollToTarget } from "./MotionProvider";

export const PREFILL_EVENT = "murracas:prefill";

/** Posição de cada cartão na grelha editorial assimétrica (desktop). */
const layout = [
  { box: "lg:col-span-7", ratio: "aspect-[4/3]" },
  { box: "lg:col-start-9 lg:col-span-4 lg:mt-48", ratio: "aspect-[3/4]" },
  { box: "lg:col-start-2 lg:col-span-4 lg:-mt-24", ratio: "aspect-[3/4]" },
  { box: "lg:col-start-7 lg:col-span-6 lg:mt-20", ratio: "aspect-[16/10]" },
  { box: "lg:col-span-5 lg:-mt-10", ratio: "aspect-[4/5]" },
];

const typeFor: Record<string, string> = {
  serralharia: contact.workTypes[0],
  soldadura: contact.workTypes[1],
  inox: contact.workTypes[2],
  estruturas: contact.workTypes[3],
  medida: contact.workTypes[4],
  outros: contact.workTypes[5],
};

function requestQuote(id: string) {
  window.dispatchEvent(new CustomEvent(PREFILL_EVENT, { detail: typeFor[id] }));
  scrollToTarget("#contacto");
}

export default function Services() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current!;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      el.querySelectorAll<HTMLElement>(".s-img").forEach((img) => {
        gsap.fromTo(img, { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
      });
    });

    // Inclinação 3D subtil ao passar o rato (só rato)
    const cards = [...el.querySelectorAll<HTMLElement>("[data-tilt]")];
    const handlers = cards.map((card) => {
      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse" || !window.matchMedia(MOTION_OK).matches) return;
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        gsap.to(card, { rotateY: x * 6, rotateX: -y * 6, duration: 0.8, ease: "power3.out", transformPerspective: 900 });
      };
      const leave = () => gsap.to(card, { rotateY: 0, rotateX: 0, duration: 1.2, ease: "elastic.out(1, 0.6)" });
      card.addEventListener("pointermove", move);
      card.addEventListener("pointerleave", leave);
      return () => {
        card.removeEventListener("pointermove", move);
        card.removeEventListener("pointerleave", leave);
      };
    });
    return () => {
      mm.revert();
      handlers.forEach((off) => off());
    };
  }, []);

  const main = services.items.slice(0, 5);
  const other = services.items[5];

  return (
    <section id="servicos" ref={root} aria-labelledby="servicos-titulo" className="relative bg-sand/60 py-24 sm:py-32 lg:py-44">
      <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Chapter n={services.chapter} label={services.chapterLabel} />
            <h2 id="servicos-titulo" data-split className="display mt-8 text-[clamp(3rem,11vw,8.5rem)] text-charcoal">
              {services.title}
            </h2>
          </div>
          <p data-reveal className="max-w-md text-[1.05rem] leading-relaxed text-charcoal/75 lg:col-span-4 lg:col-start-9 lg:pb-4">
            {services.intro}
          </p>
        </div>

        <ul className="mt-16 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:mt-28 lg:grid-cols-12 lg:gap-y-24">
          {main.map((s, i) => (
            <li key={s.id} data-reveal className={`${layout[i].box} [perspective:900px]`}>
              <article data-tilt className="group will-change-transform [transform-style:preserve-3d]">
                <div className={`relative overflow-hidden bg-charcoal ${layout[i].ratio}`}>
                  <div className="s-img absolute -inset-y-[10%] inset-x-0">
                    <Picture
                      name={s.image}
                      alt={s.alt}
                      sizes="(min-width:1024px) 45vw, (min-width:640px) 50vw, 100vw"
                      className="block h-full w-full"
                      imgClassName="warm-grade h-full w-full object-cover transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-[1.06]"
                    />
                  </div>
                  {/* moldura técnica que se aperta ao passar o rato */}
                  <div aria-hidden className="crop-marks pointer-events-none absolute inset-4 opacity-80 transition-all duration-700 ease-[var(--ease-out-expo)] [--c:var(--color-wheat)] group-hover:inset-6 group-hover:opacity-100" />
                  <span className="absolute left-6 top-5 text-[0.7rem] font-medium tracking-[0.2em] text-wheat/85 [transform:translateZ(30px)]">
                    {String(i + 1).padStart(2, "0")} / {String(services.items.length).padStart(2, "0")}
                  </span>
                </div>
                <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-start">
                  <div>
                    <h3 className="display text-[clamp(2rem,4.5vw,3.3rem)] text-charcoal">{s.title}</h3>
                    <p className="mt-3 max-w-md text-[0.98rem] leading-relaxed text-charcoal/75">{s.text}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => requestQuote(s.id)}
                    className="group/b mt-1 inline-flex min-h-11 items-center gap-2 self-start text-[0.78rem] font-semibold uppercase tracking-[0.14em] text-earth"
                    aria-label={`Pedir orçamento para ${s.title}`}
                  >
                    <span className="link-line">Orçamento</span>
                    <span className="grid h-9 w-9 place-items-center rounded-full border border-earth/40 transition-all duration-500 group-hover/b:rotate-[-45deg] group-hover/b:border-earth group-hover/b:bg-earth group-hover/b:text-wheat">
                      →
                    </span>
                  </button>
                </div>
              </article>
            </li>
          ))}

          {/* Outros trabalhos — cartão de convite */}
          <li data-reveal className="sm:col-span-2 lg:col-span-6 lg:col-start-7 lg:-mt-32">
            <article className="grain relative overflow-hidden bg-charcoal p-8 text-wheat sm:p-12">
              <Picture
                name={other.image}
                alt=""
                sizes="50vw"
                className="absolute inset-0"
                imgClassName="h-full w-full object-cover opacity-25 mix-blend-luminosity"
              />
              <div className="relative">
                <span className="eyebrow text-gold">06 / 06</span>
                <h3 className="display mt-6 text-[clamp(2.4rem,5vw,4rem)]">{other.title}</h3>
                <p className="mt-4 max-w-md leading-relaxed text-wheat/75">{other.text}</p>
                <button type="button" onClick={() => requestQuote(other.id)} className="btn btn-gold mt-8">
                  Falar sobre o meu projeto <span className="arrow" aria-hidden>→</span>
                </button>
              </div>
            </article>
          </li>
        </ul>
      </div>
    </section>
  );
}
