import manifest from "@/content/images.json";
import type { ImageKey } from "@/content/site";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

type Entry = { width: number; height: number; widths: number[]; blur: string };
const data = manifest as Record<string, Entry>;

export function srcSet(name: ImageKey, ext: "avif" | "webp") {
  return data[name].widths.map((w) => `${BASE}/images/${name}-${w}.${ext} ${w}w`).join(", ");
}

export function imageUrl(name: ImageKey, width = 1280) {
  const e = data[name];
  const w = e.widths.reduce((best, cur) => (Math.abs(cur - width) < Math.abs(best - width) ? cur : best));
  return `${BASE}/images/${name}-${w}.webp`;
}

export function imageRatio(name: ImageKey) {
  return data[name].width / data[name].height;
}

type Props = {
  name: ImageKey;
  alt: string;
  sizes: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  /** Imagem alternativa para ecrãs pequenos (art direction). */
  mobile?: ImageKey;
  style?: React.CSSProperties;
};

/**
 * <picture> com AVIF + WebP responsivos, lazy loading e placeholder desfocado.
 * Gerado por `npm run images`.
 */
export default function Picture({ name, alt, sizes, className, imgClassName, priority, mobile, style }: Props) {
  const e = data[name];
  return (
    <picture className={className} style={style}>
      {mobile && <source media="(max-width: 767px)" type="image/avif" srcSet={srcSet(mobile, "avif")} sizes="100vw" />}
      {mobile && <source media="(max-width: 767px)" type="image/webp" srcSet={srcSet(mobile, "webp")} sizes="100vw" />}
      <source type="image/avif" srcSet={srcSet(name, "avif")} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(name, "webp")} sizes={sizes} />
      <img
        src={imageUrl(name)}
        alt={alt}
        width={e.width}
        height={e.height}
        loading={priority ? "eager" : "lazy"}
        decoding={priority ? "sync" : "async"}
        fetchPriority={priority ? "high" : "auto"}
        className={imgClassName}
        style={{ backgroundImage: `url(${(mobile ? data[mobile] : e).blur})`, backgroundSize: "cover" }}
      />
    </picture>
  );
}
