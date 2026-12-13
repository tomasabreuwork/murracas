"use client";
import { useEffect, useRef } from "react";
import { contact, company } from "@/content/site";
import { gsap, MOTION_OK } from "@/lib/gsap";
import Chapter from "./Chapter";
import ContactInfo from "./ContactInfo";
import QuoteForm from "./QuoteForm";
import Sparks from "./Sparks";

export default function Contact() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      // Título que "aquece": de contorno para cheio com o scroll
      gsap.fromTo(
        root.current!.querySelector(".c-title"),
        { backgroundSize: "0% 100%" },
        { backgroundSize: "100% 100%", ease: "none", scrollTrigger: { trigger: root.current, start: "top 75%", end: "top 15%", scrub: true } },
      );
    });
    return () => mm.revert();
  }, []);

  const whatsapp = company.whatsapp;

  return (
    <section id="contacto" ref={root} aria-labelledby="contacto-titulo" className="grain relative overflow-hidden bg-ink py-24 text-wheat sm:py-32 lg:py-44">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[60vh] opacity-60">
        <Sparks ox={0.85} oy={1.05} density={0.35} />
      </div>
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 h-[40rem] w-[40rem] rounded-full bg-earth/20 blur-[120px]" />

      <div className="relative mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-12">
        <Chapter n={contact.chapter} label={contact.chapterLabel} tone="light" />
        <h2
          id="contacto-titulo"
          className="c-title display mt-8 max-w-[12ch] bg-gradient-to-r from-wheat to-wheat bg-left bg-no-repeat bg-clip-text text-[clamp(3.2rem,12vw,10rem)] uppercase text-transparent [-webkit-text-stroke:1px_var(--color-gold)] motion-reduce:text-wheat"
          style={{ backgroundSize: "100% 100%" }}
        >
          {contact.title}
        </h2>

        <div className="mt-14 grid gap-16 lg:mt-20 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <p data-reveal className="max-w-sm text-lg leading-relaxed text-wheat/80">
              {contact.subtitle}
            </p>
            <div data-reveal className="mt-10">
              <ContactInfo />
            </div>
            {whatsapp && (
              <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-light mt-8">
                Falar por WhatsApp
              </a>
            )}
          </div>
          <div data-reveal className="lg:col-span-7 lg:col-start-6">
            <QuoteForm />
          </div>
        </div>
      </div>
    </section>
  );
}
