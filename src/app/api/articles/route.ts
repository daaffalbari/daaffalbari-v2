import { authorize, createArticle } from "@/lib/article-publisher.mjs";
import { getCmsPosts } from "@/lib/posts";

export async function POST(request: Request) {
  return createArticle(request, {
    hash: process.env.ARTICLE_API_KEY_SHA256,
    token: process.env.ARTICLE_GITHUB_TOKEN,
  });
}

export async function GET(request: Request) {
  const denied = authorize(request, process.env.ARTICLE_API_KEY_SHA256);
  if (denied) return denied;

  const articles = (await getCmsPosts()).map(({ slug, title, date }) => ({
    slug, title, date, url: `https://www.daaffalbari.tech/blog/${slug}`,
  }));
  return Response.json({
    publishingConfigured: Boolean(process.env.ARTICLE_GITHUB_TOKEN),
    articles,
  }, { headers: { "Cache-Control": "no-store" } });
}
