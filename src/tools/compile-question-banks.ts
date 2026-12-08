import * as fs from "node:fs/promises";
import * as path from "node:path";
import * as YAML from "yaml";
import { z } from "zod/mini";
import { countQuestionTemplateVariants } from "../libs/core/question-bank/count-question-template-variants.ts";
import { hasQuestionAnnex } from "../libs/core/question-bank/has-question-annex.ts";
import { generateAnnotatedSvg } from "../libs/core/question-bank-compilation/generate-annotated-svg.ts";
import { questionBankRawLearningObjectiveSchema } from "../libs/schemas/question-bank-raw/question-bank-raw-learning-objective.ts";
import { questionBankRawMetadataSchema } from "../libs/schemas/question-bank-raw/question-bank-raw-metadata.ts";
import { questionBankRawQuestionSchema } from "../libs/schemas/question-bank-raw/question-bank-raw-question.ts";
import type { QuestionBankFile } from "../libs/schemas/question-bank-raw/question-bank-file.ts";

const ANNEX_REFERENCE =
  /(\]\()annex:(?!\{\{)([^)?}\s:]*)((?::(?:sm|md|lg|editable))*)/g;

const QUESTION_BANK_NAMES = ["atpl-a", "ppl-a", "b737", "a320"];

export const compileQuestionBanks = async () => {
  await Promise.all(
    QUESTION_BANK_NAMES.map(async (questionBank) => {
      const sourceFolder = path.join(
        "content",
        `question-bank-${questionBank}`,
      );
      const questionsFolder = path.join(sourceFolder, "questions");
      const outputFolder = path.join(
        "generated",
        "question-banks",
        questionBank,
      );

      const metadataText = await fs.readFile(
        path.join(sourceFolder, "metadata.yaml"),
        "utf-8",
      );
      const metadata = questionBankRawMetadataSchema.parse(
        YAML.parse(metadataText),
      );
      const { courses, subjects, chapters } = metadata;
      if (metadata.id !== questionBank) {
        throw new Error(`${questionBank} metadata has id ${metadata.id}.`);
      }

      const annexes = metadata.annexes;
      const annexIds = new Set(annexes.map(({ id }) => id));

      const learningObjectivesFolder = path.join(
        sourceFolder,
        "learning-objectives",
      );
      const unsortedLearningObjectiveFiles = await fs
        .readdir(learningObjectivesFolder)
        .catch(() => []);
      const latestLearningObjectivesFile = unsortedLearningObjectiveFiles
        .filter((file) => /^v\d+\.yaml$/.test(file))
        .toSorted((a, b) => Number(b.slice(1, -5)) - Number(a.slice(1, -5)))[0];

      const learningObjectivesText = latestLearningObjectivesFile
        ? await fs.readFile(
            path.join(learningObjectivesFolder, latestLearningObjectivesFile),
            "utf-8",
          )
        : "";

      const learningObjectiveRevisions = z
        .array(questionBankRawLearningObjectiveSchema)
        .parse(YAML.parse(learningObjectivesText) ?? []);

      const currentVersion = latestLearningObjectivesFile?.slice(0, -5);
      const learningObjectives = learningObjectiveRevisions.filter(
        (revision) => {
          const isCurrentVersion = revision.version === currentVersion;
          const isAeroplaneOnlyBank = questionBank === "atpl-a";
          const isAeroplane = revision.courses.some((c) => c.endsWith("_A"));
          return isCurrentVersion && (!isAeroplaneOnlyBank || isAeroplane);
        },
      );

      const unsortedQuestionFiles = await fs
        .readdir(questionsFolder, { recursive: true })
        .catch(() => []);

      const questionFiles = unsortedQuestionFiles
        .filter((file) => file.endsWith(".yaml"))
        .toSorted();

      const entriesPerFile = await Promise.all(
        questionFiles.map(async (file) => {
          const fileText = await fs.readFile(
            path.join(questionsFolder, file),
            "utf-8",
          );
          const fileQuestions = z
            .array(questionBankRawQuestionSchema)
            .parse(YAML.parse(fileText) ?? []);
          return fileQuestions.map((question) => ({ question }));
        }),
      );
      const entries = entriesPerFile.flat();

      const questionIds = new Set<string>();
      const learningObjectiveIds = new Set(
        learningObjectives.map(({ id }) => id),
      );
      const errors: string[] = [];
      for (const { question } of entries) {
        if (questionIds.has(question.id)) {
          errors.push(`Duplicate question ${question.id}.`);
        }
        questionIds.add(question.id);
      }
      const subjectIds = new Set(subjects.map(({ id }) => id));
      const chapterIds = new Set<string>();
      for (const chapter of chapters) {
        if (chapterIds.has(chapter.id)) {
          errors.push(`Duplicate chapter ${chapter.id}.`);
        }
        chapterIds.add(chapter.id);
        if (!subjectIds.has(chapter.subject)) {
          errors.push(
            `Chapter ${chapter.id} uses missing subject ${chapter.subject}.`,
          );
        }
      }
      for (const { question } of entries) {
        const chapter = chapters.find(({ id }) => id === question.chapterId);
        if (!subjectIds.has(question.subjectId)) {
          errors.push(
            `${question.id} uses missing subject ${question.subjectId}.`,
          );
        } else if (!chapter) {
          errors.push(
            `${question.id} uses missing chapter ${question.chapterId}.`,
          );
        } else if (chapter.subject !== question.subjectId) {
          errors.push(
            `${question.id} uses chapter ${chapter.id} outside subject ${question.subjectId}.`,
          );
        }
        for (const id of question.relatedQuestionIds) {
          if (!questionIds.has(id)) {
            errors.push(`${question.id} relates to missing question ${id}.`);
          }
        }
        for (const id of question.learningObjectiveIds) {
          if (!learningObjectiveIds.has(id)) {
            errors.push(
              `${question.id} uses missing learning objective ${id}.`,
            );
          }
        }
        const annexEntryIds = new Set<string>();
        for (const annex of question.annexes) {
          if (annexEntryIds.has(annex.id)) {
            errors.push(`${question.id} lists annex ${annex.id} twice.`);
          }
          annexEntryIds.add(annex.id);
          if (!annexIds.has(annex.annexId)) {
            errors.push(`${question.id} lists missing annex ${annex.annexId}.`);
          }
        }
        const annexIdsUsedInTemplates = new Set<string>();
        for (const template of question.templates) {
          if (template.type !== "definition") continue;
          if (!template.question.includes("annex:{{term}}")) continue;
          for (const option of template.options) {
            annexIdsUsedInTemplates.add(option.term);
          }
        }
        JSON.stringify(question.templates, (_, value) => {
          if (typeof value !== "string") return value;
          for (const [, , id] of value.matchAll(ANNEX_REFERENCE)) {
            annexIdsUsedInTemplates.add(id);
          }
          return value;
        });
        for (const id of annexIdsUsedInTemplates) {
          if (!annexEntryIds.has(id)) {
            errors.push(
              `${question.id} uses annex ${id} missing from annexes.`,
            );
          }
        }
      }
      if (errors.length > 0) {
        throw new Error(
          `Invalid ${questionBank} content:\n${errors.join("\n")}`,
        );
      }

      const questions = entries.map(({ question }) => {
        const numberOfVariants = question.templates.reduce(
          (sum, template) => sum + countQuestionTemplateVariants(template),
          0,
        );
        const automaticTags = [
          ...(hasQuestionAnnex(question) ? ["has-annex"] : []),
          ...(question.templates.some(
            (template) => template.explanation.trim() !== "",
          )
            ? ["has-explanation"]
            : []),
          ...(numberOfVariants > 1 ? ["has-variants"] : []),
        ];
        return {
          ...question,
          tags: [...new Set([...question.tags, ...automaticTags])],
        };
      });

      const index: QuestionBankFile = {
        id: questionBank,
        title: metadata.title,
        subtitle: metadata.subtitle,
        shortTitle: metadata.shortTitle,
        description: metadata.description,
        annexes,
        courses,
        subjects,
        chapters,
        learningObjectives,
        questions,
      };

      const annexesFolder = path.join(sourceFolder, "annexes");
      const outputAnnexesFolder = path.join(outputFolder, "annexes");
      const annexSvgs = (
        await Promise.all(
          questions.flatMap((question) =>
            question.annexes.map(async ({ id, annexId, annotations }) => {
              const annex = annexes.find((annex) => annex.id === annexId);
              if (!annex) return [];
              const { format, width, height } = annex;
              const file = await fs
                .readFile(path.join(annexesFolder, `${annexId}.${format}`))
                .catch(() => undefined);
              if (!file) return [];
              const svg = generateAnnotatedSvg({
                file,
                format,
                width,
                height,
                annotations,
              });
              return [
                { file: path.join(outputAnnexesFolder, `${id}.svg`), svg },
              ];
            }),
          ),
        )
      ).flat();

      const outputs = [
        {
          file: path.join(outputFolder, "index.json"),
          text: JSON.stringify(index),
        },
        ...annexSvgs.map(({ file, svg }) => ({ file, text: svg })),
      ];

      await fs.mkdir(outputAnnexesFolder, { recursive: true });
      await Promise.all(
        outputs.map(async ({ file, text }) => {
          const current = await fs.readFile(file, "utf-8").catch(() => "");
          if (current !== text) await fs.writeFile(file, text);
        }),
      );

      const writtenFiles = new Set(outputs.map(({ file }) => file));
      const staleFiles = (await fs.readdir(outputAnnexesFolder))
        .map((fileName) => path.join(outputAnnexesFolder, fileName))
        .filter((file) => !writtenFiles.has(file));
      await Promise.all(staleFiles.map((file) => fs.rm(file)));
    }),
  );
};
