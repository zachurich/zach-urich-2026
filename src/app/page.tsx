import Link from "next/link";
import { Page } from "@/components/Page/Page";
import { FadeIn } from "@/components/FadeIn/FadeIn";
import { List } from "@/components/List/List";
import posts from "@/lib/posts";
import { dateFromString, isoDateFromString } from "@/utils/dates";
import { Section } from "@/components/Section/Section";
import { LinkWithIcon } from "@/components/LinkWithIcon/LinkWithIcon";
import github from "@/lib/github";
import { Box } from "@/components/Box/Box";
import { LineItem } from "@/components/LineItem/LineItem";
import { Cta } from "@/components/Cta/Cta";
import { Metadata } from "next";
import Image from "next/image";
import { getAtprotoProfile } from "@/lib/atproto";
import { JsonLd } from "@/components/JsonLd/JsonLd";
import { SITE_NAME, SITE_URL, jsonLdPerson, pageMetadata } from "@/lib/seo";

import styles from "./home.module.css";

export const metadata: Metadata = pageMetadata({ path: "/" });

export default async function Home() {
  const profile = await getAtprotoProfile();
  const recentPosts = posts.getSomePosts(3);
  const commits = await github.getLatestUserCommits({
    limitPerRepo: 3,
    maxRepos: 5,
  });
  return (
    <Page>
      <JsonLd
        data={{
          "@graph": [
            jsonLdPerson,
            {
              "@type": "WebSite",
              "@id": `${SITE_URL}/#website`,
              name: SITE_NAME,
              url: SITE_URL,
              author: { "@id": jsonLdPerson["@id"] },
            },
          ],
        }}
      />
      <div className={styles.intro}>
        <Image
          className="s-r-xs"
          src={profile?.avatarUrl ?? "/bsky-avatar.png"}
          alt="me with the ocean behind"
          width={150}
          height={150}
          loading="eager"
        />
        <div>
          <FadeIn>
            <h1>hello! my name is zach</h1>
          </FadeIn>
          <FadeIn delay={0.35}>
            <div className="body2 heading2variant">
              {"i build stuff on the web and have a knack for creativity."}
            </div>
          </FadeIn>
        </div>
      </div>
      <Section className="s-b-xxl">
        <FadeIn delay={0.45}>
          <h2 className="s-b-sm">Recent thoughts</h2>
        </FadeIn>
        {recentPosts.map((post, index) => (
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
              <LinkWithIcon href={`/writing/${post.slug}`}>Read</LinkWithIcon>
            </Box>
          </FadeIn>
        ))}
        <FadeIn delay={0.55 + recentPosts.length * 0.15}>
          <Cta className="s-t-lg" href="/writing">
            Read more
          </Cta>
        </FadeIn>
      </Section>
      <Section>
        <FadeIn delay={0.65}>
          <h2 className="s-b-sm">Activity log</h2>
        </FadeIn>
        <FadeIn delay={0.75}>
          <Box>
            <List>
              {commits.map((commit) => (
                <LineItem key={commit.sha}>
                  <LinkWithIcon href={commit.url}>
                    {commit.message.slice(0, 50)}
                    <span className="bodysmall">
                      {" "}
                      [{commit.sha.slice(0, 7)}]
                    </span>
                  </LinkWithIcon>
                  <p className="bodysmall s-t-sm">{commit.date}</p>
                </LineItem>
              ))}
            </List>
          </Box>
        </FadeIn>
        <FadeIn delay={0.55 + recentPosts.length * 0.15}>
          <Cta
            className="s-t-lg"
            href="https://github.com/zachurich?tab=overview"
          >
            See more
          </Cta>
        </FadeIn>
      </Section>
    </Page>
  );
}
