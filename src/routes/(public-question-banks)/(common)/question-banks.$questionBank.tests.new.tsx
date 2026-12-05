import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import { useState } from "react";
import { z } from "zod/mini";
import { getEasaModuleOverview } from "../../../libs/core/question-bank/get-easa-module-overview";
import { startExam } from "../../../libs/core/tests/start-exam";
import { QuestionBanks } from "../../../libs/providers/question-bank-db";
import { questionBankNameSchema } from "../../../libs/schemas/question-bank-raw/question-bank-name";
import { Button } from "../../../libs/ui/components/base/button";
import { SliderWithInput } from "../../../libs/ui/components/base/slider-with-input";
import { TestMaker } from "../../../libs/ui/components/elements/test-maker";
import { cn } from "../../../libs/ui/utils/cn";
import { usePublicUserLocalData } from "../../-hooks/use-public-user-local-data";
import { useTypeRatingQuestionBankMetadata } from "../../-hooks/use-type-rating-question-bank-metada";
import { recordAnalyticsEvent } from "../../-server-functions/record-analytics-event";
import { buildQuestionBankTest } from "../../-server-functions/tests/build-question-bank-test";
import { buildPageHead } from "../../-utils/build-page-head";
import type { FC, ReactNode } from "react";
import type { Test } from "../../../libs/schemas/tests/test";
import type { TestMakerConfig } from "../../../libs/ui/components/elements/test-maker";

const paramsSchema = z.object({ questionBank: questionBankNameSchema });

type Mode = "exam" | "study";
type Scope = "all" | "pick";

const MAX_QUESTIONS = 200;
const EXAM_QUESTIONS = 40;

