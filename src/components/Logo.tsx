/** Monograma "M" desenhado como um perfil metálico + palavra MURRAÇAS. */
export function Monogram({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <path d="M5 29V7h4.5L18 18.6 26.5 7H31v22h-4.4V14.6L18 26.1 9.4 14.6V29z" fill="currentColor" />
      <path d="M3 32.5h30" stroke="currentColor" strokeWidth="1.2" opacity=".6" />
    </svg>
  );
}

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Monogram className="h-7 w-7 text-gold" />
      <span className="text-[0.95rem] font-semibold tracking-[0.28em]">MURRAÇAS</span>
    </span>
  );
}
