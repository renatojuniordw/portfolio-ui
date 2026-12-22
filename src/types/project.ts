/** Área funcional do projeto (independente de stack, cor ou grupo). */
export type ProjectArea = "ia" | "automacao" | "frontend";

export type ProjectAccent = "ia" | "tech" | "barraco";

export interface ProjectThumbnail {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Origem da captura (registrada para manutenção; não é exibida). */
  source: string;
}

/**
 * Dados simples e serializáveis do card (vêm do hub). É o único formato de
 * projeto que pode atravessar a fronteira server → client.
 */
export interface ProjectCard {
  id: string;
  title: string;
  category: string;
  description: string;
  accent: ProjectAccent;
  techs: string[];
  areas: ProjectArea[];
  thumbnail?: ProjectThumbnail;
  link?: string;
  group?: "unificando";
  /** Estágio do projeto; omitir quando já está no ar. */
  status?: "em-desenvolvimento" | "desativado";
}
