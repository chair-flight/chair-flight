import { getLearningObjectiveQuestionCounts } from "./get-learning-objective-question-counts.ts";
import type { QuestionBankIndex } from "../../schemas/app/question-bank-index.ts";

type Chapter = {
  id: string;
  label: string;
  title: string;
  numberOfQuestions: number;
  chapters?: Chapter[];
};

export const getChapterSelection = (index: QuestionBankIndex): Chapter[] => {
  if (index.id === "a320" || index.id === "b737") {
    return index.chapters.map((chapter) => ({
      id: chapter.id,
      label: chapter.id,
      title: chapter.title,
      numberOfQuestions: index.questions.filter(
        (question) => question.chapterId === chapter.id,
      ).length,
    }));
  }

  if (index.id === "ppl_a") {
    return index.subjects.map((subject) => ({
      id: subject.id,
      label: subject.id,
      title: subject.longName,
      numberOfQuestions: index.questions.filter(
        (question) => question.subjectId === subject.id,
      ).length,
    }));
  }

  const questionCounts = getLearningObjectiveQuestionCounts(
    index,
    index.learningObjectives,
  );
  const chapters = index.chapters
    .map((chapter) => ({
      id: chapter.id,
      subject: chapter.subject,
      label: chapter.id.split(".").slice(1).join("."),
      title: chapter.title,
      numberOfQuestions: questionCounts[chapter.id] ?? 0,
    }))
    .filter((chapter) => chapter.numberOfQuestions > 0)
    .toSorted((a, b) => (a.id < b.id ? -1 : 1));

  return index.subjects
    .map((subject) => {
      const subjectChapters = chapters
        .filter((chapter) => chapter.subject === subject.id)
        .map(({ subject: _, ...chapter }) => chapter);
      return {
        id: subject.id,
        label: subject.id,
        title: subject.longName,
        numberOfQuestions: subjectChapters.reduce(
          (total, chapter) => total + chapter.numberOfQuestions,
          0,
        ),
        chapters: subjectChapters,
      };
    })
    .filter((subject) => subject.chapters.length > 0);
};
