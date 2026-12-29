import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Há um package-lock.json solto em ~/Developer; sem fixar a raiz, o Next a infere
  // lá e não encontra o tailwindcss.
  outputFileTracingRoot: path.join(__dirname),
  turbopack: { root: path.join(__dirname) },
  poweredByHeader: false,
  compress: true,
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  // shortcut: sem CSP, o GA e os scripts inline do layout exigiriam nonce. Upgrade: CSP com nonce via proxy.
  // X-Frame-Options, nosniff, Referrer-Policy e HSTS vêm do proxy de produção; repetir aqui duplica.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.renatobezerra.com.br" }],
        destination: "https://renatobezerra.com.br/:path*",
        permanent: true,
      },
      {
        source: "/projetos/unificando",
        destination: "/projetos/unificando/automacao",
        permanent: true,
      },
      {
        source: "/projetos/loja-doces",
        destination: "/projetos/mundo-do-chocolate",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
