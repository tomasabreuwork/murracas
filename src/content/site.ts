/**
 * ─────────────────────────────────────────────────────────────
 *  DADOS DA EMPRESA — edite aqui. Tudo o que estiver a `null`
 *  aparece no site como "a definir" e não gera links.
 * ─────────────────────────────────────────────────────────────
 */
export const company = {
  name: "MURRAÇAS",
  legalName: null as string | null, // ex.: "Murraças, Lda."
  nif: null as string | null,
  tagline: "Serralharia · Soldadura · Ferro e Inox",
  description:
    "Serralharia, soldadura e soluções personalizadas em ferro e aço inoxidável. Trabalhos feitos à medida, do pequeno detalhe à estrutura completa.",

  /** URL público do site (sem barra final). Usado no SEO, sitemap e partilhas. */
  siteUrl: "https://tomasabreuwork.github.io/murracas",

  phone: null as string | null, // ex.: "+351 912 345 678"
  email: null as string | null, // ex.: "geral@murracas.pt"
  whatsapp: null as string | null, // só dígitos com indicativo, ex.: "351912345678"

  address: {
    street: null as string | null,
    postalCode: null as string | null,
    city: null as string | null, // ex.: "Viseu" — também entra no SEO
    region: null as string | null,
    country: "PT",
    mapsUrl: null as string | null,
  },
  /** Zonas servidas (SEO local). ex.: ["Viseu", "Mangualde", "Tondela"] */
  areaServed: [] as string[],

  hours: null as { days: string; time: string }[] | null, // ex.: [{ days: "Seg–Sex", time: "08:00–18:00" }]

  social: {
    facebook: null as string | null,
    instagram: null as string | null,
    linkedin: null as string | null,
  },

  /** Mensagem que aparece já escrita ao abrir o WhatsApp pelo botão flutuante. */
  whatsappMessage: "Olá! Vim pelo site da MURRAÇAS e gostaria de pedir um orçamento.",

  /**
   * Envio do formulário para o seu email (site estático → serviço externo grátis).
   * Ver README, secção "Formulário de orçamento".
   * - Web3Forms:  formEndpoint "https://api.web3forms.com/submit" + formAccessKey "<chave>"
   * - Formspree:  formEndpoint "https://formspree.io/f/<id>"
   * - FormSubmit: formEndpoint "https://formsubmit.co/ajax/<email ou código>"
   * Se ficar a null, o formulário prepara um email (requer `email` acima).
   */
  formEndpoint: null as string | null,
  formAccessKey: null as string | null,
} as const;

export const nav = [
  { label: "Início", href: "#inicio" },
  { label: "Sobre", href: "#sobre" },
  { label: "Serviços", href: "#servicos" },
  { label: "Trabalhos", href: "#trabalhos" },
  { label: "Contactos", href: "#contacto" },
] as const;

export type ImageKey = keyof typeof import("./images.json");

export const hero = {
  /** Frase que surge por baixo do nome, ~2 s depois. */
  phrase: "Do metal, nascem novas possibilidades.",
  italicWord: "novas",
  imageDesktop: "soldador-faiscas" as ImageKey,
  imageMobile: "soldador-dourado" as ImageKey,
};

export const intro = {
  title: ["Mais do que trabalhar metal.", "Dar forma a ideias."],
  paragraphs: [
    "A MURRAÇAS é uma pequena empresa de serralharia e metalomecânica dedicada ao trabalho em ferro e aço inoxidável. Cada peça começa numa conversa e termina num trabalho pensado para o lugar onde vai viver.",
    "Trabalhamos por medida — do pequeno detalhe à estrutura completa — e estamos disponíveis para avaliar outros projetos dentro destas áreas, mediante consulta e orçamento.",
  ],
  images: [
    { image: "forja-ferro-incandescente" as ImageKey, alt: "Barra de ferro incandescente a sair da forja" },
    { image: "corte-perfil-aco" as ImageKey, alt: "Serralheiro a cortar um perfil de aço com faíscas" },
    { image: "escada-quadrada" as ImageKey, alt: "Escada com guardas metálicas vista de cima" },
  ],
};

export const materials = {
  title: "Tudo começa num perfil de metal.",
  items: [
    {
      name: "Ferro",
      text: "Robusto e versátil. A base de portões, gradeamentos, estruturas e peças que precisam de resistir ao tempo.",
    },
    {
      name: "Aço",
      text: "Resistência estrutural para vigas, suportes e construções onde a precisão do cálculo e da execução é essencial.",
    },
    {
      name: "Inox",
      text: "Durabilidade e acabamento. Ideal para guardas, corrimãos e superfícies expostas à humidade ou ao uso intenso.",
    },
  ],
};

export type Service = {
  id: string;
  title: string;
  text: string;
  image: ImageKey;
  alt: string;
};

