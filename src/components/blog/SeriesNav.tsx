import Link from "next/link";
import { seriesName, seriesPosts } from "@/lib/blog-topics";
import type { BlogPostSummary } from "@/types/blog";

/** Índice da série com anterior/próximo; some enquanto houver menos de 2 artigos publicados. */
export function SeriesNav({ slug, series, posts }: { slug: string; series: string; posts: BlogPostSummary[] }) {
  const items = seriesPosts(series, posts);
  const index = items.findIndex((p) => p.slug === slug);
  if (items.length < 2 || index < 0) return null;

  const neighbors = [
    { label: "Anterior", post: items[index - 1] },
    { label: "Próximo", post: items[index + 1] },
  ];
  const link = "inline-flex min-h-11 items-center hover:text-text transition-colors";

  return (
    <nav aria-label={`Série ${seriesName(series)}`} className="mt-12 rounded-xl border border-border bg-surface-1 p-5">
      <p className="mb-2 text-sm font-semibold text-text">Série: {seriesName(series)}</p>
      <ol className="list-decimal pl-5 text-text-secondary">
        {items.map((p) => (
          <li key={p.slug}>
            {p.slug === slug ? (
              <span aria-current="page" className="inline-flex min-h-11 items-center font-medium text-text">
                {p.title}
              </span>
            ) : (
              <Link href={`/blog/${p.slug}`} className={link}>
                {p.title}
              </Link>
            )}
          </li>
        ))}
      </ol>
      <div className="mt-3 flex flex-wrap justify-between gap-4 border-t border-border pt-3 text-sm text-text-secondary">
        {neighbors.map(
          ({ label, post }) =>
            post && (
              <Link key={label} href={`/blog/${post.slug}`} className={`${link} last:ml-auto`}>
                {label}: {post.title}
              </Link>
            ),
        )}
      </div>
    </nav>
  );
}
