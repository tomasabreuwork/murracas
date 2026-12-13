# MURRAÇAS — website

Site institucional da MURRAÇAS (serralharia, soldadura, ferro e inox).
Next.js 16 + TypeScript + Tailwind CSS 4, exportado como site estático (GitHub Pages).

- **Animações:** GSAP (ScrollTrigger, SplitText, Flip) + Lenis (scroll suave só em desktop)
- **3D:** Three.js, carregado apenas quando a secção "Matéria-prima" se aproxima do ecrã
- **Live:** https://tomasabreuwork.github.io/murracas/

## Editar conteúdos

Os textos e dados estão separados do design, em **`src/content/site.ts`**:

| O quê | Onde |
|---|---|
| Telefone, email, morada, horário, redes sociais, NIF | `company` |
| Cidade / zonas servidas (SEO local) | `company.address.city`, `company.areaServed` |
| Destino do formulário | `company.formEndpoint` |
| Textos de cada secção, serviços, processo e portefólio | restantes exportações |

Os campos a `null` aparecem no site como "a definir" e não geram links.

### Formulário de orçamento

O site é estático, por isso o envio precisa de um serviço externo:

1. Crie um formulário em [Formspree](https://formspree.io) (suporta anexos) ou serviço equivalente.
2. Cole o endpoint em `company.formEndpoint` (ex.: `https://formspree.io/f/xxxxxxx`).

Sem endpoint, mas com `company.email` preenchido, o formulário abre o programa de email do
visitante com o pedido já escrito. Sem nenhum dos dois, avisa honestamente que o envio ainda não está ativo.
Proteções: campo-isco anti-robôs, tempo mínimo de preenchimento, 1 envio por minuto, limite de 5 ficheiros / 10 MB.

## Imagens

- Fotografias originais em `assets/source/` (nome do ficheiro = chave usada em `site.ts`).
- `npm run images` gera versões AVIF + WebP em várias larguras em `public/images/` e o manifesto `src/content/images.json`.
- As fotografias atuais são **ilustrativas** (Pexels, licença livre) — substituir por fotos reais com o mesmo nome, ou adicionar novas e referenciá-las em `site.ts`.
- O vídeo do hero em telemóvel é `public/video/hero-mobile.mp4` (720p, sem som).

## Desenvolvimento

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # gera a pasta out/
bash scripts/deploy.sh   # build + publica out/ no ramo gh-pages
```

Em produção o site é servido em `/murracas` (ver `next.config.ts`). Com um domínio próprio,
mude `BASE_PATH` para `""` e atualize `company.siteUrl`.
