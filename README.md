# MURRAÇAS — website

Site institucional da MURRAÇAS (serralharia, soldadura, ferro e inox).
Next.js 16 + TypeScript + Tailwind CSS 4, exportado como site estático (GitHub Pages).

- **Animações:** GSAP (ScrollTrigger, SplitText, Flip) + Lenis (scroll suave só em desktop)
- **Letras:** títulos em Bagel Fat One (Google Fonts, OFL — uso comercial livre); texto em Inter Tight.
- **3D:** Three.js, carregado apenas quando a secção "Matéria-prima" se aproxima do ecrã
- **Live:** https://tomasabreuwork.github.io/murracas/

## Editar conteúdos

Os textos e dados estão separados do design, em **`src/content/site.ts`**:

| O quê | Onde |
|---|---|
| Telefone, email, morada, horário, redes sociais, NIF | `company` |
| Cidade / zonas servidas (SEO local) | `company.address.city`, `company.areaServed` |
| Destino do formulário (Web3Forms) | `company.formEndpoint`, `company.formAccessKey` |
| Textos de cada secção, serviços e portefólio | restantes exportações |

Os campos a `null` aparecem no site como "a definir" e não geram links.

### Formulário de orçamento (receber os pedidos por email)

O site é estático, por isso o envio passa por um serviço externo gratuito. Recomendado: **Web3Forms**.

1. Em https://web3forms.com escreva o email onde quer receber os orçamentos → recebe uma *access key* nesse email.
2. Em `site.ts`: `formEndpoint: "https://api.web3forms.com/submit"` e `formAccessKey: "<a chave>"`.
3. `git commit` + push + `bash scripts/deploy.sh`.

Alternativas: Formspree (`https://formspree.io/f/<id>`) ou FormSubmit (`https://formsubmit.co/ajax/<email>`).
Sem endpoint, mas com `company.email`, o formulário abre o programa de email do visitante com o pedido escrito.
Proteções: campo-isco anti-robôs, tempo mínimo de preenchimento, 1 envio por minuto.

### WhatsApp

Botão flutuante no canto superior direito. Preencha `company.whatsapp` (só dígitos, com indicativo, ex.: `351912345678`)
e ajuste `company.whatsappMessage` (mensagem já escrita ao abrir o chat).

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
