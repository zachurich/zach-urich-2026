export const POST_TAGS = ["games", "career", "dev", "personal"] as const;

export type PostTag = (typeof POST_TAGS)[number];

export const isPostTag = (value: unknown): value is PostTag =>
  POST_TAGS.includes(value as PostTag);

export const tagHref = (tag: PostTag) => `/writing?tag=${tag}`;
