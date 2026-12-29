# Connect a personal assistant to the blog

Import [the OpenAPI 3.1 definition](https://www.daaffalbari.tech/api/articles/openapi.json) as an HTTP tool.
Select Bearer authentication and paste the **article key** into the assistant's secret field.
The client should send `Authorization: Bearer <article key>`. Keep credentials out of prompts and tool arguments.
Use the `www` hostname directly so redirects cannot drop the authorization header.

## Instructions for the assistant

> Write the article in Markdown. Match my conversational style, avoid em dashes, and keep claims grounded in the material I provide. Check listPublishedArticles for existing topics and slugs. Submit the full article to submitArticle with publish set to false for validation. Keep drafts in the conversation. Only set publish to true when I ask you to publish. Use exactly the same slug and article. A committed result means deployment is pending. Check listPublishedArticles for the slug before saying it is live. Give me the article URL and the Medium import link. If the slug already exists, stop and tell me. Never generate another slug to work around a conflict.

## HTTP clients

Both operations require the same bearer key. Use `GET https://www.daaffalbari.tech/api/articles`
to see published CMS articles in the current production deployment.
Use `POST https://www.daaffalbari.tech/api/articles` with `Content-Type: application/json`.
This example validates without writing anything.

```json
{
  "slug": "why-i-test-streaming-replies",
  "title": "Why I test streaming replies one chunk at a time",
  "excerpt": "A short example of what can go wrong between two chunks.",
  "tags": ["React", "Streaming"],
  "body": "One missing word sent me looking at the network tab.\n\n## The split\n\nThe first chunk ended halfway through a name.",
  "publish": false
}
```

The body accepts Markdown with headings, lists, links, code fences, and images hosted at existing URLs.
Leave out YAML front matter. The server sets the publication date in UTC.
The request limit is 512 KiB, including up to 100,000 characters of Markdown.

- **200** on POST means validation passed. It does not reserve the slug or store the article.
- **201** means GitHub created the public post. The response includes the commit, URL and Medium link. The production build and [Medium workflow](CMS_SETUP.md#sending-a-published-article-to-medium) run separately.
- **409** means an existing post or a write conflict. Compare the published list before proceeding.
- **400, 413, 415, 422** indicate an input error. Fix the request before retrying.
- **401** means the article key is missing or invalid. **503** means a server credential is missing.
- **502** means GitHub access failed or the outcome is uncertain. Check the repository for the same slug before retrying.

There is no update, delete or private draft operation. The repository is public, so even a draft committed there would be readable.

## Server credentials and rotation

Set both variables as production secrets in Vercel and redeploy after changing either one.

- `ARTICLE_API_KEY_SHA256` holds the lowercase hex SHA-256 digest of a random 32-byte base64url key, hashed as the exact text sent by the assistant. Only the assistant needs the raw key. Rotate it if it is disclosed.
- `ARTICLE_GITHUB_TOKEN` holds a fine-grained GitHub token for `daaffalbari/daaffalbari-v2` with Contents read and write. Renew it before its expiration. Never give it to the assistant.

The server only creates `src/content/posts/<slug>.mdoc` on `main`. It sends no replacement SHA.
Run `node --test scripts/article-publisher.test.mjs` to test the contract without a live publish.
