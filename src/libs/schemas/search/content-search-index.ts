import type { QuestionBankName } from "../question-bank-raw/question-bank-name";

export type ContentSearchResult = {
  type:
    | "chapter"
    | "site-page"
    | "subjects-page"
    | "chapters-page"
    | "tests-page"
    | "create-test-page"
    | "learning-objectives-page"
    | "question"
    | "learning-objective"
    | "blog-post";
  id: string;
  info: string;
  text: string;
  href: string;
  terms: string[];
};

export type ContentSearchIndex = (Omit<ContentSearchResult, "terms"> & {
  scope?: QuestionBankName;
  searchText: string;
})[];
