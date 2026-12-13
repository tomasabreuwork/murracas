"use client";
import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";

export const INTRO_EVENT = "murracas:intro-done";

export function onIntroDone(cb: () => void) {
  if (document.documentElement.dataset.intro === "done") {
    cb();
    return () => {};
  }
  window.addEventListener(INTRO_EVENT, cb, { once: true });
  return () => window.removeEventListener(INTRO_EVENT, cb);
}

function finish() {
  document.documentElement.dataset.intro = "done";
  window.dispatchEvent(new Event(INTRO_EVENT));
}

/**
 * Entrada curta (~1,6 s): uma linha incandescente "solda" o nome da marca.
 * Só na primeira visita da sessão e nunca com "reduced motion".
 */
export default function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(true);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try {
      seen = sessionStorage.getItem("murracas-intro") === "1";
      sessionStorage.setItem("murracas-intro", "1");
    } catch {}
    if (reduce || seen || !root.current) {
      setShow(false);
      finish();
      return;
    }

    const el = root.current;
    const tl = gsap.timeline({
      defaults: { ease: "expo.inOut" },
      onComplete: () => setShow(false),
    });
    tl.fromTo(el.querySelector(".ld-line"), { scaleX: 0 }, { scaleX: 1, duration: 0.8 })
      .fromTo(el.querySelectorAll(".ld-char"), { yPercent: 110 }, { yPercent: 0, duration: 0.7, stagger: 0.035, ease: "expo.out" }, "-=0.35")
      .to(el.querySelector(".ld-glow"), { opacity: 1, duration: 0.2 }, "<")
      .to(el.querySelector(".ld-glow"), { opacity: 0, duration: 0.5 })
      .add(finish, "+=0.05")
      .to(el, { clipPath: "inset(0 0 100% 0)", duration: 0.9 }, "<");
    return () => {
      tl.kill();
    };
  }, []);

  if (!show) return null;
  return (
    <div
      ref={root}
      aria-hidden="true"
      className="fixed inset-0 z-[80] grid place-items-center bg-charcoal text-wheat"
      style={{ clipPath: "inset(0 0 0 0)" }}
    >
      <div className="relative">
        <div className="flex overflow-hidden text-[clamp(1.6rem,6vw,3.4rem)] font-semibold tracking-[0.3em]">
          {"MURRAÇAS".split("").map((c, i) => (
            <span key={i} className="ld-char inline-block translate-y-[110%]">
              {c}
            </span>
          ))}
        </div>
        <div className="ld-line mt-4 h-px origin-left scale-x-0 bg-gold" />
        <div className="ld-glow pointer-events-none absolute -bottom-3 left-1/2 h-6 w-40 -translate-x-1/2 rounded-full bg-[#ffcf8a] opacity-0 blur-xl" />
      </div>
    </div>
  );
}
