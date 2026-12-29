import { buildMetadata } from "@/lib/seo";
import { TreinoClient } from "./TreinoClient";

// Página pessoal: sem link no site, fora do sitemap e do robots.txt (listar lá anunciaria a URL).
export const generateMetadata = () =>
  buildMetadata({ title: "Meu treino", description: "Rotina semanal.", path: "/treino", noIndex: true });

export default function TreinoPage() {
  return <TreinoClient />;
}
