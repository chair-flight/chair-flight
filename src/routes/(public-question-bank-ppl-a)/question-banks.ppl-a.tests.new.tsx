import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import { useState } from "react";
import { z } from "zod/mini";
import { getEasaModuleOverview } from "../../libs/core/question-bank/get-easa-module-overview";
import { startExam } from "../../libs/core/tests/start-exam";
import { insertUserTest } from "../../libs/data/user-tests/insert-user-test";
import { QuestionBanks } from "../../libs/providers/question-bank-db";
import { PageBackground } from "../../libs/ui/components/base/page-background";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { Toaster } from "../../libs/ui/components/base/toaster";
import { TestMaker } from "../../libs/ui/components/elements/test-maker";
import {
  readLocalStorageUserData,
  writeLocalStorageUserData,
} from "../../libs/ui/utils/local-storage-user-data";
import { authMiddleware } from "../-server/middleware/auth-middleware";
import { recordAnalyticsEvent } from "../-server/server-functions/record-analytics-event";
import { buildQuestionBankTest } from "../-server/utils/build-question-bank-test";
import type { FC } from "react";
import type { Test } from "../../libs/schemas/tests/test";
import type { TestMakerConfig } from "../../libs/ui/components/elements/test-maker";

const _MAX_QUESTIONS = 200;
const _EXAM_QUESTIONS = 40;

const MAX_STORED_TESTS = 10;

const startEasaTest = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.object({
      questionBank: z.enum(["atpl-a", "ppl-a"]),
      mode: z.enum(["study", "exam"]),
      subject: z.string().check(z.minLength(1)),
      learningObjectiveIds: z
        .array(z.string())
        .check(z.minLength(1), z.maxLength(500)),
      numberOfQuestions: z.int().check(z.minimum(1), z.maximum(200)),
    }),
  )
  .handler(async ({ context, data }) => {
    const index = await QuestionBanks.get("ppl-a");
    const { learningObjectives } = index;
    const subject = index.subjectsMap.get(data.subject);
    if (!subject) throw new Error("Subject not found.");
    const subjects = new Map(
      learningObjectives.map((item) => [item.id, item.subject]),
    );
    const builtTest = await buildQuestionBankTest({
      questionBank: data.questionBank,
      mode: data.mode,
      title: `${subject.shortName} ${data.mode === "study" ? "study session" : "exam"}`,
      durationInMinutes: subject.exams[0]?.minutes ?? 0,
      numberOfQuestions: data.numberOfQuestions,
      candidateIds: index.questions
        .filter((question) =>
          question.learningObjectiveIds.some(
            (id) =>
              subjects.get(id) === data.subject &&
              data.learningObjectiveIds.some((prefix) => id.startsWith(prefix)),
          ),
        )
        .map((question) => question.id),
    });
    if (!context.user) return { test: builtTest, storage: "browser" as const };
    await insertUserTest(context.user.id, builtTest);
    return { test: builtTest, storage: "account" as const };
  });

const getNewTestPageData = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .handler(async () => {
    const index = await QuestionBanks.get("ppl-a");
    const breadcrumbs = [
      {
        label: index.shortTitle,
        link: {
          to: `/question-banks/ppl-a` as const,
        },
      },
      {
        label: "Tests",
        link: {
          to: "/question-banks/ppl-a/tests" as const,
        },
      },
      { label: "New test" },
    ];

    const learningObjectives = index.learningObjectives;
    const overview = getEasaModuleOverview(index, learningObjectives, 2);
    return {
      subjects: overview.subjects,
      breadcrumbs,
    } as const;
  });

const EasaCreateTestPage: FC<{
  questionBank: "atpl-a" | "ppl-a";
  subjects: Awaited<ReturnType<typeof getNewTestPageData>>["subjects"];
  addNewTest: (test: Test) => void;
}> = ({ questionBank, subjects, addNewTest }) => {
  const navigate = Route.useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const createNewTest = async (config: TestMakerConfig) => {
    setSubmitting(true);
    setError("");
    try {
      const { test, storage } = await startEasaTest({
        data: { questionBank, ...config },
      });
      if (storage === "browser") addNewTest(startExam(test));
      recordAnalyticsEvent({
        name: "created-test",
        payload: {
          testId: test.id,
          questionBank,
          createdAtEpochMs: test.createdAtEpochMs,
          mode: config.mode,
          subject: config.subject,
          learningObjectiveIds: config.learningObjectiveIds,
          numberOfQuestions: test.questions.length,
          durationInMs: test.timeLimitInMs ?? 0,
        },
      });
      await navigate({
        to: "/question-banks/ppl-a/tests/$testId",
        params: { testId: test.id },
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong");
      setSubmitting(false);
    }
  };

  return (
    <main
      data-scroll-reset
      className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain"
    >
      <TestMaker
        subjects={subjects}
        wide
        submitting={submitting}
        error={error}
        onSubmit={createNewTest}
      />
    </main>
  );
};

const CreateTestPage: FC = () => {
  const data = Route.useLoaderData();
  const trail = data.breadcrumbs;
  const breadcrumbs = trail.map((item, index) =>
    index === trail.length - 1 ? { ...item, link: undefined } : item,
  );
  const addNewTest = (test: Test): void => {
    const { error } = readLocalStorageUserData();
    if (error) {
      Toaster.error("Due to an app update, we had to erase your local data.");
    }
    writeLocalStorageUserData((userData) => ({
      ...userData,
      tests: [...userData.tests, test].slice(-MAX_STORED_TESTS),
    }));
  };

  return (
    <PageContainer type="fixed-height">
      <PageBackground />
      <PageHeader
        showThemeButton
        showOmniSearchButton
        breadcrumbs={breadcrumbs}
      />
      <EasaCreateTestPage
        questionBank="ppl-a"
        addNewTest={addNewTest}
        subjects={data.subjects}
      />
    </PageContainer>
  );
};

export const Route = createFileRoute(
  "/(public-question-bank-ppl-a)/question-banks/ppl-a/tests/new",
)({
  component: CreateTestPage,
  validateSearch: z.object({ chapter: z.optional(z.string()) }),
  loader: () => getNewTestPageData(),
  head: ({ loaderData }) => ({
    meta: [{ title: `New test · ${loaderData?.breadcrumbs[0]?.label}` }],
  }),
});
