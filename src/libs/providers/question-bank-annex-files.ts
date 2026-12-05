import type { QuestionBankName } from "../schemas/question-bank-raw/question-bank-name.ts";

class QuestionBankAnnexFileProvider {
  private readonly files = import.meta.glob<string>(
    "/generated/question-banks/*/annexes/*.svg",
    { query: "?raw", import: "default" },
  );

  public async get(questionBank: QuestionBankName, annexId: string) {
    const folder = `/generated/question-banks/${questionBank}/annexes`;
    return this.files[`${folder}/${annexId}.svg`]?.();
  }
}

export const QuestionBankAnnexFiles = new QuestionBankAnnexFileProvider();
