import type { NextConfig } from "next";

// No GitHub Pages o site é servido em /murracas. Em desenvolvimento, na raiz.
// Ao mudar para um domínio próprio, defina BASE_PATH como "" (ver README).
const BASE_PATH = "/murracas";
const basePath = process.env.NODE_ENV === "production" ? BASE_PATH : "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  reactStrictMode: true,
};

export default nextConfig;
