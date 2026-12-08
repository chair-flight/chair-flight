import type { QuestionBankName } from "../question-bank-raw/question-bank-name.ts";
import type { QuestionBankRawCourse } from "../question-bank-raw/question-bank-raw-course.ts";
import type { QuestionBankIndexAnnex } from "./question-bank-index-annex.ts";
import type { QuestionBankIndexChapter } from "./question-bank-index-chapter.ts";
import type { QuestionBankIndexLearningObjective } from "./question-bank-index-learning-objective.ts";
import type { QuestionBankIndexQuestion } from "./question-bank-index-question.ts";
import type { QuestionBankIndexSubject } from "./question-bank-index-subject.ts";

export type QuestionBankFile = {
  id: QuestionBankName;
  title: string;
  subtitle: string;
  shortTitle: string;
  description: string;
  annexes: QuestionBankIndexAnnex[];
  courses: QuestionBankRawCourse[];
  subjects: QuestionBankIndexSubject[];
  chapters: QuestionBankIndexChapter[];
  learningObjectives: QuestionBankIndexLearningObjective[];
  questions: QuestionBankIndexQuestion[];
};

export type QuestionBankIndex = QuestionBankFile & {
  subjectsMap: Map<string, QuestionBankIndexSubject>;
  chaptersMap: Map<string, QuestionBankIndexChapter>;
  learningObjectivesMap: Map<string, QuestionBankIndexLearningObjective>;
  questionsMap: Map<string, QuestionBankIndexQuestion>;
};
