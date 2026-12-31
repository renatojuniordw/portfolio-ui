import path from "node:path";
import type { NextConfig } from "next";

const CSP_REPORT_ONLY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://images.unsplash.com https://www.google-analytics.com https://www.googletagmanager.com",
  "font-src 'self' data:",
  "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com",
  "frame-src https://www.instagram.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  output: "standalone",
  // Há um package-lock.json solto em ~/Developer; sem fixar a raiz, o Next a infere
  // lá e não encontra o tailwindcss.
  outputFileTracingRoot: path.join(__dirname),
  turbopack: { root: path.join(__dirname) },
  poweredByHeader: false,
  compress: true,
  // stale-while-revalidate das páginas ISR: o padrão do Next é 1 ano
  expireTime: 3600,
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  // shortcut: CSP só em Report-Only e com 'unsafe-inline' (GA e scripts inline do layout pedem nonce). Upgrade: nonce via proxy e CSP enforcing.
  // X-Frame-Options, nosniff, Referrer-Policy e HSTS vêm do proxy de produção; repetir aqui duplica.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Content-Security-Policy-Report-Only", value: CSP_REPORT_ONLY },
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
