import type { Metadata } from "next";
import { company } from "@/content/site";
import Footer from "@/components/Footer";
import Logo from "@/components/Logo";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  title: "Política de privacidade",
  description: `Como a ${company.name} trata os dados pessoais enviados através do formulário de pedido de orçamento.`,
  alternates: { canonical: "privacidade/" },
};

const pending = (v: string | null, what: string) => v ?? `[${what} a definir]`;

export default function Privacidade() {
  const responsible = pending(company.legalName, "Denominação social");
  return (
    <>
      <header className="bg-charcoal text-wheat">
        <div className="mx-auto flex h-20 max-w-[1600px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <a href={`${BASE}/`} aria-label={`${company.name} — início`}>
            <Logo />
          </a>
          <a href={`${BASE}/`} className="link-line text-sm uppercase tracking-[0.14em] text-wheat/80">
            ← Voltar
          </a>
        </div>
      </header>
      <main id="conteudo" className="bg-paper py-20 lg:py-28">
        <article className="mx-auto max-w-3xl px-5 text-charcoal sm:px-8">
          <p className="eyebrow text-earth">Informação legal</p>
          <h1 className="display mt-6 text-[clamp(2.8rem,8vw,5rem)]">Política de privacidade</h1>
          <p className="mt-6 border-l-2 border-gold bg-sand/50 p-4 text-sm leading-relaxed">
            <strong>Modelo a rever.</strong> Este texto é uma base genérica e deve ser revisto e completado pela empresa
            (idealmente com apoio jurídico) antes de ser considerado definitivo. Os campos entre parênteses retos estão por
            preencher.
          </p>

          <div className="mt-12 space-y-10 leading-relaxed text-charcoal/85 [&_h2]:display [&_h2]:mb-3 [&_h2]:text-3xl [&_h2]:text-charcoal">
            <section>
              <h2>1. Responsável pelo tratamento</h2>
              <p>
                {responsible} ({company.name}), NIF {pending(company.nif, "NIF")}, com contacto através de{" "}
                {pending(company.email, "email")}.
              </p>
            </section>
            <section>
              <h2>2. Que dados recolhemos</h2>
              <p>
                Através do formulário de pedido de orçamento: nome, email, telefone (opcional), tipo de trabalho, descrição
                do projeto e os ficheiros que decida anexar.
              </p>
            </section>
            <section>
              <h2>3. Para que usamos os dados</h2>
              <p>
                Exclusivamente para analisar o seu pedido, responder-lhe e preparar o respetivo orçamento. A base legal é o
                seu consentimento e as diligências pré-contratuais a seu pedido (art.º 6.º, n.º 1, alíneas a) e b) do RGPD).
              </p>
            </section>
            <section>
              <h2>4. Durante quanto tempo</h2>
              <p>
                Os dados são conservados apenas pelo tempo necessário para dar seguimento ao pedido e, havendo contrato,
                pelos prazos legais aplicáveis. [Prazo de conservação a definir]
              </p>
            </section>
            <section>
              <h2>5. Partilha de dados</h2>
              <p>
                Não vendemos nem cedemos os seus dados. O envio do formulário pode ser processado por um prestador de
                serviços técnico. [Indicar o serviço utilizado, se aplicável]
              </p>
            </section>
            <section>
              <h2>6. Os seus direitos</h2>
              <p>
                Pode pedir acesso, retificação, apagamento, limitação ou portabilidade dos seus dados, bem como retirar o
                consentimento a qualquer momento, através de {pending(company.email, "email")}. Pode ainda apresentar
                reclamação à Comissão Nacional de Proteção de Dados (
                <a className="underline underline-offset-4" href="https://www.cnpd.pt/" target="_blank" rel="noopener noreferrer">
                  cnpd.pt
                </a>
                ).
              </p>
            </section>
            <section>
              <h2>7. Cookies</h2>
              <p>
                Este site não utiliza cookies de publicidade nem de análise. Guarda apenas, no seu navegador, pequenas
                preferências técnicas (por exemplo, para não repetir a animação de entrada).
              </p>
            </section>
          </div>
        </article>
      </main>
      <Footer home={false} />
    </>
  );
}
