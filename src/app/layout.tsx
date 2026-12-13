import type { Metadata, Viewport } from "next";
import { Bagel_Fat_One, Inter_Tight } from "next/font/google";
import "./globals.css";
import { company } from "@/content/site";
import { seo, localBusinessJsonLd } from "@/lib/seo";
import MotionProvider from "@/components/MotionProvider";
import Cursor from "@/components/Cursor";
import ScrollBar from "@/components/ScrollBar";
import WhatsAppButton from "@/components/WhatsAppButton";

// Letra dos títulos: Bagel Fat One (Google Fonts, licença OFL — uso comercial livre)
const display = Bagel_Fat_One({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
});
const body = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(`${company.siteUrl}/`),
  title: { default: seo.title, template: `%s | ${company.name}` },
  description: seo.description,
  keywords: seo.keywords,
  applicationName: company.name,
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    locale: "pt_PT",
    siteName: company.name,
    title: seo.title,
    description: seo.description,
    url: "./",
    images: [{ url: "og-image.jpg", width: 1200, height: 630, alt: "MURRAÇAS — serralharia e soldadura" }],
  },
  twitter: { card: "summary_large_image", title: seo.title, description: seo.description, images: ["og-image.jpg"] },
  robots: { index: true, follow: true },
  icons: { icon: [{ url: "icon.svg", type: "image/svg+xml" }] },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#2F2A24",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Corre antes da pintura: ativa os estados iniciais das animações só
// quando há JS e o utilizador não pediu menos movimento. Se algo falhar,
// ao fim de 4 s o conteúdo é mostrado na mesma.
const motionScript = `(function(){try{if('scrollRestoration' in history)history.scrollRestoration='manual';if(location.hash)history.replaceState(null,'',location.pathname+location.search);window.scrollTo(0,0);var d=document.documentElement;if(matchMedia('(prefers-reduced-motion: no-preference)').matches){d.classList.add('motion-ok');setTimeout(function(){if(!d.classList.contains('motion-ready'))d.classList.remove('motion-ok')},4000)}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-PT" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd()) }}
        />
      </head>
      <body>
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-gold focus:px-5 focus:py-3 focus:text-charcoal"
        >
          Saltar para o conteúdo
        </a>
        {children}
        <MotionProvider />
        <Cursor />
        <ScrollBar />
        <WhatsAppButton />
      </body>
    </html>
  );
}
