import { countQuestionTemplateVariants } from "../question-bank/count-question-template-variants";
import type { ContentSearchIndex } from "../../schemas/app/content-search-index";
import type { QuestionBankIndex } from "../../schemas/app/question-bank-index";
import type { BlogPost } from "../../schemas/content/blog-post";

export const createContentIndex = (
  questionBanks: readonly QuestionBankIndex[],
  blogIndex: readonly BlogPost[],
): ContentSearchIndex => {
  const entries = [
    ...questionBanks.flatMap((bank) => [
      ...bank.questions.flatMap((question) =>
        question.templates.flatMap((template, templateIndex) => {
          const start = question.templates
            .slice(0, templateIndex)
            .reduce(
              (sum, item) => sum + countQuestionTemplateVariants(item),
              0,
            );
          const previews = question.previews.slice(
            start,
            start + countQuestionTemplateVariants(template),
          );
          return previews.map((preview, previewIndex) => ({
            type: "question" as const,
            scope: bank.id,
            id: question.id,
            info: `${bank.shortTitle} · ${question.chapterId}`,
            text: `${preview.question} ${preview.answer} ${template.explanation}`,
            href:
              `/question-banks/${bank.id}/questions/${question.id}` +
              (start + previewIndex > 0
                ? `?variant=${start + previewIndex + 1}`
                : ""),
          }));
        }),
      ),
      ...bank.learningObjectives
        .filter(
          (objective) =>
            bank.id !== "atpl_a" || !bank.subjectsMap.has(objective.id),
        )
        .map((objective) => ({
          type: "learning-objective" as const,
          scope: bank.id,
          id: objective.id,
          info: `${bank.shortTitle} · Learning objective`,
          text: [objective.text, ...objective.items].join(" "),
          href: `/question-banks/${bank.id}/content/${objective.id}`,
        })),
    ]),
    ...blogIndex.map((post) => ({
      type: "blog-post" as const,
      id: post.id,
      info: `${post.title} · ${post.date}`,
      text: `${post.description} ${post.content}`,
      href: `/blog/${post.id}`,
    })),
  ];
  return entries.map((entry) => {
    const text = entry.text
      .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/(^|\n)\s*[#>]+\s*/g, " ")
      .replace(/\*\*|__|`/g, "")
      .replace(/\s+/g, " ")
      .trim();
    return {
      ...entry,
      text,
      searchText: `${entry.id} ${entry.info} ${text}`.toLowerCase(),
    };
  });
};
