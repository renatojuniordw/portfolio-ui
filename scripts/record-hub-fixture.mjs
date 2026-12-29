// Grava um snapshot das respostas do hub em tests/e2e/mock-hub/fixture.json,
// usado pelo mock do e2e. Uso: HUB_API_URL=http://localhost:11020 node scripts/record-hub-fixture.mjs
import { writeFileSync } from "node:fs";

const base = (process.env.HUB_API_URL ?? "").replace(/\/+$/, "");
if (!base) {
  console.error("Defina HUB_API_URL.");
  process.exit(1);
}

const get = async (path) => {
  const res = await fetch(`${base}${path}`, { signal: AbortSignal.timeout(60_000) });
  const body = await res.json().catch(() => null);
  return res.ok && body?.success ? body.data : null;
};

const enc = encodeURIComponent;
const fixture = { health: await get("/health"), categories: await get("/api/v1/categories") };
fixture.cases = (await get("/api/v1/cases?pageSize=100")) ?? [];
fixture.posts = (await get("/api/v1/posts?pageSize=100")) ?? [];
fixture.caseBySlug = {};
fixture.decisions = {};
fixture.summary = {};
for (const c of fixture.cases) {
  fixture.caseBySlug[c.slug] = await get(`/api/v1/cases/${enc(c.slug)}`);
  fixture.decisions[c.slug] = (await get(`/api/v1/projects/${enc(c.slug)}/decisions?pageSize=50`)) ?? [];
  fixture.summary[c.slug] = await get(`/api/v1/summary?target=project&project=${enc(c.slug)}`);
}
fixture.postBySlug = {};
fixture.tldr = {};
for (const p of fixture.posts) {
  fixture.postBySlug[p.slug] = await get(`/api/v1/posts/${enc(p.slug)}`);
  fixture.tldr[p.slug] = (await get(`/api/v1/posts/${enc(p.slug)}/tldr`))?.tldr ?? null;
}

writeFileSync("tests/e2e/mock-hub/fixture.json", JSON.stringify(fixture, null, 1) + "\n");
console.log(`cases=${fixture.cases.length} posts=${fixture.posts.length}`);
