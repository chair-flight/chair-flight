import { getQuestionBankIndexFromRaw } from "../core/question-bank/get-question-bank-index-from-raw.ts";
import type { QuestionBankIndex } from "../schemas/question-bank-index/question-bank-index.ts";
import type { QuestionBankFile } from "../schemas/question-bank-raw/question-bank-file.ts";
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

    const loaded = loader().then(getQuestionBankIndexFromRaw);
    this.questionBanks.set(questionBank, loaded);
    return loaded;
  }
}

export const QuestionBanks = new QuestionBankProvider();
