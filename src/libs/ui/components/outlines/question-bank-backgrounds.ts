import { PageBackground2 } from "./page-background-2";
import { PageBackground3 } from "./page-background-3";
import { PageBackground4 } from "./page-background-4";
import { PageBackground5 } from "./page-background-5";
import type { FC } from "react";
import type { QuestionBankName } from "../../../schemas/content/question-bank-name";

export const QUESTION_BANK_BACKGROUNDS: Record<
  QuestionBankName,
  FC<{ className?: string }>
> = {
  atpl_a: PageBackground2,
  ppl_a: PageBackground3,
  a320: PageBackground4,
  b737: PageBackground5,
};
