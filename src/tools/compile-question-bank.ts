import * as fs from "node:fs/promises";
import * as path from "node:path";
import * as YAML from "yaml";
import { z } from "zod/mini";
import { compileLegacyQuestion } from "../libs/core/question-bank-compilation/compile-legacy-question.ts";
import { generateAnnotatedSvg } from "../libs/core/question-bank-compilation/generate-annotated-svg.ts";
import { generateAnnotatedWebp } from "../libs/core/question-bank-compilation/generate-annotated-webp.ts";
import { getQuestionBankIndexQuestionFromRaw } from "../libs/core/question-bank-compilation/get-question-bank-index-question-from-raw.ts";
import { renderQuestionExplanation } from "../libs/core/tests/render-question-explanation.ts";
import { legacyQuestionSchema } from "../libs/schemas/question-bank-raw/legacy-question.ts";
import { questionBankRawLearningObjectiveSchema } from "../libs/schemas/question-bank-raw/question-bank-raw-learning-objective.ts";
import { questionBankRawMetadataSchema } from "../libs/schemas/question-bank-raw/question-bank-raw-metadata.ts";
import { questionBankRawQuestionSchema } from "../libs/schemas/question-bank-raw/question-bank-raw-question.ts";
import type { QuestionBankFile } from "../libs/schemas/question-bank-index/question-bank-index.ts";
import type { QuestionBankIndexAnnex } from "../libs/schemas/question-bank-index/question-bank-index-annex.ts";
import type { QuestionBankIndexLearningObjective } from "../libs/schemas/question-bank-index/question-bank-index-learning-objective.ts";
import type { QuestionBankName } from "../libs/schemas/question-bank-raw/question-bank-name.ts";

