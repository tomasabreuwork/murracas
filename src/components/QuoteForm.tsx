"use client";
import { useEffect, useRef, useState } from "react";
import { company, contact } from "@/content/site";
import { PREFILL_EVENT } from "./Services";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const COOLDOWN_MS = 60_000;
const MIN_FILL_MS = 3_000;

type Values = { nome: string; email: string; telefone: string; tipo: string; descricao: string; consentimento: boolean };
type Errors = Partial<Record<keyof Values, string>>;
type Status = "idle" | "sending" | "success" | "mailto" | "error" | "unconfigured";

const empty: Values = { nome: "", email: "", telefone: "", tipo: "", descricao: "", consentimento: false };

function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.nome.trim().length < 2) e.nome = "Indique o seu nome.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = "Indique um email válido (ex.: nome@dominio.pt).";
  const tel = v.telefone.replace(/[\s().-]/g, "");
  if (tel && !/^(\+|00)?\d{9,15}$/.test(tel)) e.telefone = "Número inválido. Use 9 dígitos ou o indicativo (ex.: +351…).";
  if (!v.tipo) e.tipo = "Escolha o tipo de trabalho.";
  if (v.descricao.trim().length < 20) e.descricao = "Descreva o projeto em pelo menos 20 caracteres (medidas, material, local…).";
  if (!v.consentimento) e.consentimento = "É necessário aceitar para podermos responder.";
  return e;
}