const startEasaTest = createServerFn({ method: "POST" })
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
  .handler(async ({ data }) => {
    const index = await QuestionBanks.get(data.questionBank);
    const { learningObjectives } = index;
    const subject = index.subjectsMap.get(data.subject);
    if (!subject) throw new Error("Subject not found.");
    const subjects = new Map(
      learningObjectives.map((item) => [item.id, item.subject]),
    );
    return buildQuestionBankTest({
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
  });

const startTypeRatingTest = createServerFn({ method: "POST" })
  .validator(
    z.object({
      questionBank: z.enum(["a320", "b737"]),
      mode: z.enum(["study", "exam"]),
      chapterIds: z.array(z.string()).check(z.minLength(1), z.maxLength(50)),
      numberOfQuestions: z.int().check(z.minimum(1), z.maximum(200)),
    }),
  )
  .handler(async ({ data }) => {
    const index = await QuestionBanks.get(data.questionBank);
    return buildQuestionBankTest({
      questionBank: data.questionBank,
      mode: data.mode,
      title: `${data.questionBank === "a320" ? "A320" : "B737"} ${data.mode === "study" ? "study session" : "exam"}`,
      durationInMinutes: index.subjects[0]?.exams[0]?.minutes ?? 0,
      numberOfQuestions: data.numberOfQuestions,
      candidateIds: index.questions
        .filter((question) => data.chapterIds.includes(question.chapterId))
        .map((question) => question.id),
    });
  });

const TypeRatingTestBuilderStep: FC<{
  title: string;
  children: ReactNode;
}> = ({ title, children }) => (
  <section className="flex flex-col gap-3">
    <h2 className="m-0 text-base font-bold">{title}</h2>
    {children}
  </section>
);

const TypeRatingTestBuilderOption: FC<{
  selected: boolean;
  label: string;
  hint?: string;
  disabled?: boolean;
  onClick?: () => void;
}> = ({ selected, label, hint, disabled, onClick }) => (
  <button
    type="button"
    aria-pressed={selected}
    disabled={disabled}
    onClick={onClick}
    className={cn(
      "flex min-h-11 flex-1 cursor-pointer flex-col items-center",
      "justify-center gap-1 rounded-lg border-2 bg-paper px-3 py-2",
      "text-sm font-semibold text-ink",
      selected
        ? "border-accent text-accent"
        : "border-rule hover:border-accent",
      "disabled:cursor-default disabled:opacity-60",
    )}
  >
    {label}
    {hint && <span className="text-xs font-normal text-muted">{hint}</span>}
  </button>
);

const TypeRatingTestBuilder: FC<{
  chapters: {
    id: string;
    title: string;
    numberOfQuestions: number;
  }[];
  presetChapterId?: string;
  questionBank: "a320" | "b737";
  addNewTest: (test: Test) => void;
}> = ({ chapters, presetChapterId, questionBank, addNewTest }) => {
  const navigate = useNavigate();
  const presetChapter = chapters.find((item) => item.id === presetChapterId);
  const [mode, setMode] = useState<Mode | null>(presetChapter ? "study" : null);
  const [scope, setScope] = useState<Scope | null>(
    presetChapter ? "pick" : null,
  );
  const [chapterId, setChapterId] = useState<string | null>(
    presetChapter?.id ?? null,
  );
  const [choosing, setChoosing] = useState(!presetChapter);
  const [requested, setRequested] = useState(20);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isExam = mode === "exam";
  const effectiveScope = isExam ? "all" : scope;
  const chapter = chapters.find((item) => item.id === chapterId);
  const selectedChapters =
    effectiveScope === "all" ? chapters : chapter ? [chapter] : [];
  const available = selectedChapters.reduce(
    (total, chapter) => total + chapter.numberOfQuestions,
    0,
  );
  const maxQuestions = Math.max(1, Math.min(MAX_QUESTIONS, available));
  const numberOfQuestions = isExam
    ? Math.min(EXAM_QUESTIONS, maxQuestions)
    : Math.min(requested, maxQuestions);
  const scopeReady =
    available > 0 &&
    (effectiveScope === "all" || (effectiveScope === "pick" && !choosing));

  const start = async () => {
    if (!mode || !scopeReady || submitting) return;
    setSubmitting(true);
    setError("");
    try {
      const test = await startTypeRatingTest({
        data: {
          questionBank,
          mode,
          chapterIds: selectedChapters.map((chapter) => chapter.id),
          numberOfQuestions,
        },
      });
      addNewTest(startExam(test));
      recordAnalyticsEvent({
        name: "created-test",
        payload: {
          testId: test.id,
          questionBank,
          createdAtEpochMs: test.createdAtEpochMs,
          mode,
          subject: effectiveScope === "all" ? null : chapterId,
          learningObjectiveIds: [],
          numberOfQuestions: test.questions.length,
          durationInMs: test.durationInMs,
        },
      });
      await navigate({
        to: "/question-banks/$questionBank/tests/$testId",
        params: { questionBank, testId: test.id },
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong");
      setSubmitting(false);
    }
  };

  return (
    <div
      className={cn(
        "mx-auto flex h-full w-full max-w-xl flex-col gap-5",
        "overflow-hidden p-4 sm:p-8",
      )}
    >
      <h1 className="m-0 flex-none text-2xl font-bold sm:text-3xl">
        Create a test
      </h1>

      <TypeRatingTestBuilderStep title="Choose a mode">
        <div className="flex gap-2">
          <TypeRatingTestBuilderOption
            selected={mode === "exam"}
            label="Exam"
            hint={
              mode
                ? undefined
                : `${EXAM_QUESTIONS} questions, all chapters. You can't see your results until you finish.`
            }
            onClick={() => setMode("exam")}
          />
          <TypeRatingTestBuilderOption
            selected={mode === "study"}
            label="Study"
            hint={
              mode
                ? undefined
                : cn(
                    "Configure a study session and see if your answers are correct as you go.",
                  )
            }
            onClick={() => setMode("study")}
          />
        </div>
      </TypeRatingTestBuilderStep>

      {mode === "exam" && (
        <TypeRatingTestBuilderStep title="Choose chapters">
          <div className="flex gap-2">
            <TypeRatingTestBuilderOption
              selected
              label="All chapters"
              disabled
            />
          </div>
        </TypeRatingTestBuilderStep>
      )}

      {mode === "study" && (
        <TypeRatingTestBuilderStep title="Choose chapters">
          <div className="flex gap-2">
            <TypeRatingTestBuilderOption
              selected={scope === "all"}
              label="All chapters"
              onClick={() => setScope("all")}
            />
            <TypeRatingTestBuilderOption
              selected={scope === "pick"}
              label="Pick a chapter"
              onClick={() => {
                setScope("pick");
                setChapterId(null);
                setChoosing(true);
              }}
            />
          </div>
        </TypeRatingTestBuilderStep>
      )}

      {mode === "study" && scope === "pick" && (
        <section
          className={cn("flex min-h-0 flex-col gap-3", choosing && "flex-1")}
        >
          <h2 className="m-0 flex-none text-base font-bold">Chapter</h2>
          {choosing || !chapter ? (
            <ul
              className={cn(
                "m-0 flex min-h-0 flex-1 list-none flex-col",
                "overflow-auto",
                "overscroll-contain rounded-lg border border-rule bg-paper p-0",
              )}
            >
              {chapters.map((item) => (
                <li
                  key={item.id}
                  className="flex-none border-b border-rule last:border-b-0"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setChapterId(item.id);
                      setChoosing(false);
                    }}
                    className={cn(
                      "flex w-full cursor-pointer flex-col border-0",
                      "bg-transparent",
                      "p-3 text-left text-ink hover:text-accent",
                      item.id === chapterId && "text-accent",
                    )}
                  >
                    <span className="text-sm font-medium">{item.title}</span>
                    <span className="text-xs text-muted">
                      {item.numberOfQuestions} questions
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <button
              type="button"
              onClick={() => setChoosing(true)}
              className={cn(
                "flex w-full cursor-pointer flex-col rounded-lg border-2",
                "border-accent bg-paper p-3 text-left text-accent",
              )}
            >
              <span className="text-sm font-medium">{chapter.title}</span>
              <span className="text-xs text-muted">
                {chapter.numberOfQuestions} questions
              </span>
            </button>
          )}
        </section>
      )}

      {mode && scopeReady && (
        <TypeRatingTestBuilderStep title="Number of questions">
          <SliderWithInput
            min={1}
            max={maxQuestions}
            value={numberOfQuestions}
            disabled={isExam || submitting}
            onChange={setRequested}
          />
        </TypeRatingTestBuilderStep>
      )}

      <div className="mt-auto flex flex-none flex-col gap-2">
        {error && <p className="m-0 text-sm text-danger">{error}</p>}
        <Button
          variant="primary"
          size="large"
          className="w-full"
          disabled={!mode || !scopeReady || submitting}
          onClick={start}
        >
          {submitting ? "Creating..." : "Start"}
        </Button>
      </div>
    </div>
  );
};

const getNewTestPageData = createServerFn({ method: "GET" })
  .validator(paramsSchema)
  .middleware([staticFunctionMiddleware])
  .handler(async ({ data }) => {
    const { questionBank } = data;

    const index = await QuestionBanks.get(questionBank);
    const breadcrumbs = [
      {
        label: index.shortTitle,
        link: {
          to: `/question-banks/${questionBank}` as const,
        },
      },
      {
        label: "Tests",
        link: {
          to: "/question-banks/$questionBank/tests" as const,
          params: { questionBank },
        },
      },
      { label: "New test" },
    ];

    if (questionBank === "a320" || questionBank === "b737") {
      const chapters = index.chapters.map((chapter) => ({
        ...chapter,
        numberOfQuestions: index.questions.filter(
          (question) => question.chapterId === chapter.id,
        ).length,
      }));
      const metadata = {
        title: index.title,
        description: index.description,
        chapters,
        numberOfQuestions: chapters.reduce(
          (total, chapter) => total + chapter.numberOfQuestions,
          0,
        ),
      };
      return {
        kind: "type-rating",
        questionBank,
        metadata,
        breadcrumbs,
      } as const;
    }

    const learningObjectives = index.learningObjectives;
    const overview = getEasaModuleOverview(index, learningObjectives, 2);
    return {
      kind: "easa",
      questionBank,
      subjects: overview.subjects,
      breadcrumbs,
    } as const;
  });

type NewTestPageData = Awaited<ReturnType<typeof getNewTestPageData>>;

const EasaCreateTestPage: FC<{
  questionBank: "atpl-a" | "ppl-a";
  subjects: Extract<NewTestPageData, { kind: "easa" }>["subjects"];
  addNewTest: (test: Test) => void;
}> = ({ questionBank, subjects, addNewTest }) => {
  const navigate = Route.useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const createNewTest = async (config: TestMakerConfig) => {
    setSubmitting(true);
    setError("");
    try {
      const test = await startEasaTest({ data: { questionBank, ...config } });
      addNewTest(startExam(test));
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
          durationInMs: test.durationInMs,
        },
      });
      await navigate({
        to: "/question-banks/$questionBank/tests/$testId",
        params: { questionBank, testId: test.id },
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

const TypeRatingCreateTestPage: FC<{
  questionBank: "a320" | "b737";
  metadata: Extract<NewTestPageData, { kind: "type-rating" }>["metadata"];
  addNewTest: (test: Test) => void;
}> = ({ questionBank, metadata, addNewTest }) => {
  const { chaptersWithQuestions: chapters } =
    useTypeRatingQuestionBankMetadata(metadata);
  const { chapter } = Route.useSearch();

  return (
    <main
      data-scroll-reset
      className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain"
    >
      <TypeRatingTestBuilder
        key={chapter}
        chapters={chapters}
        addNewTest={addNewTest}
        presetChapterId={chapter}
        questionBank={questionBank}
      />
    </main>
  );
};

const CreateTestPage: FC = () => {
  const [, { addNewTest }] = usePublicUserLocalData();
  const data = Route.useLoaderData();
  if (data.kind === "type-rating") {
    return (
      <TypeRatingCreateTestPage
        questionBank={data.questionBank}
        addNewTest={addNewTest}
        metadata={data.metadata}
      />
    );
  }
  return (
    <EasaCreateTestPage
      questionBank={data.questionBank}
      addNewTest={addNewTest}
      subjects={data.subjects}
    />
  );
};

export const Route = createFileRoute(
  "/(public-question-banks)/(common)/question-banks/$questionBank/tests/new",
)({
  component: CreateTestPage,
  validateSearch: z.object({ chapter: z.optional(z.string()) }),
  loader: ({ params }) => getNewTestPageData({ data: params as ParamsType }),
  head: ({ loaderData }) =>
    buildPageHead({ title: `New test · ${loaderData?.breadcrumbs[0]?.label}` }),
});

type ParamsType = z.infer<typeof paramsSchema>;