export const compileQuestionBank = async (questionBank: QuestionBankName) => {
  const sourceFolder = path.join("content", `question-bank-${questionBank}`);
  const metadataFile = path.join(sourceFolder, "metadata.yaml");
  const questionsFolder = path.join(sourceFolder, "questions");
  const annexesFolder = path.join(sourceFolder, "annexes");
  const objectivesFolder = path.join(sourceFolder, "learning-objectives");
  const outputFolder = path.join("generated", "question-banks", questionBank);
  const outputIndexFile = path.join(outputFolder, "index.json");
  const outputAnnexesFolder = path.join(outputFolder, "annexes");

  const metadataText = await fs.readFile(metadataFile, "utf-8");
  const metadataYaml = YAML.parse(metadataText);
  const metadata = questionBankRawMetadataSchema.parse(metadataYaml);
  const { courses, subjects, chapters } = metadata;

  const losVersion = metadata["learning-objectives"];
  const losFile = path.join(objectivesFolder, `${losVersion}.yaml`);
  const losText = losVersion ? await fs.readFile(losFile, "utf-8") : "";

  const losYaml = YAML.parse(losText) ?? [];
  const losSchema = z.array(questionBankRawLearningObjectiveSchema);
  const objectiveRevisions = losSchema.parse(losYaml);

  const questionEntries = await fs
    .readdir(questionsFolder, { recursive: true })
    .catch(() => []);

  const questionTextPromises = questionEntries
    .filter((file) => file.endsWith(".yaml"))
    .toSorted()
    .map((f) => fs.readFile(path.join(questionsFolder, f), "utf-8"));

  const questionTexts = await Promise.all(questionTextPromises);
  const questionsYamls = questionTexts.flatMap((t) => YAML.parse(t));
  const entries = z
    .array(z.union([questionBankRawQuestionSchema, legacyQuestionSchema]))
    .parse(questionsYamls);
  const rawQuestions = entries.filter((q) => "subjectId" in q);
  const questions = rawQuestions.map((q) =>
    "templates" in q
      ? compileLegacyQuestion(q)
      : getQuestionBankIndexQuestionFromRaw(q),
  );

  const annexFileNames = await fs.readdir(annexesFolder).catch(() => []);
  const annexFilePromises = annexFileNames.map((f) =>
    fs.readFile(path.join(annexesFolder, f)),
  );

  const annexBuffers = await Promise.all(annexFilePromises);
  const annexFiles = new Map(
    annexFileNames.map((f, i) => [f, annexBuffers[i]]),
  );

  if (metadata.id !== questionBank) {
    throw new Error(`${questionBank} metadata has id ${metadata.id}.`);
  }

  const errors: string[] = [];

  const annexes = new Map(metadata.annexes.map((annex) => [annex.id, annex]));
  for (const { id, format } of metadata.annexes) {
    const fileName = `${id}.${format}`;
    if (!annexFiles.has(fileName)) {
      errors.push(`Annex ${id} is missing its file ${fileName}.`);
    }
  }

  const subjectIds = new Set(subjects.map(({ id }) => id));
  const chapterIds = new Set<string>();
  for (const { id, subject } of chapters) {
    if (chapterIds.has(id)) errors.push(`Duplicate chapter ${id}.`);
    chapterIds.add(id);
    if (!subjectIds.has(subject)) {
      errors.push(`Chapter ${id} uses missing subject ${subject}.`);
    }
  }

  const rawObjectives = objectiveRevisions.filter((revision) => {
    const isCurrentVersion = revision.version === losVersion;
    const isAeroplaneOnlyBank = questionBank === "atpl-a";
    const isAeroplane = revision.courses.some((c) => c.endsWith("_A"));
    return isCurrentVersion && (!isAeroplaneOnlyBank || isAeroplane);
  });
  const objectiveIds = new Set(rawObjectives.map(({ id }) => id));

  const allQuestionIds = new Set(rawQuestions.map(({ id }) => id));
  const seenQuestionIds = new Set<string>();
  const annexEntryIds = new Set<string>();
  for (const { id } of entries) {
    if (seenQuestionIds.has(id)) errors.push(`Duplicate question ${id}.`);
    seenQuestionIds.add(id);
  }
  for (const [position, question] of rawQuestions.entries()) {
    const { id, subjectId, chapterId } = question;

    const chapter = chapters.find((chapter) => chapter.id === chapterId);
    if (!subjectIds.has(subjectId)) {
      errors.push(`${id} uses missing subject ${subjectId}.`);
    } else if (!chapter) {
      errors.push(`${id} uses missing chapter ${chapterId}.`);
    } else if (chapter.subject !== subjectId) {
      errors.push(
        `${id} uses chapter ${chapterId} outside subject ${subjectId}.`,
      );
    }

    for (const relatedId of question.relatedQuestionIds) {
      if (!allQuestionIds.has(relatedId)) {
        errors.push(`${id} relates to missing question ${relatedId}.`);
      }
    }
    for (const objectiveId of question.learningObjectiveIds) {
      if (!objectiveIds.has(objectiveId)) {
        errors.push(`${id} uses missing learning objective ${objectiveId}.`);
      }
    }

    const questionAnnexIds = new Set<string>();
    for (const entry of question.annexes) {
      if (annexEntryIds.has(entry.id)) {
        errors.push(`${id} lists annex ${entry.id}, which is already in use.`);
      }
      annexEntryIds.add(entry.id);
      questionAnnexIds.add(entry.id);
      if (!annexes.has(entry.annexId)) {
        errors.push(`${id} lists missing annex ${entry.annexId}.`);
      }
      if (!/^A[A-Z]{4}$/.test(entry.id)) {
        errors.push(
          `${id} annex ${entry.id} must be A and 4 uppercase letters.`,
        );
      }
    }

    const compiled = questions[position];
    const references = compiled.variants.flatMap((v) => {
      const explanation = renderQuestionExplanation(
        compiled.explanation,
        v.variables,
      );
      const markdown = [
        v.question,
        explanation,
        ...v.options.map((o) => o.text),
      ].join("\n");
      return Array.from(
        markdown.matchAll(/\]\(annex:([^)?}\s:]*)/g),
        (match) => match[1],
      );
    });
    for (const annexId of new Set(references)) {
      if (!questionAnnexIds.has(annexId)) {
        errors.push(`${id} uses annex ${annexId} missing from annexes.`);
      }
    }
  }

  if (errors.length > 0) {
    throw new Error(`Invalid ${questionBank} content:\n${errors.join("\n")}`);
  }

  const parentIds = new Map(
    rawObjectives.map(({ id, parentId }) => [id, parentId]),
  );
  const getSelfAndAncestorIds = (id: string): string[] => {
    const parentId = parentIds.get(id);
    if (!parentId) return [id];
    return [id, ...getSelfAndAncestorIds(parentId)];
  };
  const directQuestionIds = new Map<string, string[]>(
    rawObjectives.map(({ id }) => [id, []]),
  );
  const coveredQuestionIds = new Map<string, string[]>(
    rawObjectives.map(({ id }) => [id, []]),
  );
  for (const { id, learningObjectiveIds } of questions) {
    for (const objectiveId of new Set(learningObjectiveIds)) {
      directQuestionIds.get(objectiveId)?.push(id);
    }
    const coveredIds = learningObjectiveIds.flatMap(getSelfAndAncestorIds);
    for (const objectiveId of new Set(coveredIds)) {
      coveredQuestionIds.get(objectiveId)?.push(id);
    }
  }
  const learningObjectives = rawObjectives.map(
    (objective): QuestionBankIndexLearningObjective => ({
      ...objective,
      questions: directQuestionIds.get(objective.id) ?? [],
      allQuestions: coveredQuestionIds.get(objective.id) ?? [],
    }),
  );

  const annexPromises = rawQuestions
    .flatMap((question) => question.annexes)
    .map(async ({ id, annexId, annotations, viewport }) => {
      const annex = annexes.get(annexId);
      const file = annexFiles.get(`${annexId}.${annex?.format}`);
      if (!annex || !file) return [];
      const { format, width, height, description } = annex;
      const [, , viewportWidth, viewportHeight] = viewport ?? [
        0,
        0,
        width,
        height,
      ];
      const indexAnnex: QuestionBankIndexAnnex = {
        id,
        href: `/content/annexes/${questionBank}/${id}.${format}`,
        format,
        width: viewportWidth,
        height: viewportHeight,
        description,
      };
      const input = { file, width, height, annotations, viewport };
      const generate = {
        svg: generateAnnotatedSvg,
        webp: generateAnnotatedWebp,
      }[format];
      const data = await generate(input);
      return [{ indexAnnex, data }];
    });
  const annexResults = await Promise.all(annexPromises);
  const compiledAnnexes = annexResults.flat();

  const index: QuestionBankFile = {
    id: questionBank,
    title: metadata.title,
    subtitle: metadata.subtitle,
    shortTitle: metadata.shortTitle,
    description: metadata.description,
    annexes: compiledAnnexes.map(({ indexAnnex }) => indexAnnex),
    courses,
    subjects,
    chapters,
    learningObjectives,
    questions,
  };

  const outputs = [
    { file: outputIndexFile, data: Buffer.from(JSON.stringify(index)) },
    ...compiledAnnexes.map(({ indexAnnex, data }) => ({
      file: path.join(
        outputAnnexesFolder,
        `${indexAnnex.id}.${indexAnnex.format}`,
      ),
      data,
    })),
  ];

  await fs.mkdir(outputAnnexesFolder, { recursive: true });
  await Promise.all(
    outputs.map(async ({ file, data }) => {
      const current = await fs.readFile(file).catch(() => undefined);
      if (!current?.equals(data)) await fs.writeFile(file, data);
    }),
  );

  const writtenFiles = new Set(outputs.map(({ file }) => file));
  const outputAnnexNames = await fs.readdir(outputAnnexesFolder);
  await Promise.all(
    outputAnnexNames
      .map((fileName) => path.join(outputAnnexesFolder, fileName))
      .filter((file) => !writtenFiles.has(file))
      .map((file) => fs.rm(file)),
  );
  const versioned = entries.filter((q) => "status" in q);
  const byId = new Map(questions.map((q) => [q.id, q]));
  return versioned.map((entry) => ({
    bank: questionBank,
    id: entry.id,
    deleted: entry.status === "deleted",
    retired:
      entry.status === "deleted"
        ? []
        : entry.variants.filter((v) => v.status === "deleted").map((v) => v.id),
    variants: byId.get(entry.id)?.variants ?? [],
  }));
};
