import { dateFromString } from "@/utils/dates";
import type { PostTag } from "@/lib/tags";
import { MDXContent } from "mdx/types";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export type ContentType = "posts" | "pages";

export interface ContentMetadata {
  title: string;
  date: string;
  description: string;
  slug: string;
  tag?: PostTag;
  /** When true, only shown on non-production deployments (see `showPreviewContent`). */
  preview?: boolean;
}

/**
 * Preview content is visible everywhere except production, unless
 * PREVIEW=true (used by the staging Vercel project, which
 * also builds from main and so reports VERCEL_ENV=production).
 */
export const showPreviewContent =
  process.env.PREVIEW === "true" ||
  process.env.VERCEL_ENV !== "production";

// Keep the "src/content" literal inline so the build can trace just this
// folder instead of the whole project.
const contentDir = (contentType: ContentType) =>
  join(process.cwd(), "src/content", contentType);

const sortByDateDesc = (a: ContentMetadata, b: ContentMetadata) =>
  new Date(b.date).getTime() - new Date(a.date).getTime();

function getContentSlugs(contentType: ContentType): string[] {
  const dir = contentDir(contentType);
  return readdirSync(dir)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => f.replace(/\.mdx$/, ""))
    .filter(
      (slug) =>
        showPreviewContent || !getContentMetadata(contentType, slug).preview,
    );
}

function getContentMetadata(
  contentType: ContentType,
  slug: string,
): ContentMetadata {
  const dir = contentDir(contentType);
  const file = readFileSync(join(dir, `${slug}.mdx`), "utf-8");
  const match = file.match(/export const metadata = ({[\s\S]*?});/);
  if (!match) throw new Error(`No metadata found in ${slug}.mdx`);
  // Safe: only runs on our own build-time content files
  const data = new Function(`return ${match[1]}`)() as Omit<
    ContentMetadata,
    "slug"
  >;
  return { ...data, slug, date: dateFromString(data.date) };
}

function getAllContent(contentType: ContentType): ContentMetadata[] {
  return getContentSlugs(contentType)
    .map((slug) => getContentMetadata(contentType, slug))
    .sort(sortByDateDesc);
}

function getSomeContent(
  contentType: ContentType,
  count: number,
): ContentMetadata[] {
  return getContentSlugs(contentType)
    .map((slug) => getContentMetadata(contentType, slug))
    .sort(sortByDateDesc)
    .slice(0, count);
}

async function getContentBySlug(
  contentType: ContentType,
  slug: string,
): Promise<MDXContent> {
  const { default: ContentMdx }: { default: MDXContent } = await import(
    `@/content/${contentType}/${slug}.mdx`
  );

  return ContentMdx;
}

const mdx = {
  getContentSlugs,
  getContentMetadata,
  getAllContent,
  getSomeContent,
  getContentBySlug,
};

export default mdx;
