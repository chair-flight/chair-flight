import { createTestQuestion } from "../core/tests/create-test-question.ts";
import type {
  QuestionBankFile,
  QuestionBankIndex,
} from "../schemas/question-bank-index/question-bank-index.ts";
import type { QuestionBankName } from "../schemas/question-bank-raw/question-bank-name.ts";

class QuestionBankProvider {
  private readonly indexes = import.meta.glob<QuestionBankFile>(
    "/generated/question-banks/*/index.json",
    { import: "default" },
  );

  private readonly questionBanks = new Map<
    QuestionBankName,
    Promise<QuestionBankIndex>
  >();

  public get(questionBank: QuestionBankName) {
    const cached = this.questionBanks.get(questionBank);
    if (cached) return cached;

    const file = `/generated/question-banks/${questionBank}/index.json`;
    const loader = this.indexes[file];
    if (!loader) throw new Error(`Missing generated content ${file}.`);

    const loaded = loader().then(
      (index): QuestionBankIndex => ({
        ...index,
        subjectsMap: new Map(index.subjects.map((i) => [i.id, i])),
        chaptersMap: new Map(index.chapters.map((i) => [i.id, i])),
        learningObjectivesMap: new Map(
          index.learningObjectives.map((i) => [i.id, i]),
        ),
        questionsMap: new Map(index.questions.map((i) => [i.id, i])),
      }),
    );
    this.questionBanks.set(questionBank, loaded);
    return loaded;
  }

  public async getBlogQuestion(questionBank: QuestionBankName, id: string) {
    const index = await this.get(questionBank);
    const question = index.questionsMap.get(id);
    if (!question) {
      throw new Error(`Unknown blog question: ${questionBank}/${id}`);
    }

    const subject = index.subjectsMap.get(question.subjectId);
    const annexes = index.annexes.filter((a) =>
      question.annexIds.includes(a.id),
    );
    const variants = question.variants.map(({ variantId }) => {
      const {
        question: stem,
        options,
        correctOptionId,
        explanation,
      } = createTestQuestion({
        question,
        annexes,
        forcedVariant: variantId,
        seed: `${id}-V${variantId}`,
      });
      return {
        variantId,
        question: stem,
        options,
        correctOptionId,
        explanation,
      };
    });
    const learningObjectives = question.learningObjectiveIds.map((id) => {
      const objective = index.learningObjectivesMap.get(id);
      return {
        id,
        text: objective?.text,
        items: objective?.items,
        source: objective?.source,
      };
    });

    return {
      id,
      bank: index.shortTitle,
      subject: subject?.longName,
      variants,
      annexes,
      learningObjectives,
    };
  }
}

export const QuestionBanks = new QuestionBankProvider();
