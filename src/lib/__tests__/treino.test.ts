import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TREINO } from "../treino";

describe("treino", () => {
  it("cobre a semana e toda foto referenciada existe", () => {
    expect(TREINO).toHaveLength(7);
    for (const ex of TREINO.flatMap((d) => d.exercicios)) {
      for (const i of [0, 1]) expect(existsSync(`public/treino/${ex.foto}/${i}.jpg`), ex.nome).toBe(true);
    }
  });

  it("não repete exercício no mesmo dia (o nome identifica as séries)", () => {
    for (const dia of TREINO) {
      expect(new Set(dia.exercicios.map((e) => e.nome)).size).toBe(dia.exercicios.length);
    }
  });
});
