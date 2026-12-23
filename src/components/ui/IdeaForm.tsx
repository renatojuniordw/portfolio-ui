"use client";

import { useState } from "react";

type State = { kind: "idle" } | { kind: "sending" } | { kind: "ok"; duplicate: boolean } | { kind: "error"; message: string };

export function IdeaForm() {
  const [text, setText] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState({ kind: "sending" });
    try {
      const res = await fetch("/api/ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const body = await res.json();
      if (!body.success) return setState({ kind: "error", message: body.error?.message ?? "Erro ao enviar." });
      setText("");
      setState({ kind: "ok", duplicate: body.data.duplicate });
    } catch {
      setState({ kind: "error", message: "Sem conexão. Tente de novo." });
    }
  }

  return (
    <form onSubmit={submit} className="mt-4 rounded-2xl border border-border bg-surface-1/60 p-5">
      <label htmlFor="ideia" className="mb-2 block text-xs font-medium uppercase tracking-widest text-muted">
        Tem uma ideia de projeto?
      </label>
      <textarea
        id="ideia"
        value={text}
        onChange={(e) => setText(e.target.value)}
        minLength={10}
        maxLength={500}
        required
        rows={3}
        placeholder="Conte em poucas linhas (sem e-mail ou telefone)."
        className="w-full rounded-xl border border-border bg-bg p-3 text-text"
      />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <span aria-live="polite" className="text-sm text-text-secondary">
          {state.kind === "ok" && (state.duplicate ? "Recebido: ideia parecida já era conhecida." : "Recebido, obrigado!")}
          {state.kind === "error" && state.message}
        </span>
        <button
          type="submit"
          disabled={state.kind === "sending"}
          className="inline-flex min-h-11 items-center rounded-full border border-border bg-bg px-5 text-sm font-medium text-text transition-colors hover:bg-text hover:text-bg disabled:opacity-50"
        >
          {state.kind === "sending" ? "Enviando…" : "Enviar ideia"}
        </button>
      </div>
    </form>
  );
}
