import assert from "node:assert/strict";
import { test } from "node:test";
import { questionBankRawQuestionSchema } from "../../schemas/question-bank-raw/question-bank-raw-question.ts";
import { getQuestionBankIndexQuestionFromRaw } from "../question-bank-compilation/get-question-bank-index-question-from-raw.ts";
import { createTestQuestion } from "./create-test-question.ts";

const binary = {
  id: 3,
  status: "active",
  type: "multiple-choice",
  revision: 2,
  question: "Is the statement true?",
  variables: { answer: "True" },
  options: [{ text: "True", correct: true }, { text: "False" }],
};
const deleted = { id: 1, status: "deleted" };
const pooled = {
  ...binary,
  id: 2,
  revision: 1,
  question: "What is two plus two?",
  variables: { answer: 4 },
  options: [
    { text: "4", correct: true },
    { text: "Four", correct: true },
    ...["1", "2", "3", "5"].map((text) => ({ text })),
  ],
};
const source = {
  id: "QABCD",
  subjectId: "031",
  chapterId: "031.01",
  explanation: "The answer is {{answer}}.",
  variants: [binary, deleted, pooled],
};

test("variant IDs remain stable across reordering and deletion", () => {
  const raw = questionBankRawQuestionSchema.parse(source);
  assert.equal(raw.status, "active");
  const question = getQuestionBankIndexQuestionFromRaw(raw);
  assert.deepEqual(
    question.variants.map((v) => v.variantId),
    [3, 2],
  );
  const config = { question, annexes: [], seed: "K" };
  assert.throws(
    () => createTestQuestion({ ...config, forcedVariant: 1 }),
    /QABCD-V1/,
  );
  const first = createTestQuestion({ ...config, forcedVariant: 3 });
  assert.equal(first.revision, 2);
  assert.equal(first.options.length, 2);
  assert.equal(first.explanation, "The answer is True.");
  const second = createTestQuestion({ ...config, forcedVariant: 2 });
  assert.equal(second.revision, 1);
  assert.equal(second.explanation, "The answer is 4.");
  assert.equal(second.options.length, 4);
  const valid = second.options.filter((o) => ["Four", "4"].includes(o.text));
  assert.deepEqual(
    valid.map((o) => o.id),
    [second.correctOptionId],
  );
});

test("questions reserve deleted IDs and reject incomplete or duplicate variants", () => {
  for (const variants of [
    [pooled, binary],
    [deleted, pooled, pooled],
    [deleted],
    [{ ...deleted, revision: 1 }, pooled],
    [deleted, { ...pooled, revision: 0 }],
    [deleted, { ...pooled, options: [{ text: "4" }] }],
  ]) {
    assert.throws(() =>
      questionBankRawQuestionSchema.parse({ ...source, variants }),
    );
  }
  assert.throws(() =>
    questionBankRawQuestionSchema.parse({ ...source, externalQuestionIds: [] }),
  );
  assert.throws(() =>
    questionBankRawQuestionSchema.parse({
      id: source.id,
      subjectId: source.subjectId,
      chapterId: source.chapterId,
      templates: [
        {
          type: "simple",
          question: binary.question,
          explanation: "",
          presets: [],
        },
      ],
    }),
  );
  const removed = { id: source.id, status: "deleted" };
  assert.deepEqual(questionBankRawQuestionSchema.parse(removed), removed);
});
