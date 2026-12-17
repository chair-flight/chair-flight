import { createFileRoute, createLink, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import { useState } from "react";
import { z } from "zod/mini";
import { formatIsoDateAsDate } from "../../libs/base/format-values";
import { QuestionBanks } from "../../libs/providers/question-bank-db";
import { questionBankNameSchema } from "../../libs/schemas/question-bank-raw/question-bank-name";
import { Button } from "../../libs/ui/components/base/button";
import { Markdown } from "../../libs/ui/components/base/markdown";
import { Modal } from "../../libs/ui/components/base/modal";
import { PageBackground } from "../../libs/ui/components/base/page-background";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageFooter } from "../../libs/ui/components/base/page-footer";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { PageMain } from "../../libs/ui/components/base/page-main";
import { BlogWidgetQuestionExplanation } from "../../libs/ui/components/elements/blog-widget-question-explanation";
import { BlogWidgetQuestionOnly } from "../../libs/ui/components/elements/blog-widget-question-only";
import { BlogWidgetQuestionViewer } from "../../libs/ui/components/elements/blog-widget-question-viewer";
import { QuestionAnnexViewer } from "../../libs/ui/components/elements/question-annex-viewer";
import { GraphicAirplaneCessna172Side } from "../../libs/ui/components/outlines/graphic-airplane-cessna-172-side";
import { cn } from "../../libs/ui/utils/cn";
import type { FC } from "react";
import type { BlogPost } from "../../libs/schemas/blog/blog-post";
import type { QuestionBankRawQuestionAnnexAnnotation as Annotation } from "../../libs/schemas/question-bank-raw/question-bank-raw-question-annex-annotation";
import type { Annex } from "../../libs/ui/types/annex";

const ButtonLink = createLink(Button);

const BLOG_POSTS = import.meta.glob<BlogPost>("/generated/blog/posts/*.json", {
  import: "default",
});

const getBlogPostPageData = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .validator(z.object({ postId: z.string().check(z.minLength(1)) }))
  .handler(async ({ data }) => {
    const loadPost = BLOG_POSTS[`/generated/blog/posts/${data.postId}.json`];
    if (!loadPost) throw notFound();
    const { content, ...post } = await loadPost();
    const questions = new Map<
      string,
      ReturnType<typeof QuestionBanks.getBlogQuestion>
    >();
    const parts = content.split(/^(::question[\w-]*\[.*\])[ \t]*$/m);
    const blocks = await Promise.all(
      parts.map(async (part, position) => {
        const key = `${post.id}-${position}`;
        if (position % 2 === 0) {
          return { key, type: "markdown" as const, markdown: part.trim() };
        }

        const match =
          /^::(question(?:-only|-viewer|-explanation)?)\[([^/]+)\/([^/\]]+)(?:\/v([1-9]\d*))?\]$/.exec(
            part,
          );
        if (!match) throw new Error(`Invalid blog question: ${part}`);
        const [, type, bank, id, version] = match;
        const isViewer = type === "question-viewer" || type === "question";
        if (isViewer && version) {
          throw new Error(`Cannot pin a variant in the full viewer: ${part}`);
        }

        const questionBank = questionBankNameSchema.parse(bank);
        const questionKey = `${questionBank}/${id}`;
        const pending =
          questions.get(questionKey) ??
          QuestionBanks.getBlogQuestion(questionBank, id);
        questions.set(questionKey, pending);
        const question = await pending;
        if (isViewer) {
          return { key, type: "question-viewer" as const, id, data: question };
        }

        const variant = version
          ? question.variants.find((v) => v.variantId === Number(version))
          : question.variants[0];
        if (!variant) throw new Error(`Unknown blog question variant: ${part}`);
        const { explanation, ...choice } = variant;
        const text = type === "question-only" ? choice.question : explanation;
        const annexes = question.annexes.filter((a) =>
          text.includes(`annex:${a.id}`),
        );
        if (type === "question-only") {
          return { key, type, id, data: { ...choice, annexes } } as const;
        }
        return {
          key,
          type: "question-explanation" as const,
          id,
          data: { explanation, annexes },
        };
      }),
    );
    return { ...post, blocks };
  });

