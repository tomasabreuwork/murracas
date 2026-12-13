/** Etiqueta de capítulo da narrativa: "02 — A matéria-prima". */
export default function Chapter({ n, label, tone = "dark" }: { n: string; label: string; tone?: "dark" | "light" }) {
  return (
    <p data-reveal="fade" className={`eyebrow flex items-center gap-4 ${tone === "dark" ? "text-earth" : "text-gold"}`}>
      <span className="tabular-nums">{n}</span>
      <span className={`h-px w-10 ${tone === "dark" ? "bg-earth/50" : "bg-gold/50"}`} />
      <span>{label}</span>
    </p>
  );
}
