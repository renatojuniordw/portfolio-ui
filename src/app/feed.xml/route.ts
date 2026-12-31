import { SOCIALS, PROFILE } from "@/lib/constants";
import { getPostSummaries } from "@/lib/blog";
import { isIsoDate } from "@/lib/dates";

export const revalidate = 300;

const XML_CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g;

const esc = (s: string) =>
  s
    .replace(XML_CONTROL_CHARS, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

export async function GET() {
  const site = SOCIALS.personal.site;
  const posts = (await getPostSummaries()).filter((p) => isIsoDate(p.date));
  const items = posts
    .map((p) => {
      const link = esc(`${site}/blog/${encodeURIComponent(p.slug)}`);
      return `<item><title>${esc(p.title)}</title><link>${link}</link><guid>${link}</guid><pubDate>${new Date(p.date).toUTCString()}</pubDate><description>${esc(p.description)}</description>${p.tags.map((t) => `<category>${esc(t)}</category>`).join("")}</item>`;
    })
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(`Blog | ${PROFILE.name}`)}</title><link>${site}/blog</link><description>Artigos sobre engenharia de software, IA e tecnologia.</description><language>pt-BR</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
