// Gera versões WebP + AVIF responsivas de cada imagem em assets/source
// e um manifesto (dimensões + placeholder desfocado) usado pelo componente <Picture>.
// Uso: npm run images
import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const SRC = "assets/source";
const OUT = "public/images";
const WIDTHS = [480, 828, 1280, 1920];

await fs.mkdir(OUT, { recursive: true });
const files = (await fs.readdir(SRC)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
const manifest = {};

for (const file of files) {
  const name = path.parse(file).name;
  const input = sharp(path.join(SRC, file)).rotate();
  const { width, height } = await input.metadata();
  const widths = WIDTHS.filter((w) => w <= width);
  if (!widths.includes(Math.min(width, WIDTHS.at(-1)))) widths.push(Math.min(width, WIDTHS.at(-1)));

  for (const w of widths) {
    const resized = input.clone().resize({ width: w });
    await resized.clone().webp({ quality: 74 }).toFile(path.join(OUT, `${name}-${w}.webp`));
    await resized.clone().avif({ quality: 52, effort: 4 }).toFile(path.join(OUT, `${name}-${w}.avif`));
  }

  const blur = await input.clone().resize({ width: 16 }).webp({ quality: 40 }).toBuffer();
  manifest[name] = {
    width,
    height,
    widths: [...new Set(widths)].sort((a, b) => a - b),
    blur: `data:image/webp;base64,${blur.toString("base64")}`,
  };
  console.log("✓", name, widths.join(","));
}

// Imagem de partilha (Open Graph) 1200×630
await sharp(path.join(SRC, "soldador-faiscas.jpg"))
  .resize(1200, 630, { fit: "cover", position: "attention" })
  .modulate({ saturation: 0.75 })
  .jpeg({ quality: 82 })
  .toFile("public/og-image.jpg");

await fs.writeFile("src/content/images.json", JSON.stringify(manifest, null, 2));
console.log(`\n${files.length} imagens processadas.`);
