"use client";

import { Suspense, useEffect, useId, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, BookOpen, Search, X } from "lucide-react";
import { BlogCard } from "@/components/blog/BlogCard";
import { PostLabels } from "@/components/blog/PostLabels";
import { TOPICS } from "@/lib/blog-topics";
import { formatPostDate, isIsoDate } from "@/lib/dates";
import { searchPosts } from "@/lib/search";
import type { BlogPostSummary } from "@/types/blog";
import type { SearchResult } from "@/lib/hub/types";

const URL_UPDATE_DELAY_MS = 250;
const SEMANTIC_DELAY_MS = 400;
const SEMANTIC_MIN_CHARS = 3;

/** Slugs sugeridos pela busca semântica do hub; qualquer falha devolve []. */
function useSemanticSlugs(query: string): string[] {
  const term = query.trim();
  const [found, setFound] = useState<{ term: string; slugs: string[] }>({ term: "", slugs: [] });

  useEffect(() => {
    if (term.length < SEMANTIC_MIN_CHARS) return;
    const ac = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?kind=blog-post&q=${encodeURIComponent(term)}`, { signal: ac.signal });
        const body = (await res.json()) as { success: boolean; data?: SearchResult[] };
        if (body.success && body.data) {
          setFound({ term, slugs: body.data.flatMap((r) => (r.slug ? [r.slug] : [])) });
        }
      } catch {
        // busca semântica é opcional: a local continua valendo
      }
    }, SEMANTIC_DELAY_MS);
    return () => {
      clearTimeout(timer);
      ac.abort();
    };
  }, [term]);

  return found.term === term ? found.slugs : [];
}

interface BlogIndexProps {
  /** Metadados dos artigos (sem Markdown), em ordem de publicação. */
  posts: BlogPostSummary[];
}

/**
 * Listagem do blog com busca local. O HTML estático (fallback do Suspense)
 * traz a listagem completa; no cliente, o termo fica sincronizado com `q`.
 */
export function BlogIndex({ posts }: BlogIndexProps) {
  return (
    <Suspense fallback={<BlogListing posts={posts} query="" />}>
      <SearchableBlog posts={posts} />
    </Suspense>
  );
}

function SearchableBlog({ posts }: BlogIndexProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";

  const [query, setQuery] = useState(urlQuery);
  const [syncedUrlQuery, setSyncedUrlQuery] = useState(urlQuery);
  const [lastWritten, setLastWritten] = useState(urlQuery);

  // A URL mudou por fora (voltar/avançar, link direto): reflete no campo.
  if (urlQuery !== syncedUrlQuery) {
    setSyncedUrlQuery(urlQuery);
    if (urlQuery !== lastWritten) setQuery(urlQuery);
  }

  // Grava o termo na URL com atraso e sem criar uma entrada por letra.
  useEffect(() => {
    if (query === urlQuery) return;
    const timer = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (query.trim()) params.set("q", query);
      else params.delete("q");
      const search = params.toString();
      setLastWritten(query);
      router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false });
    }, URL_UPDATE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [query, urlQuery, searchParams, pathname, router]);

  const requested = searchParams.get("categoria") ?? "";
  const topic = Object.hasOwn(TOPICS, requested) ? requested : "";

  const selectTopic = (next: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next) params.set("categoria", next);
    else params.delete("categoria");
    // leva junto o termo ainda não gravado, para o atraso da busca não se perder
    if (query.trim()) params.set("q", query);
    else params.delete("q");
    const search = params.toString();
    setLastWritten(query);
    router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false });
  };

  return (
    <BlogListing
      posts={posts}
      query={query}
      onQueryChange={setQuery}
      topic={topic}
      onTopicChange={selectTopic}
    />
  );
}

function BlogListing({
  posts,
  query,
  onQueryChange,
  topic = "",
  onTopicChange,
}: BlogIndexProps & {
  query: string;
  onQueryChange?: (query: string) => void;
  topic?: string;
  onTopicChange?: (topic: string) => void;
}) {
  const inputId = useId();
  const searching = query.trim().length > 0;
  const visible = topic ? posts.filter((p) => p.topic === topic) : posts;
  const results = searchPosts(visible, query);
  const topics = Object.entries(TOPICS).filter(([slug]) => posts.some((p) => p.topic === slug));
  const semanticSlugs = useSemanticSlugs(query);
  const localSlugs = new Set(results.map((p) => p.slug));
  const related = visible.filter((p) => semanticSlugs.includes(p.slug) && !localSlugs.has(p.slug));
  const [featured, ...remaining] = visible;

  return (
    <>
      <form
        role="search"
        action="/blog"
        method="get"
        onSubmit={(e) => e.preventDefault()}
        className="mb-12 max-w-xl"
      >
        <label htmlFor={inputId} className="mb-2 block text-sm font-medium text-text">
          Buscar artigos
        </label>
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          />
          <input
            id={inputId}
            name="q"
            type="search"
            value={query}
            onChange={(e) => onQueryChange?.(e.target.value)}
            placeholder="Título, assunto ou tag"
            autoComplete="off"
            enterKeyHint="search"
            className="h-12 w-full rounded-full border border-border bg-bg pl-11 pr-12 text-base text-text placeholder:text-muted focus:border-text [&::-webkit-search-cancel-button]:hidden"
          />
          {searching && (
            <button
              type="button"
              onClick={() => onQueryChange?.("")}
              aria-label="Limpar busca"
              className="absolute right-1 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-text-secondary hover:bg-surface-1 hover:text-text"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          )}
        </div>
        <p role="status" aria-live="polite" className="mt-2 text-sm text-text-secondary">
          {searching
            ? results.length === 1
              ? "1 artigo encontrado"
              : `${results.length} artigos encontrados`
            : ""}
        </p>
      </form>

      {topics.length > 0 && (
        <div role="group" aria-label="Filtrar por categoria" className="-mt-6 mb-12 flex flex-wrap gap-2">
          {[["", "Todos"], ...topics].map(([slug, name]) => (
            <button
              key={slug}
              type="button"
              aria-pressed={topic === slug}
              onClick={() => onTopicChange?.(slug)}
              className="min-h-11 rounded-full border border-border px-5 text-sm font-medium text-text-secondary hover:border-text hover:text-text aria-pressed:border-text aria-pressed:bg-text aria-pressed:text-bg"
            >
              {name}
              <span className="ml-2 font-mono text-xs tabular-nums opacity-70">
                {slug ? posts.filter((p) => p.topic === slug).length : posts.length}
              </span>
            </button>
          ))}
        </div>
      )}

      {searching && topic && (
        <p className="mb-6 text-sm text-text-secondary">
          Filtrando em {TOPICS[topic]} ·{" "}
          <button type="button" onClick={() => onTopicChange?.("")} className="min-h-11 underline hover:text-text">
            buscar em todos
          </button>
        </p>
      )}

      {visible.length === 0 && !searching ? (
        <p className="text-text-secondary text-lg">Nenhum artigo publicado ainda. Volte em breve!</p>
      ) : searching ? (
        <>
        {results.length > 0 ? (
          <section aria-labelledby="resultados-busca">
            <h2 id="resultados-busca" className="sr-only">
              Resultados da busca
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {results.map((post) => (
                <BlogCard key={post.slug} post={post} />
              ))}
            </div>
          </section>
        ) : (
          <div className="rounded-3xl border border-border p-8 text-center">
            <p className="text-text-secondary">
              Nenhum artigo encontrado para “{query.trim()}”.
            </p>
            <button
              type="button"
              onClick={() => onQueryChange?.("")}
              className="mt-4 min-h-11 rounded-full border border-border px-5 text-sm font-medium text-text hover:border-text"
            >
              Limpar busca
            </button>
          </div>
        )}
        {related.length > 0 && (
          <section aria-labelledby="busca-semantica" className="mt-12">
            <h2 id="busca-semantica" className="mb-6 text-xs font-medium uppercase tracking-widest text-muted">
              Relacionados pelo sentido da busca
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {related.map((post) => (
                <BlogCard key={post.slug} post={post} />
              ))}
            </div>
          </section>
        )}
        </>
      ) : (
        <>
          {featured && <FeaturedPost post={featured} />}
          {remaining.length > 0 && (
            <section aria-labelledby="mais-artigos">
              <h2
                id="mais-artigos"
                className="text-xs font-medium text-muted uppercase tracking-widest mb-6"
              >
                Mais artigos
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {remaining.map((post) => (
                  <BlogCard key={post.slug} post={post} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </>
  );
}

function FeaturedPost({ post }: { post: BlogPostSummary }) {
  return (
    <section aria-labelledby="artigo-destaque" className="mb-16">
      <h2
        id="artigo-destaque"
        className="text-xs font-medium text-muted uppercase tracking-widest mb-4"
      >
        Em destaque
      </h2>
      <Link
        href={`/blog/${post.slug}`}
        className="group block p-8 md:p-12 project-card hover:border-text transition-colors duration-300"
      >
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-3 text-sm text-text-secondary mb-4">
              <time dateTime={isIsoDate(post.date) ? post.date : undefined} className="text-muted">
                {formatPostDate(post.date)}
              </time>
              <span aria-hidden="true" className="text-muted">
                ·
              </span>
              <span className="flex items-center gap-1.5">
                <BookOpen aria-hidden="true" className="w-3.5 h-3.5" />
                {post.readingTime} de leitura
              </span>
            </div>

            <h3 className="text-2xl md:text-3xl font-display font-bold text-text mb-4 group-hover:text-text-secondary transition-colors">
              {post.title}
            </h3>

            <p className="text-text-secondary leading-relaxed line-clamp-3 max-w-2xl">
              {post.description}
            </p>

            <div className="flex flex-wrap gap-2 mt-6">
              <PostLabels post={post} />
            </div>
          </div>

          <div className="shrink-0 self-end md:self-center">
            <span className="flex items-center gap-2 text-sm font-medium text-text group-hover:gap-3 transition-all">
              Ler artigo
              <ArrowRight aria-hidden="true" className="w-4 h-4" />
            </span>
          </div>
        </div>
      </Link>
    </section>
  );
}
