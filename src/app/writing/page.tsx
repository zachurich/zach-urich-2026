import posts from "@/lib/posts";
import { Page } from "../../components/Page/Page";
import { PostList } from "@/components/PostList/PostList";
import { FadeIn } from "@/components/FadeIn/FadeIn";
import { Metadata } from "next";
import { AnimateWord } from "@/components/AnimateWord/AnimateWord";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Writing",
  description:
    "Posts by Zach Urich on web development, career, and various other topics.",
  path: "/writing",
});

export default function WritingPage() {
  const allPosts = posts.getAllPosts();
  return (
    <Page>
      <FadeIn>
        <h1>
          <AnimateWord>Thoughts</AnimateWord>
        </h1>
      </FadeIn>
      <FadeIn delay={0.35}>
        <div className="body2 heading2variant">
          semi-coherent writings on various topics
        </div>
      </FadeIn>

      <PostList posts={allPosts} />
    </Page>
  );
}
