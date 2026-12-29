import { isMirror } from "@/lib/post-mirrors.mjs";
import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/data";
import { getMediumPosts } from "@/lib/medium";
import { getAllProjects } from "@/lib/projects";
import { getCmsPosts } from "@/lib/posts";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [mediumPosts, cmsPosts, projects] = await Promise.all([
    getMediumPosts(20),
    getCmsPosts(),
    getAllProjects(),
  ]);

  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/work`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...["break-my-ai", "universe"].map((slug) => ({
      url: `${SITE_URL}/${slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...projects.map((project) => ({
      url: `${SITE_URL}/work/${project.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...cmsPosts.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: post.date ? new Date(post.date) : undefined,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...mediumPosts
      .filter((post) => !isMirror(cmsPosts, post))
      .map((post) => ({
        url: `${SITE_URL}/blog/${post.slug}`,
        lastModified: new Date(post.pubDate),
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })),
  ];
}
