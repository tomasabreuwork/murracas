import { company } from "@/content/site";

/** Mostra um dado de contacto ou um marcador claro "a definir" (sem link). */
function Pending({ what }: { what: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-wheat/45">
      <span aria-hidden className="h-1.5 w-1.5 rounded-full border border-gold/70" />
      {what} a definir
    </span>
  );
}

export default function ContactInfo({ compact = false }: { compact?: boolean }) {
  const a = company.address;
  const place = [a.street, [a.postalCode, a.city].filter(Boolean).join(" ")].filter(Boolean).join(", ");
  const socials = Object.entries(company.social).filter(([, v]) => v) as [string, string][];
  const names: Record<string, string> = { facebook: "Facebook", instagram: "Instagram", linkedin: "LinkedIn" };

  const rows: ({ k: string; v: React.ReactNode } | false)[] = [
    {
      k: "Telefone",
      v: company.phone ? (
        <a className="link-line" href={`tel:${company.phone.replace(/\s/g, "")}`}>
          {company.phone}
        </a>
      ) : (
        <Pending what="Telefone" />
      ),
    },
    {
      k: "Email",
      v: company.email ? (
        <a className="link-line break-all" href={`mailto:${company.email}`}>
          {company.email}
        </a>
      ) : (
        <Pending what="Email" />
      ),
    },
    !!place && {
      k: "Localização",
      v: place ? (
        company.address.mapsUrl ? (
          <a className="link-line" href={company.address.mapsUrl} target="_blank" rel="noopener noreferrer">
            {place}
          </a>
        ) : (
          place
        )
      ) : (
        <Pending what="Morada" />
      ),
    },
    {
      k: "Horário",
      v: company.hours ? (
        <span className="block space-y-1">
          {company.hours.map((h) => (
            <span key={h.time} className="block">
              {h.days ? `${h.days} · ${h.time}` : h.time}
            </span>
          ))}
        </span>
      ) : (
        <Pending what="Horário" />
      ),
    },
    socials.length > 0 && {
      k: "Redes sociais",
      v: socials.length ? (
        <span className="flex flex-wrap gap-x-5 gap-y-1">
          {socials.map(([k, url]) => (
            <a key={k} className="link-line" href={url} target="_blank" rel="noopener noreferrer">
              {names[k]}
            </a>
          ))}
        </span>
      ) : (
        <Pending what="Redes sociais" />
      ),
    },
  ];

  return (
    <dl className={compact ? "space-y-4" : "divide-y divide-wheat/10 border-y border-wheat/10"}>
      {rows.filter((r): r is { k: string; v: React.ReactNode } => !!r).map((r) => (
        <div key={r.k} className={compact ? "" : "grid gap-1 py-5 sm:grid-cols-[9rem_1fr]"}>
          <dt className="eyebrow text-gold/90">{r.k}</dt>
          <dd className="text-[0.98rem] text-wheat/85">{r.v}</dd>
        </div>
      ))}
    </dl>
  );
}
