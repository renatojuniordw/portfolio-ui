"use client";

import Image from "next/image";
import { useState, useSyncExternalStore } from "react";
import { ORIENTACOES, TREINO, type Exercicio } from "@/lib/treino";
import { cn } from "@/lib/utils";

const KEY = "treino-series";
const listeners = new Set<() => void>();
let memoria: string | null = null; // vale quando o storage está bloqueado

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

const lerSalvo = () => {
  try {
    return window.localStorage.getItem(KEY) ?? memoria ?? "";
  } catch {
    return memoria ?? "";
  }
};

/** Séries feitas hoje; o que foi salvo em outro dia é ignorado. */
function seriesDeHoje(salvo: string): string[] {
  try {
    const { data, feitas } = JSON.parse(salvo);
    return data === new Date().toDateString() && Array.isArray(feitas) ? feitas : [];
  } catch {
    return [];
  }
}

function alternarSerie(id: string) {
  const feitas = seriesDeHoje(lerSalvo());
  memoria = JSON.stringify({
    data: new Date().toDateString(),
    feitas: feitas.includes(id) ? feitas.filter((f) => f !== id) : [...feitas, id],
  });
  try {
    window.localStorage.setItem(KEY, memoria);
  } catch {
    // sem storage: fica só na memória desta visita.
  }
  listeners.forEach((cb) => cb());
}

// 0 = segunda, como em TREINO.
const hoje = () => (new Date().getDay() + 6) % 7;

function Demonstracao({ exercicio }: { exercicio: Exercicio }) {
  // Toque: automático → parado no início → parado no fim.
  const [fase, setFase] = useState(0);
  const estado = ["automático", "início", "fim"][fase];

  return (
    <button
      type="button"
      onClick={() => setFase((f) => (f + 1) % 3)}
      aria-label={`${exercicio.nome}: foto em modo ${estado}. Tocar para mudar.`}
      className={cn("treino-demo", fase === 1 && "treino-demo-inicio", fase === 2 && "treino-demo-fim")}
    >
      {["início", "fim"].map((momento, i) => (
        <span key={momento} className="relative block aspect-[3/2] overflow-hidden rounded-xl bg-black">
          <Image
            src={`/treino/${exercicio.foto}/${i}.jpg`}
            alt={`${exercicio.nome}: ${momento}`}
            fill
            sizes="(max-width: 640px) 100vw, 600px"
            className="object-contain"
          />
          <span className="absolute bottom-2 left-2 rounded-full bg-black/70 px-2.5 py-0.5 text-xs font-medium text-white">
            {momento}
          </span>
        </span>
      ))}
    </button>
  );
}

export function TreinoClient() {
  const salvo = useSyncExternalStore(subscribe, lerSalvo, () => "");
  const diaDeHoje = useSyncExternalStore(subscribe, hoje, () => 0);
  const [escolhido, setEscolhido] = useState<number | null>(null);
  const indice = escolhido ?? diaDeHoje;
  const dia = TREINO[indice];
  const feitas = seriesDeHoje(salvo);
  const idSerie = (ex: Exercicio, s: number) => `${indice}-${ex.nome}-${s}`;
  const concluido = (ex: Exercicio) => Array.from({ length: ex.series }, (_, s) => idSerie(ex, s)).every((id) => feitas.includes(id));

  return (
    <div className="mx-auto max-w-xl px-4 pt-6 pb-16">
      <h1 className="font-display text-2xl font-bold tracking-tight">Meu treino</h1>

      <nav aria-label="Dias da semana" className="sticky top-0 z-10 -mx-4 border-b border-border/60 bg-bg px-4 py-3">
        <ul className="grid grid-cols-7 gap-1">
          {TREINO.map((d, i) => (
            <li key={d.curto}>
              <button
                type="button"
                onClick={() => {
                  setEscolhido(i);
                  window.scrollTo({ top: 0 });
                }}
                aria-current={i === indice ? "true" : undefined}
                className={cn(
                  "min-h-11 w-full rounded-xl border text-sm font-medium",
                  i === indice ? "border-tech bg-tech text-on-accent" : "border-border bg-surface-1 text-text",
                )}
              >
                {d.curto}
                {i === diaDeHoje && <span className="sr-only"> (hoje)</span>}
                <span aria-hidden="true" className="block text-[10px] leading-none">
                  {i === diaDeHoje ? "●" : "\u00a0"}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <h2 className="mt-4 font-display text-xl font-bold">{dia.titulo}</h2>
      {dia.exercicios.length > 0 && (
        <p className="text-sm text-text-secondary">
          {dia.exercicios.filter(concluido).length} de {dia.exercicios.length} exercícios feitos
        </p>
      )}
      {dia.nota && <p className="mt-2 text-text-secondary">{dia.nota}</p>}

      <ol className="mt-4 flex flex-col gap-4">
        {dia.exercicios.map((ex, n) => (
          <li key={`${indice}-${ex.nome}`} className="rounded-2xl border border-border bg-surface-1 p-3">
            <p className="text-xs font-medium uppercase tracking-widest text-muted">
              Exercício {n + 1} {concluido(ex) && "· ✓ feito"}
            </p>
            <h3 className="text-lg font-semibold">{ex.nome}</h3>
            <p className="mb-3 font-medium text-tech">
              {ex.series} séries × {ex.reps} repetições
            </p>
            {/* Feito: o card encolhe; desmarcar uma série reabre. */}
            {!concluido(ex) && (
              <>
                <Demonstracao exercicio={ex} />
                <div className="mt-3 space-y-1.5 text-sm text-text-secondary">
                  <p>
                    <strong className="text-text">Como reconhecer:</strong> {ex.reconhecer}
                  </p>
                  <p>
                    <strong className="text-text">Movimento:</strong> {ex.movimento}
                  </p>
                </div>
              </>
            )}
            <div className="mt-3 flex gap-2">
              {Array.from({ length: ex.series }, (_, s) => {
                const id = idSerie(ex, s);
                const feita = feitas.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => alternarSerie(id)}
                    aria-pressed={feita}
                    className={cn(
                      "min-h-12 flex-1 rounded-xl border text-sm font-medium",
                      feita ? "border-tech bg-tech text-on-accent" : "border-border bg-bg text-text",
                    )}
                  >
                    {feita ? "✓ " : ""}Série {s + 1}
                  </button>
                );
              })}
            </div>
          </li>
        ))}
      </ol>

      <p className="mt-6 rounded-2xl bg-surface-2 p-4 text-sm text-text-secondary">{ORIENTACOES}</p>
    </div>
  );
}
