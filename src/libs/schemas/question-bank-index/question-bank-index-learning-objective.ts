export type QuestionBankIndexLearningObjective = {
  id: string;
  parentId: string | null;
  subject: string;
  chapter: string;
  level: number;
  text: string;
  items: string[];
  source: string;
  courses: string[];
  version: string;
  questions: string[];
  allQuestions: string[];
};