export const services = {
  title: "O que fazemos",
  intro:
    "Seis formas de trabalhar o metal. Uma mesma exigência: rigor do primeiro corte ao último acabamento.",
  items: [
    {
      id: "serralharia",
      title: "Serralharia",
      text: "Trabalhos em ferro, estruturas metálicas, construções e soluções personalizadas.",
      image: "grelha-metalica",
      alt: "Serralheiro a trabalhar uma grelha metálica com faíscas",
    },
    {
      id: "soldadura",
      title: "Soldadura",
      text: "Serviços de soldadura e união de diferentes componentes metálicos, com juntas limpas e resistentes.",
      image: "soldador-mascara",
      alt: "Soldador com máscara de proteção durante uma soldadura",
    },
    {
      id: "inox",
      title: "Trabalhos em Inox",
      text: "Fabrico e transformação de aço inoxidável, com atenção ao acabamento e à durabilidade.",
      image: "guarda-inox",
      alt: "Guarda em aço inoxidável e vidro numa escada interior",
    },
    {
      id: "estruturas",
      title: "Estruturas Metálicas",
      text: "Construção e adaptação de estruturas de acordo com as necessidades de cada projeto.",
      image: "armazem-estrutura",
      alt: "Soldador a trabalhar numa estrutura metálica dentro de um armazém",
    },
    {
      id: "medida",
      title: "Projetos por Medida",
      text: "Soluções personalizadas, desde pequenas peças até trabalhos de maior dimensão.",
      image: "perfil-medida",
      alt: "Perfil metálico a ser cortado à medida, com faíscas",
    },
    {
      id: "outros",
      title: "Outros Trabalhos",
      text: "Tem um trabalho diferente em mente? Avaliamos outros serviços dentro destas áreas. Cada pedido é analisado individualmente, mediante orçamento.",
      image: "rebarbadora-faiscas",
      alt: "Faíscas de uma rebarbadora numa oficina escura",
    },
  ] satisfies Service[],
};

export type PortfolioCategory = "escadas" | "inox" | "estruturas" | "soldadura";

export const portfolio = {
  title: "Trabalhos",
  note: "Imagens ilustrativas. Os trabalhos realizados pela MURRAÇAS serão publicados em breve.",
  categories: [
    { id: "todos", label: "Todos" },
    { id: "escadas", label: "Escadas & Guardas" },
    { id: "inox", label: "Inox" },
    { id: "estruturas", label: "Estruturas" },
    { id: "soldadura", label: "Soldadura" },
  ] as const,
  items: [
    { image: "escada-metalica", title: "Escada metálica exterior", category: "escadas", alt: "Escada metálica com degraus em chapa xadrez e guardas", layout: "tall" },
    { image: "soldadura-arco", title: "Soldadura por arco", category: "soldadura", alt: "Soldadura por arco com faíscas azuladas", layout: "big" },
    { image: "corrimao-inox", title: "Corrimão em inox", category: "inox", alt: "Corrimão em aço inoxidável numa escada interior clara", layout: "wide" },
    { image: "estrutura-inox-soldadura", title: "Estrutura em chapa e perfil", category: "estruturas", alt: "Profissional a soldar uma estrutura metálica retangular", layout: "normal" },
    { image: "corrimao-curvo", title: "Guarda curva", category: "escadas", alt: "Guarda curva metálica ao longo de uma escada", layout: "tall" },
    { image: "guarda-inox", title: "Guarda em inox e vidro", category: "inox", alt: "Guarda em aço inoxidável com vidro", layout: "tall" },
    { image: "soldador-oficina", title: "Soldadura em oficina", category: "soldadura", alt: "Soldador com máscara a trabalhar numa peça", layout: "normal" },
    { image: "maquinacao-tubo", title: "Transformação de tubo", category: "estruturas", alt: "Maquinação de um tubo metálico de grande diâmetro", layout: "tall" },
    { image: "escada-quadrada", title: "Caixa de escada", category: "escadas", alt: "Caixa de escada quadrada com guardas metálicas", layout: "wide" },
    { image: "soldador-dourado", title: "Corte e soldadura", category: "soldadura", alt: "Soldador agachado a trabalhar com faíscas douradas", layout: "tall" },
  ] as { image: ImageKey; title: string; category: PortfolioCategory; alt: string; layout: "tall" | "wide" | "big" | "normal" }[],
};

export const contact = {
  title: "Tem um projeto em mente?",
  subtitle:
    "Explique-nos o que pretende. Estamos disponíveis para analisar o seu projeto e apresentar uma solução adequada.",
  workTypes: [
    "Serralharia",
    "Soldadura",
    "Trabalhos em Inox",
    "Estruturas Metálicas",
    "Projeto por medida",
    "Outro trabalho",
  ],
};

export const footer = {
  closing: "Feito com precisão. Pensado para durar.",
};

/** Créditos das imagens de demonstração (licença Pexels). */
export const imageCredits =
  "Imagens ilustrativas de demonstração, via Pexels (licença Pexels). Serão substituídas por fotografias de trabalhos da MURRAÇAS.";
