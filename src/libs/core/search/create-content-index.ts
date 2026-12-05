import { countQuestionTemplateVariants } from "../question-bank/count-question-template-variants";
import type { BlogPost } from "../../schemas/blog/blog-post";
import type { QuestionBankIndex } from "../../schemas/question-bank-index/question-bank-index";
import type { ContentSearchIndex } from "../../schemas/search/content-search-index";

const PAGES = {
  subjects: {
    title: "Subjects",
    path: "subjects",
    keywords: "chapters",
    text: "Browse the subjects and their chapters.",
  },
  chapters: {
    title: "Chapters",
    path: "chapters",
    keywords: "",
    text: "Browse the chapters.",
  },
  tests: {
    title: "Tests",
    path: "tests",
    keywords: "",
    text: "Resume and review your tests.",
  },
  "create-test": {
    title: "Create test",
    path: "tests/new",
    keywords: "new",
    text: "Start a new test.",
  },
  "learning-objectives": {
    title: "Learning objectives",
    path: "learning-objectives",
    keywords: "",
    text: "Browse the learning objectives.",
  },
} as const;

const BANK_PAGES = {
  "atpl-a": ["subjects", "tests", "create-test", "learning-objectives"],
  "ppl-a": ["subjects", "tests", "create-test", "learning-objectives"],
  a320: ["chapters", "tests", "create-test"],
  b737: ["chapters", "tests", "create-test"],
} as const;

const SITE_PAGES = [
  {
    title: "Question banks",
    path: "/question-banks",
    keywords: "",
    text: "Choose a question bank.",
  },
  {
    title: "Blog",
    path: "/blog",
    keywords: "",
    text: "News and updates from Chair Flight.",
  },
  {
    title: "About us",
    path: "/about",
    keywords: "",
    text: "Who builds Chair Flight.",
  },
  {
    title: "Terms",
    path: "/terms",
    keywords: "of service",
    text: "The terms of service.",
  },
  {
    title: "Privacy",
    path: "/privacy",
    keywords: "policy",
    text: "The privacy policy.",
  },
] as const;

const createSitePageEntries = (): ContentSearchIndex =>
  SITE_PAGES.map(({ title, path, keywords, text }) => ({
    type: "site-page",
    id: title,
    info: "Chair Flight",
    text,
    href: path,
    searchText: `${title} ${keywords}`.toLowerCase(),
  }));

const createPageEntries = (
  questionBanks: readonly QuestionBankIndex[],
): ContentSearchIndex =>
  questionBanks.flatMap((bank) =>
    BANK_PAGES[bank.id].map((page) => {
      const { title, path, keywords, text } = PAGES[page];
      return {
        type: `${page}-page` as const,
        scope: bank.id,
        id: title,
        info: bank.shortTitle,
        text,
        href: `/question-banks/${bank.id}/${path}`,
        searchText:
          `${title} ${keywords} ${bank.shortTitle} ${bank.id}`.toLowerCase(),
      };
    }),
  );

const createChapterEntries = (
  questionBanks: readonly QuestionBankIndex[],
): ContentSearchIndex =>
  questionBanks.flatMap((bank) =>
    bank.chapters.map((chapter) => ({
      type: "chapter",
      scope: bank.id,
      id: chapter.id,
      info: `${bank.shortTitle} · Chapter`,
      text: chapter.title,
      href:
        bank.id === "atpl-a" || bank.id === "ppl-a"
          ? `/question-banks/${bank.id}/subjects/${chapter.subject}/${chapter.id.split(".")[1]}`
          : `/question-banks/${bank.id}/chapters/${chapter.id}`,
      searchText: `${chapter.id} ${chapter.title}`.toLowerCase(),
    })),
  );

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
            bank.id !== "atpl-a" || !bank.subjectsMap.has(objective.id),
        )
        .map((objective) => ({
          type: "learning-objective" as const,
          scope: bank.id,
          id: objective.id,
          info: `${bank.shortTitle} · Learning objective`,
          text: [objective.text, ...objective.items].join(" "),
          href: `/question-banks/${bank.id}/learning-objectives?q=${objective.id}`,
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
  const contentEntries = entries.map((entry) => {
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
  return [
    ...createChapterEntries(questionBanks),
    ...createSitePageEntries(),
    ...createPageEntries(questionBanks),
    ...contentEntries,
  ];
};
