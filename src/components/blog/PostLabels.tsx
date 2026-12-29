import { Tag } from "@/components/ui/Tag";
import { postLabel } from "@/lib/blog-topics";
import type { BlogPostSummary } from "@/types/blog";

/** Um rótulo por card; sem `topic`/`series` no hub, mantém as tags. */
export function PostLabels({ post }: { post: BlogPostSummary }) {
  const label = postLabel(post);
  return (label ? [label] : post.tags).map((text) => <Tag key={text}>{text}</Tag>);
}
