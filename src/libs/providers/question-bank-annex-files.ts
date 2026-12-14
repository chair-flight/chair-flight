import type { QuestionBankName } from "../schemas/question-bank-raw/question-bank-name.ts";

class QuestionBankAnnexFileProvider {
  private readonly svgs = import.meta.glob<string>(
    "/generated/question-banks/*/annexes/*.svg",
    { query: "?raw", import: "default" },
  );

  private readonly webps = import.meta.glob<string>(
    "/generated/question-banks/*/annexes/*.webp",
    { query: "?inline", import: "default" },
  );

  public async get(questionBank: QuestionBankName, fileName: string) {
    const path = `/generated/question-banks/${questionBank}/annexes/${fileName}`;
    if (fileName.endsWith(".webp")) {
      const url = await this.webps[path]?.();
      if (!url) return;
      const data = Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
      return { data, contentType: "image/webp" };
    }
    const data = await this.svgs[path]?.();
    if (data) return { data, contentType: "image/svg+xml" };
  }
}

export const QuestionBankAnnexFiles = new QuestionBankAnnexFileProvider();
