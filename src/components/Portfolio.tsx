"use client";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { portfolio } from "@/content/site";
import { gsap, MOTION_OK } from "@/lib/gsap";
import Picture from "./Picture";
import Lightbox from "./Lightbox";

type Filter = (typeof portfolio.categories)[number]["id"];

const span: Record<string, string> = {
  tall: "row-span-2",
  wide: "col-span-2",
  big: "col-span-2 row-span-2",
  normal: "",
};

export default function Portfolio() {
  const [filter, setFilter] = useState<Filter>("todos");
  const [open, setOpen] = useState<number | null>(null);
  const grid = useRef<HTMLUListElement>(null);
  const busy = useRef(false);
  const queued = useRef<Filter | null>(null);
  const prevHeight = useRef<number | null>(null);

  const items = portfolio.items.filter((it) => filter === "todos" || it.category === filter);
  const label = (id: string) => portfolio.categories.find((c) => c.id === id)?.label ?? id;
  const filtered = filter !== "todos";

  /**
   * Transição entre filtros: os cartões atuais desaparecem, a grelha troca,
   * a altura acompanha suavemente e os novos cartões entram em sequência.
   * Cliques durante a transição ficam em fila (só conta o último).
   */
  const choose = (f: Filter) => {
    const ul = grid.current;
    if (busy.current) {
      queued.current = f;
      return;
    }
    if (f === filter) return;
    if (!ul || !window.matchMedia(MOTION_OK).matches) {
      setFilter(f);
      return;
    }
    busy.current = true;
    prevHeight.current = ul.offsetHeight;
    ul.style.height = `${prevHeight.current}px`;
    ul.style.overflow = "hidden";
    gsap.to(ul.children, {
      opacity: 0,
      y: 16,
      duration: 0.3,
      stagger: 0.02,
      ease: "power2.in",
      onComplete: () => setFilter(f),
    });
  };

  useLayoutEffect(() => {
    const ul = grid.current;
    if (!ul || prevHeight.current === null) return;
    const from = prevHeight.current;
    prevHeight.current = null;
    ul.style.height = "auto";
    const to = ul.offsetHeight;
    const done = () => {
      busy.current = false;
      ul.style.overflow = "";
      const next = queued.current;
      queued.current = null;
      if (next && next !== filter) choose(next);
    };
    gsap.fromTo(ul, { height: from }, { height: to, duration: 0.6, ease: "expo.out", clearProps: "height" });
    gsap.fromTo(
      ul.children,
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: 0.7, stagger: 0.06, ease: "expo.out", clearProps: "transform,opacity", onComplete: done },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const close = useCallback(() => setOpen(null), []);

  return (
    <section id="trabalhos" aria-labelledby="trabalhos-titulo" className="relative bg-charcoal py-24 text-wheat sm:py-32 lg:py-44">
      <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 id="trabalhos-titulo" data-split className="display text-[clamp(3.4rem,13vw,10rem)]">
              {portfolio.title}
            </h2>
            <p className="mt-4 flex max-w-md items-start gap-3 text-sm text-wheat/60">
              <span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
              {portfolio.note}
            </p>
          </div>

          {/* Filtros — deslizam na horizontal em ecrãs pequenos */}
          <div role="group" aria-label="Filtrar trabalhos por categoria" className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:px-0 lg:max-w-[48%] lg:overflow-visible">
            <div className="flex w-max gap-2 lg:w-auto lg:flex-wrap lg:justify-end">
              {portfolio.categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => choose(c.id)}
                  aria-pressed={filter === c.id}
                  className={`min-h-11 whitespace-nowrap rounded-full border px-5 text-[0.78rem] font-medium uppercase tracking-[0.12em] transition-colors duration-500 ${
                    filter === c.id ? "border-gold bg-gold text-charcoal" : "border-wheat/20 text-wheat/75 hover:border-wheat/60 hover:text-wheat"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="sr-only" aria-live="polite">
          {items.length} trabalhos visíveis
        </p>

        <ul
          ref={grid}
          className={`mt-14 grid grid-flow-dense grid-cols-2 gap-3 sm:gap-4 lg:mt-20 lg:gap-5 ${
            filtered ? "auto-rows-[18rem] sm:auto-rows-[24rem] lg:auto-rows-[32rem] lg:grid-cols-3" : "auto-rows-[13rem] sm:auto-rows-[16rem] lg:auto-rows-[19rem] lg:grid-cols-4"
          }`}
        >
          {items.map((it) => {
            const index = portfolio.items.indexOf(it);
            return (
              <li key={it.image} className={`${filtered ? "" : span[it.layout]} relative`}>
                <button
                  type="button"
                  onClick={() => setOpen(index)}
                  data-cursor="Ver"
                  className="group relative block h-full w-full overflow-hidden bg-ink text-left"
                  aria-label={`Ampliar: ${it.title}`}
                >
                  <div className="absolute inset-0">
                    <Picture
                      name={it.image}
                      alt={it.alt}
                      sizes="(min-width:1024px) 25vw, 50vw"
                      className="block h-full w-full"
                      imgClassName="warm-grade h-full w-full object-cover transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-105"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent opacity-90 transition-opacity duration-700 group-hover:opacity-100" />
                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                    <p className="eyebrow text-gold">{label(it.category)}</p>
                    <p className="display mt-1 text-[1.35rem] leading-tight sm:text-2xl">{it.title}</p>
                  </div>
                  <span aria-hidden className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-wheat/40 text-sm opacity-100 transition-all duration-500 lg:scale-75 lg:opacity-0 lg:group-hover:scale-100 lg:group-hover:opacity-100 lg:group-focus-visible:opacity-100">
                    ↗
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {open !== null && (
        <Lightbox
          items={items.map((it) => ({ ...it, index: portfolio.items.indexOf(it), category: label(it.category) }))}
          startIndex={items.findIndex((it) => portfolio.items.indexOf(it) === open)}
          onClose={close}
        />
      )}
    </section>
  );
}
