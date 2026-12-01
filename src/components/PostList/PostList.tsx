"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Box } from "@/components/Box/Box";
import { FadeIn } from "@/components/FadeIn/FadeIn";
import { Section } from "@/components/Section/Section";
import { LinkWithIcon } from "@/components/LinkWithIcon/LinkWithIcon";
import { TagPill } from "@/components/TagPill/TagPill";
import type { PostMetadata } from "@/lib/posts";
import { isPostTag, POST_TAGS, type PostTag } from "@/lib/tags";
import { dateFromString, isoDateFromString } from "@/utils/dates";
import styles from "./postList.module.css";

type Props = {
  posts: PostMetadata[];
};

export const PostList = ({ posts }: Props) => {
  const [activeTag, setActiveTag] = useState<PostTag | null>(null);

  // Read ?tag= after mount so the page can stay statically rendered
  useEffect(() => {
    const tag = new URLSearchParams(window.location.search).get("tag");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isPostTag(tag)) setActiveTag(tag);
  }, []);

  const selectTag = (tag: PostTag | null) => {
    setActiveTag(tag);
    const url = new URL(window.location.href);
    if (tag) url.searchParams.set("tag", tag);
    else url.searchParams.delete("tag");
    window.history.replaceState(null, "", url);
  };
  const toggleTag = (tag: PostTag) => selectTag(activeTag === tag ? null : tag);

  const visiblePosts = activeTag
    ? posts.filter((post) => post.tag === activeTag)
    : posts;

  return (
    <>
      <div
        className={`${styles.tags} s-t-md`}
        role="group"
        aria-label="Filter posts by tag"
      >
        {([null, ...POST_TAGS] as const).map((tag, index) => (
          <FadeIn key={tag ?? "all"} tagType="span" delay={0.35 + index * 0.08}>
            <TagPill
              active={activeTag === tag}
              onClick={() => (tag ? toggleTag(tag) : selectTag(null))}
            >
              {tag ?? "all"}
            </TagPill>
          </FadeIn>
        ))}
      </div>

      <Section>
        {visiblePosts.map((post, index) => (
          <FadeIn key={post.slug} delay={0.55 + index * 0.15}>
            <Box tagType="article" className="s-b-sm">
              <h3 className="s-b-xxs">
                <Link href={`/writing/${post.slug}`}>{post.title}</Link>
              </h3>
              <div className="bodysmall s-b-sm">
                <time dateTime={isoDateFromString(post.date)}>
                  {dateFromString(post.date)}
                </time>
              </div>
              <p className="body2 s-b-sm">{post.description}</p>
              <div className={styles.cardFooter}>
                <LinkWithIcon href={`/writing/${post.slug}`}>Read</LinkWithIcon>
                {post.tag && (
                  <span className="bodysmall semibold">#{post.tag}</span>
                )}
              </div>
            </Box>
          </FadeIn>
        ))}
      </Section>
    </>
  );
};
