// Hub falso para o e2e: serve o snapshot de fixture.json (gerado por scripts/record-hub-fixture.mjs).
// Assim o CI não depende do cortex. Uso: MOCK_HUB_PORT=11099 node tests/e2e/mock-hub/server.mjs
import { createServer } from "node:http";
import { readFileSync } from "node:fs";

const fx = JSON.parse(readFileSync(new URL("./fixture.json", import.meta.url), "utf8"));
const port = Number(process.env.MOCK_HUB_PORT ?? 11099);

const ok = (res, data) => send(res, 200, { success: true, data });
const notFound = (res) => send(res, 404, { success: false, error: { code: "NOT_FOUND", message: "Não encontrado." } });
function send(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Busca simples por termos em título/resumo; consultas longas (posts relacionados) devolvem tudo. */
function search(params) {
  const q = norm(params.get("q") ?? "");
  const terms = q.split(/\s+/).filter(Boolean);
  const match = (text) => q.length > 60 || terms.some((t) => norm(text).includes(t));
  if (params.get("contentKind") === "blog-post") {
    return fx.posts
      .filter((p) => match(`${p.title} ${p.summary}`))
      .map((p, i) => ({
        projectSlug: "portfolio-ui",
        path: `src/content/blog/${p.slug}.md`,
        title: p.title,
        heading: null,
        content: p.summary,
        contentKind: "blog-post",
        score: 1 - i * 0.01,
      }));
  }
  return fx.cases
    .filter((c) => match(`${c.title} ${c.summary}`))
    .map((c, i) => ({
      projectSlug: c.slug,
      path: "README.md",
      title: c.title,
      heading: null,
      content: c.summary,
      contentKind: null,
      score: 1 - i * 0.01,
    }));
}

createServer((req, res) => {
  const url = new URL(req.url ?? "/", "http://mock");
  const p = url.pathname;
  const seg = p.split("/").filter(Boolean).map(decodeURIComponent);

  if (p === "/health") return ok(res, fx.health);
  if (seg[0] !== "api" || seg[1] !== "v1") return notFound(res);

  const [, , kind, id, sub] = seg;
  if (kind === "categories") return ok(res, fx.categories);
  if (kind === "education") return ok(res, fx.education);
  if (kind === "profile" && id === "cv.pdf") {
    res.writeHead(200, { "Content-Type": "application/pdf" });
    return res.end("%PDF-1.4\n%%EOF\n");
  }
  if (kind === "profile") return ok(res, fx.profile);
  if (kind === "mcp") return ok(res, fx.mcpTools);
  if (kind === "cases") return id ? (fx.caseBySlug[id] ? ok(res, fx.caseBySlug[id]) : notFound(res)) : ok(res, fx.cases);
  if (kind === "posts") {
    if (!id) return ok(res, fx.posts);
    if (!fx.postBySlug[id]) return notFound(res);
    return sub === "tldr" ? ok(res, { tldr: fx.tldr[id] ?? "" }) : ok(res, fx.postBySlug[id]);
  }
  if (kind === "search") return ok(res, { hits: search(url.searchParams) });
  return notFound(res); // rota não mockada
}).listen(port, "127.0.0.1", () => console.log(`mock-hub em http://127.0.0.1:${port}`));