export default function QuoteForm() {
  const [v, setV] = useState<Values>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Values, boolean>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [msg, setMsg] = useState("");
  const mountedAt = useRef(Date.now());
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  // Pré-preenchimento a partir dos botões "Orçamento" dos serviços
  useEffect(() => {
    const on = (e: Event) => {
      const tipo = (e as CustomEvent<string>).detail;
      setV((s) => ({ ...s, tipo }));
    };
    window.addEventListener(PREFILL_EVENT, on);
    return () => window.removeEventListener(PREFILL_EVENT, on);
  }, []);

  const set = <K extends keyof Values>(k: K, val: Values[K]) => {
    const next = { ...v, [k]: val };
    setV(next);
    if (touched[k] || errors[k]) setErrors((e) => ({ ...e, [k]: validate(next)[k] }));
  };
  const blur = (k: keyof Values) => {
    setTouched((t) => ({ ...t, [k]: true }));
    setErrors((e) => ({ ...e, [k]: validate(v)[k] }));
  };

  const announce = (s: Status, m: string) => {
    setStatus(s);
    setMsg(m);
    requestAnimationFrame(() => statusRef.current?.focus());
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const errs = validate(v);
    setErrors(errs);
    setTouched({ nome: true, email: true, telefone: true, tipo: true, descricao: true, consentimento: true });
    const firstKey = Object.keys(errs)[0];
    if (firstKey) {
      form.querySelector<HTMLElement>(`[name="${firstKey}"]`)?.focus();
      return;
    }

    // Proteção anti-abuso: campo-isco, tempo mínimo e intervalo entre envios
    const honeypot = (form.elements.namedItem("empresa_site") as HTMLInputElement)?.value;
    if (honeypot) {
      announce("success", "");
      return;
    }
    if (Date.now() - mountedAt.current < MIN_FILL_MS) {
      announce("error", "Envio demasiado rápido. Aguarde um instante e tente novamente.");
      return;
    }
    try {
      const last = Number(localStorage.getItem("murracas-last-quote") || 0);
      if (Date.now() - last < COOLDOWN_MS) {
        announce("error", "Já recebemos um pedido há instantes. Aguarde um minuto antes de enviar outro.");
        return;
      }
    } catch {}

    if (company.formEndpoint) {
      setStatus("sending");
      const data = new FormData();
      data.append("nome", v.nome.trim());
      data.append("email", v.email.trim());
      data.append("telefone", v.telefone.trim());
      data.append("tipo", v.tipo);
      data.append("descricao", v.descricao.trim());
      // Web3Forms usa "subject"; Formspree usa "_subject"
      data.append(company.formAccessKey ? "subject" : "_subject", `Pedido de orçamento — ${v.tipo} — ${v.nome.trim()}`);
      if (company.formAccessKey) data.append("access_key", company.formAccessKey); // Web3Forms
      data.append("from_name", "Site MURRAÇAS");
      data.append("replyto", v.email.trim());
      try {
        const res = await fetch(company.formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || json.success === false) throw new Error(json.message || String(res.status));
        try {
          localStorage.setItem("murracas-last-quote", String(Date.now()));
        } catch {}
        setV(empty);
        setTouched({});
        announce("success", "");
      } catch {
        announce("error", "Não foi possível enviar o pedido. Verifique a ligação e tente novamente — os seus dados continuam no formulário.");
      }
      return;
    }

    if (company.email) {
      const body = [
        `Nome: ${v.nome}`,
        `Email: ${v.email}`,
        v.telefone ? `Telefone: ${v.telefone}` : null,
        `Tipo de trabalho: ${v.tipo}`,
        "",
        v.descricao,
      ]
        .filter((x) => x !== null)
        .join("\n");
      window.location.href = `mailto:${company.email}?subject=${encodeURIComponent(`Pedido de orçamento — ${v.tipo}`)}&body=${encodeURIComponent(body)}`;
      announce("mailto", "Abrimos o seu programa de email com o pedido preenchido. Basta carregar em enviar.");
      return;
    }

    announce(
      "unconfigured",
      "O envio online ainda não está ativo neste site (falta configurar o destino dos pedidos). O seu pedido não foi enviado.",
    );
  };

  const fieldErr = (k: keyof Errors) =>
    errors[k] ? (
      <p id={`${k}-erro`} className="mt-2 text-sm text-[#e8b9a3]">
        {errors[k]}
      </p>
    ) : null;
  const aria = (k: keyof Values) => ({
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `${k}-erro` : undefined,
  });

  if (status === "success") {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="crop-marks flex min-h-[28rem] flex-col justify-center p-8 outline-none sm:p-12">
        <p className="eyebrow text-gold">Pedido enviado</p>
        <p className="display mt-4 text-5xl text-wheat">Obrigado.</p>
        <p className="mt-4 max-w-md leading-relaxed text-wheat/75">
          Recebemos o seu pedido de orçamento. Vamos analisá-lo e entraremos em contacto consigo com a maior brevidade possível.
        </p>
        <button type="button" onClick={() => setStatus("idle")} className="btn btn-ghost-light mt-8 self-start">
          Enviar outro pedido
        </button>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="relative" aria-describedby="form-nota">
      {/* Campo-isco: invisível para pessoas, preenchido por robôs */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Não preencher
          <input type="text" name="empresa_site" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
        <div>
          <label htmlFor="nome" className="eyebrow text-wheat/70">
            Nome <span className="text-gold">*</span>
          </label>
          <input id="nome" name="nome" className="field" autoComplete="name" value={v.nome} onChange={(e) => set("nome", e.target.value)} onBlur={() => blur("nome")} {...aria("nome")} placeholder="O seu nome" />
          {fieldErr("nome")}
        </div>
        <div>
          <label htmlFor="email" className="eyebrow text-wheat/70">
            Email <span className="text-gold">*</span>
          </label>
          <input id="email" name="email" type="email" inputMode="email" autoComplete="email" className="field" value={v.email} onChange={(e) => set("email", e.target.value)} onBlur={() => blur("email")} {...aria("email")} placeholder="nome@exemplo.pt" />
          {fieldErr("email")}
        </div>
        <div>
          <label htmlFor="telefone" className="eyebrow text-wheat/70">
            Telefone <span className="normal-case tracking-normal text-wheat/40">(opcional)</span>
          </label>
          <input id="telefone" name="telefone" type="tel" inputMode="tel" autoComplete="tel" className="field" value={v.telefone} onChange={(e) => set("telefone", e.target.value)} onBlur={() => blur("telefone")} {...aria("telefone")} placeholder="912 345 678" />
          {fieldErr("telefone")}
        </div>
        <div>
          <label htmlFor="tipo" className="eyebrow text-wheat/70">
            Tipo de trabalho <span className="text-gold">*</span>
          </label>
          <select id="tipo" name="tipo" className={`field ${v.tipo ? "" : "text-wheat/40"}`} value={v.tipo} onChange={(e) => set("tipo", e.target.value)} onBlur={() => blur("tipo")} {...aria("tipo")}>
            <option value="">Escolha uma opção</option>
            {contact.workTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          {fieldErr("tipo")}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="descricao" className="eyebrow text-wheat/70">
            Descrição do projeto <span className="text-gold">*</span>
          </label>
          <textarea
            id="descricao"
            name="descricao"
            rows={5}
            className="field resize-y leading-relaxed"
            value={v.descricao}
            onChange={(e) => set("descricao", e.target.value)}
            onBlur={() => blur("descricao")}
            {...aria("descricao")}
            placeholder="O que pretende? Medidas aproximadas, material (ferro, inox…), local e prazo, se tiver."
            maxLength={4000}
          />
          <div className="flex justify-between">
            {fieldErr("descricao") ?? <span />}
            <span className="mt-2 text-xs tabular-nums text-wheat/35">{v.descricao.length}/4000</span>
          </div>
        </div>

        <div className="sm:col-span-2">
          <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-wheat/75">
            <input
              type="checkbox"
              name="consentimento"
              checked={v.consentimento}
              onChange={(e) => set("consentimento", e.target.checked)}
              {...aria("consentimento")}
              className="mt-0.5 h-5 w-5 shrink-0 accent-[#C9A66B]"
            />
            <span>
              Aceito que os dados enviados sejam usados apenas para responder a este pedido, nos termos da{" "}
              <a href={`${BASE}/privacidade/`} className="text-gold underline underline-offset-4">
                política de privacidade
              </a>
              . <span className="text-gold">*</span>
            </span>
          </label>
          {fieldErr("consentimento")}
        </div>
      </div>

      {status !== "idle" && status !== "sending" && (
        <div
          ref={statusRef}
          tabIndex={-1}
          role={status === "error" || status === "unconfigured" ? "alert" : "status"}
          className={`mt-8 border-l-2 py-1 pl-4 text-sm leading-relaxed outline-none ${status === "mailto" ? "border-gold text-wheat/85" : "border-[#e8b9a3] text-[#f0cdbb]"}`}
        >
          {msg}
        </div>
      )}

      <div className="mt-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <button type="submit" disabled={status === "sending"} className="btn btn-gold w-full disabled:opacity-60 sm:w-auto">
          {status === "sending" ? "A enviar…" : "Solicitar orçamento"}
          <span className="arrow" aria-hidden>
            →
          </span>
        </button>
        <p id="form-nota" className="text-xs text-wheat/45">
          <span className="text-gold">*</span> Campos obrigatórios. Cada pedido é analisado individualmente.
        </p>
      </div>
    </form>
  );
}
