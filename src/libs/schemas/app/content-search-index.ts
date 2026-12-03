import type { QuestionBankName } from "../content/question-bank-name";

export type ContentSearchResult = {
  type: "question" | "learning-objective" | "blog-post";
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
