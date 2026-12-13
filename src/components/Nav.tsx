"use client";
import { useEffect, useRef, useState } from "react";
import { nav, company } from "@/content/site";
import Logo from "./Logo";
import { scrollToTarget } from "./MotionProvider";

export default function Nav() {
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("#inicio");
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Fundo sólido + esconder ao descer / mostrar ao subir.
  // A direção só muda depois de um deslocamento acumulado (evita "piscar"
  // com o scroll suave, que avança poucos píxeis por frame).
  useEffect(() => {
    let last = window.scrollY;
    let anchor = last; // posição onde a direção mudou pela última vez
    let dir = 0;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        setSolid(y > 40);
        const d = Math.sign(y - last);
        if (d !== 0 && d !== dir) {
          dir = d;
          anchor = last;
        }
        if (y < 200) setHidden(false);
        else if (dir > 0 && y - anchor > 60) setHidden(true);
        else if (dir < 0 && anchor - y > 30) setHidden(false);
        last = y;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Secção ativa
  useEffect(() => {
    const ids = nav.map((n) => n.href.slice(1));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  // Menu móvel: bloquear scroll, Esc para fechar, prender o foco
  useEffect(() => {
    if (!open) return;
    const lenis = window.__lenis;
    lenis?.stop();
    document.body.style.overflow = "hidden";
    const first = menuRef.current?.querySelector<HTMLElement>("a, button");
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "Tab" && menuRef.current) {
        const f = [...menuRef.current.querySelectorAll<HTMLElement>("a, button")];
        const all = [toggleRef.current!, ...f];
        const i = all.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          all.at(-1)!.focus();
        } else if (!e.shiftKey && i === all.length - 1) {
          e.preventDefault();
          all[0].focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      lenis?.start();
      toggleRef.current?.focus({ preventScroll: true });
    };
  }, [open]);

  const go = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setOpen(false);
    // espera o fecho do menu para não "saltar"
    requestAnimationFrame(() => scrollToTarget(href));
    history.replaceState(null, "", href);
  };

  return (
    <>
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[translate,background-color,color] duration-500 ease-[var(--ease-out-expo)] ${
        hidden && !open ? "-translate-y-full" : "translate-y-0"
      } ${solid && !open ? "bg-charcoal/92 text-wheat backdrop-blur-md" : "bg-transparent text-wheat"}`}
    >
      <div className="mx-auto flex h-[4.5rem] max-w-[1600px] items-center justify-between px-5 sm:px-8 lg:h-20 lg:px-12">
        <a href="#inicio" onClick={(e) => go(e, "#inicio")} aria-label={`${company.name} — início`} className="relative z-10">
          <Logo />
        </a>

        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-9">
            {nav.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={(e) => go(e, item.href)}
                  aria-current={active === item.href ? "true" : undefined}
                  className={`link-line py-1 text-[0.8rem] font-medium uppercase tracking-[0.16em] transition-opacity ${
                    active === item.href ? "opacity-100" : "opacity-70 hover:opacity-100"
                  }`}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="relative z-10 flex items-center gap-3">
          <a href="#contacto" onClick={(e) => go(e, "#contacto")} className="btn btn-gold hidden !min-h-11 !px-5 sm:inline-flex">
            Pedir orçamento
          </a>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="menu-movel"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            className="grid h-12 w-12 place-items-center rounded-full border border-wheat/30 lg:hidden"
          >
            <span className="relative block h-3 w-5">
              <span className={`absolute left-0 h-px w-5 bg-current transition-all duration-500 ${open ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 h-px w-5 bg-current transition-all duration-500 ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
            </span>
          </button>
        </div>
      </div>

    </header>
      {/* Menu ecrã inteiro (móvel / tablet) */}
      <div
        id="menu-movel"
        ref={menuRef}
        className={`fixed inset-0 z-[45] flex flex-col items-center justify-center bg-charcoal px-6 py-24 text-wheat transition-[clip-path] duration-700 ease-[var(--ease-in-out-quart)] lg:hidden ${
          open ? "[clip-path:inset(0_0_0_0)]" : "pointer-events-none [clip-path:inset(0_0_100%_0)]"
        }`}
        aria-hidden={!open}
        inert={!open}
      >
        <nav aria-label="Menu móvel">
          <ul className="space-y-2 text-center">
            {nav.map((item, i) => (
              <li
                key={item.href}
                className={`overflow-hidden transition-all duration-700 ease-[var(--ease-out-expo)] ${open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}`}
                style={{ transitionDelay: open ? `${150 + i * 60}ms` : "0ms" }}
              >
                <a href={item.href} onClick={(e) => go(e, item.href)} className="block py-2">
                  <span className="display text-[clamp(2.6rem,11vw,4.5rem)]">{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}