const BlogPostPage: FC = () => {
  const post = Route.useLoaderData();
  const [annex, setAnnex] = useState<Annex & { drawingKey: string }>();
  const [editable, setEditable] = useState(false);
  const [drawings, setDrawings] = useState<Record<string, Annotation[]>>({});

  return (
    <PageContainer type="scroll">
      <PageBackground />
      <PageHeader
        showAccountButton
        showThemeButton
        showOmniSearchButton
        breadcrumbs={[
          { label: "Blog", link: { to: "/blog" } },
          { label: post.title },
        ]}
      />
      <PageMain className="page-scroll:max-w-4xl!">
        <article
          className={cn(
            "flex flex-col gap-8 rounded-2xl border border-rule bg-paper/85",
            "p-5 backdrop-blur sm:p-10",
          )}
        >
          <div
            className={cn(
              "relative -mx-2 -mt-2 aspect-video overflow-hidden rounded-xl",
              "bg-accent-soft sm:-mx-6 sm:-mt-6 sm:aspect-21/9",
            )}
          >
            {post.image ? (
              <img
                src={post.image}
                alt=""
                className="absolute inset-0 size-full object-cover"
              />
            ) : (
              <GraphicAirplaneCessna172Side
                className={cn(
                  "absolute inset-x-[10%] bottom-[10%] w-[80%] text-brand",
                  "opacity-30",
                )}
              />
            )}
          </div>
          <header className="flex flex-col gap-3">
            <span className="text-xs text-muted">
              {formatIsoDateAsDate(post.date)}
            </span>
            <h1
              className={cn(
                "m-0 text-3xl leading-tight font-bold tracking-tighter",
                "sm:text-4xl",
              )}
            >
              {post.title}
            </h1>
          </header>
          <div className="flex min-w-0 flex-col gap-6">
            {post.blocks.map((block) => {
              if (block.type !== "markdown") {
                const onAnnexClick = (image: Annex, editable: boolean) => {
                  const drawingKey = `${block.key}-${image.id}`;
                  setAnnex({ ...image, drawingKey });
                  setEditable(editable);
                };
                const label =
                  block.type === "question-explanation"
                    ? "Explanation"
                    : "Practice question";
                return (
                  <section
                    key={block.key}
                    aria-label={`${label} ${block.id}`}
                    className={cn(
                      "-mx-2 rounded-xl border border-rule bg-canvas text-ink",
                      "shadow-sm sm:mx-0",
                      block.type !== "question-viewer" && "p-2 lg:p-4",
                    )}
                  >
                    {block.type === "question-only" && (
                      <BlogWidgetQuestionOnly
                        {...block.data}
                        onAnnexClick={onAnnexClick}
                      />
                    )}
                    {block.type === "question-explanation" && (
                      <BlogWidgetQuestionExplanation
                        {...block.data}
                        onAnnexClick={onAnnexClick}
                      />
                    )}
                    {block.type === "question-viewer" && (
                      <BlogWidgetQuestionViewer
                        {...block.data}
                        onAnnexClick={onAnnexClick}
                      />
                    )}
                  </section>
                );
              }
              if (!block.markdown) return null;
              return (
                <Markdown
                  key={block.key}
                  renderAnnexes
                  className={cn(
                    "text-base leading-7 text-ink! sm:text-lg sm:leading-8",
                    "[&>p:not(:first-child)]:mt-[1.25em]",
                    "[&>h2:not(:first-child)]:mt-10 [&>h2]:text-2xl!",
                    "[&>h2]:leading-tight [&>h2]:tracking-tight",
                    "[&>h3]:text-xl! [&>h3:not(:first-child)]:mt-8",
                  )}
                >
                  {block.markdown}
                </Markdown>
              );
            })}
          </div>
          <hr className="m-0 w-full border-0 border-t border-rule" />
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
            <ButtonLink to="/blog" size="large">
              Read more posts
            </ButtonLink>
            <ButtonLink to="/question-banks" variant="primary" size="large">
              Start studying
            </ButtonLink>
          </div>
        </article>
      </PageMain>
      <Modal open={Boolean(annex)} onClose={() => setAnnex(undefined)}>
        {annex && (
          <QuestionAnnexViewer
            href={annex.href}
            width={annex.width}
            height={annex.height}
            editable={editable}
            drawings={drawings[annex.drawingKey]}
            onDrawingsChange={(next) =>
              setDrawings({ ...drawings, [annex.drawingKey]: next })
            }
            onClose={() => setAnnex(undefined)}
          />
        )}
      </Modal>
      <PageFooter
        links={[
          { to: "/", label: "Home" },
          { to: "/blog", label: "Blog" },
          { to: "/terms", label: "Terms" },
          { to: "/privacy", label: "Privacy" },
        ]}
      />
    </PageContainer>
  );
};

export const Route = createFileRoute("/(public)/_marketing/blog/$postId")({
  component: BlogPostPage,
  loader: ({ params: data }) => getBlogPostPageData({ data }),
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? "Blog"} · Chair Flight` },
      { name: "description", content: loaderData?.description },
      { property: "og:type", content: "article" },
      ...(loaderData?.image
        ? [
            {
              property: "og:image",
              content: new URL(loaderData.image, "https://www.chair-flight.com")
                .href,
            },
            {
              name: "twitter:image",
              content: new URL(loaderData.image, "https://www.chair-flight.com")
                .href,
            },
          ]
        : []),
    ],
  }),
});
