import Logo from "@/components/Logo";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function NotFound() {
  return (
    <main className="grain relative grid min-h-[100svh] place-items-center bg-charcoal px-6 text-center text-wheat">
      <div>
        <Logo />
        <p className="display mt-12 text-[clamp(5rem,20vw,12rem)] text-gold">404</p>
        <p className="mt-2 text-lg text-wheat/75">Esta página não existe — ou ainda está na bancada.</p>
        <a href={`${BASE}/`} className="btn btn-gold mt-10">
          Voltar ao início
        </a>
      </div>
    </main>
  );
}
