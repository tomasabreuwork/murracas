import { company, nav, footer, imageCredits } from "@/content/site";
import Logo from "./Logo";
import ContactInfo from "./ContactInfo";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function Footer({ home = true }: { home?: boolean }) {
  const year = new Date().getFullYear();
  const href = (h: string) => (home ? h : `${BASE}/${h}`);
  return (
    <footer className="relative overflow-hidden bg-charcoal text-wheat">
      <div className="mx-auto max-w-[1600px] px-5 pt-20 sm:px-8 lg:px-12 lg:pt-28">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo />
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-wheat/65">{company.description}</p>
          </div>
          <nav aria-label="Rodapé" className="lg:col-span-2 lg:col-start-6">
            <p className="eyebrow text-gold/90">Navegação</p>
            <ul className="mt-5 space-y-3 text-sm">
              {nav.map((n) => (
                <li key={n.href}>
                  <a className="link-line text-wheat/80 hover:text-wheat" href={href(n.href)}>
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="lg:col-span-3">
            <p className="eyebrow text-gold/90">Contactos</p>
            <div className="mt-5 text-sm">
              <ContactInfo compact />
            </div>
          </div>
          <div className="lg:col-span-2">
            <p className="eyebrow text-gold/90">Legal</p>
            <ul className="mt-5 space-y-3 text-sm">
              <li>
                <a className="link-line text-wheat/80 hover:text-wheat" href={`${BASE}/privacidade/`}>
                  Política de privacidade
                </a>
              </li>
              <li>
                <a className="link-line text-wheat/80 hover:text-wheat" href="https://www.livroreclamacoes.pt/" target="_blank" rel="noopener noreferrer">
                  Livro de Reclamações
                </a>
              </li>
              <li className="text-wheat/45">{company.nif ? `NIF ${company.nif}` : "NIF a definir"}</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Frase final em grande */}
      <div className="mx-auto mt-20 max-w-[1600px] px-5 sm:px-8 lg:mt-28 lg:px-12">
        <p className="display border-t border-wheat/10 pt-10 text-[clamp(2.2rem,7.4vw,7.6rem)] uppercase leading-[0.95] text-wheat">
          {footer.closing.split(". ").map((s, i, a) => (
            <span key={s} className={`block ${i === 1 ? "italic text-gold normal-case" : ""}`}>
              {s}
              {i < a.length - 1 ? "." : ""}
            </span>
          ))}
        </p>
      </div>

      <div className="mx-auto mt-14 flex max-w-[1600px] flex-col gap-3 border-t border-wheat/10 px-5 py-7 text-xs text-wheat/45 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-12">
        <p>
          © {year} {company.legalName ?? company.name}. Todos os direitos reservados.
        </p>
        <p className="max-w-xl lg:text-right">{imageCredits}</p>
      </div>
    </footer>
  );
}
