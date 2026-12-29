import { z } from "zod";
import { articleSchema } from "@/lib/article-publisher.mjs";

export const dynamic = "force-static";

const summary = z.object({
  slug: z.string(),
  title: z.string(),
  url: z.string(),
});

function response(description: string, type: z.ZodType) {
  return {
    description,
    content: { "application/json": { schema: z.toJSONSchema(type) } },
  };
}

const failure = response("Check the error before retrying. Never change the slug to bypass a conflict.",
  z.looseObject({ error: z.string() }));

export function GET() {
  return Response.json({
    openapi: "3.1.0",
    info: {
      title: "Daffa Albari article publisher",
      version: "1.0.0",
      description: "Write Markdown for the portfolio, validate it, then publish only when requested. Website deployment follows the GitHub commit.",
    },
    servers: [{ url: "https://www.daaffalbari.tech" }],
    components: { securitySchemes: { articleKey: { type: "http", scheme: "bearer" } } },
    security: [{ articleKey: [] }],
    paths: {
      "/api/articles": {
        get: {
          operationId: "listPublishedArticles",
          summary: "List website articles in the current deployment and check publishing configuration",
          responses: {
            "200": response("Published articles", z.object({
              articles: z.array(summary.extend({ date: z.string() })),
              publishingConfigured: z.boolean(),
            })),
            default: failure,
          },
        },
        post: {
          operationId: "submitArticle",
          summary: "Validate a Markdown article or explicitly publish it as a new post",
          description: "Send publish=false to validate without saving. Set publish=true only when the user requests public publication. Never overwrite articles. After a 201, check listPublishedArticles for deployment.",
          requestBody: {
            required: true,
            content: { "application/json": { schema: z.toJSONSchema(articleSchema, { io: "input" }) } },
          },
          responses: {
            "200": response("Valid, no changes saved", summary.extend({
              status: z.literal("validated"), publishedAt: z.string(), publishingConfigured: z.boolean(),
            })),
            "201": response("Committed to main, deployment pending", summary.extend({
              status: z.literal("committed"), publishedAt: z.string(), commit: z.string(), medium: z.string(),
            })),
            "409": failure,
            default: failure,
          },
        },
      },
    },
  });
}
