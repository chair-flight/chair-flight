import { z } from "zod/mini";

export type BlogPostSummary = {
  id: string;
  title: string;
  date: string;
  tag: string;
  description: string;
  image: string | null;
};

export type BlogPost = BlogPostSummary & { content: string };

export const blogPostSummarySchema = z.object({
  id: z.string().check(z.minLength(1)),
  title: z.string().check(z.minLength(1)),
  date: z.string().check(z.minLength(1)),
  tag: z.string().check(z.minLength(1)),
  description: z.string().check(z.minLength(1)),
  image: z.nullable(z.string()),
}) satisfies z.ZodMiniType<BlogPostSummary>;

export const blogPostSchema = z.extend(blogPostSummarySchema, {
  content: z.string(),
}) satisfies z.ZodMiniType<BlogPost>;

export const blogIndexSchema = z.array(blogPostSummarySchema);
