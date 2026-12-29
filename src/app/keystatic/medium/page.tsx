import Link from "next/link";
import { SITE_URL } from "@/lib/data";
import { getMediumPosts } from "@/lib/medium";
import { mediumStory } from "@/lib/medium-story.mjs";
import { isMirror } from "@/lib/post-mirrors.mjs";
import { getCmsPost, getCmsPosts } from "@/lib/posts";
import { ImportActions } from "./ImportActions";
import styles from "./medium.module.css";

export const metadata = {
  title: "Publish on Medium",
  robots: { index: false, follow: false },
};

export default async function MediumPage({
  searchParams,
}: {
  searchParams: Promise<{ post?: string }>;
}) {
  const { post } = await searchParams;
  const [posts, recent] = await Promise.all([getCmsPosts(), getMediumPosts(20)]);
  const selected = post ? posts.find((p) => p.slug === post) : posts[0];
  const entry = selected && await getCmsPost(selected.slug);
  const story = entry && mediumStory(entry.meta, entry.node, SITE_URL);
  const match = selected && recent.find((p) => isMirror([selected], p));

  return (
    <main className={`page case-page ${styles.desk}`}>
      <Link href="/keystatic" className="lnk">← Back to Keystatic</Link>
      <h1>Publish on Medium</h1>
      {story && selected ? (
        <section className={styles.sheet}>
          <p className="eyebrow">Portfolio · {selected.date}</p>
          <h2>{story.title}</h2>
          {match ? (
            <p>A matching story is already in your <a href={match.link} className="lnk">Medium feed</a>.</p>
          ) : (
            <>
              <p>Paste the copied link into Medium, choose <strong>Import</strong>, then review the story and select <strong>Publish</strong>.</p>
              <p>Check your Medium stories first. The recent feed can miss older or newly published copies.</p>
            </>
          )}
          <ImportActions key={selected.slug} url={story.canonicalUrl} html={story.content} matched={!!match} />
        </section>
      ) : (
        <p>{post ? "This post isn’t published on the website." : "No published posts yet."}</p>
      )}
      <h2>Published on the website</h2>
      {posts.map((item) => (
        <Link key={item.slug} href={`/keystatic/medium?post=${encodeURIComponent(item.slug)}`}
          aria-current={item.slug === selected?.slug ? "page" : undefined} className={styles.row}>
          <span>{item.title}</span>
          <small>{recent.some((p) => isMirror([item], p)) ? "On Medium" : item.date}</small>
        </Link>
      ))}
    </main>
  );
}
