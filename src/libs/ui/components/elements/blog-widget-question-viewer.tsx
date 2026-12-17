import { useRef, useState } from "react";
import { useMediaQuery } from "../../hooks/use-media-query";
import { cn } from "../../utils/cn";
import { Button } from "../base/button";
import { ButtonIcon } from "../base/button-icon";
import { Checkbox } from "../base/checkbox";
import { Modal } from "../base/modal";
import { QuestionVariantCards } from "../base/question-variant-cards";
import { BookIcon } from "../icons/book-icon";
import { ChevronLeftIcon } from "../icons/chevron-left-icon";
import { ChevronRightIcon } from "../icons/chevron-right-icon";
import { CloseIcon } from "../icons/close-icon";
import { BlogWidgetQuestionExplanation } from "./blog-widget-question-explanation";
import { BlogWidgetQuestionOnly } from "./blog-widget-question-only";
import type { ComponentProps, FC } from "react";
import type { Annex } from "../../types/annex";

type Variant = {
  variantId: number;
  question: string;
  options: {
    id: string;
    text: string;
  }[];
  correctOptionId: string;
  explanation: string;
};

type Panel = "Explanation" | "Variants";
type Answers = Record<number, string | undefined>;

const VariantList: FC<{
  variants: Variant[];
  answers: Answers;
  selectedVariant: number;
  onVariantChange: (variant: number) => void;
}> = ({ variants, answers, selectedVariant, onVariantChange }) => {
  const [showAll, setShowAll] = useState(false);
  const previews = variants.map((item) => {
    const variant = item.variantId;
    const correct = item.options.find((o) => o.id === item.correctOptionId);
    const reveal = showAll || answers[variant];
    return {
      variant,
      question: item.question,
      answer: reveal ? (correct?.text ?? "") : "",
    };
  });

  return (
    <div
      className={cn(
        "[&_li_button[aria-pressed=true]]:bg-accent-soft/50",
        "motion-safe:[&_li_button]:transition-colors",
      )}
    >
      <Checkbox
        checked={showAll}
        onChange={(event) => setShowAll(event.target.checked)}
        labelClassName="mb-2 flex min-h-8 cursor-pointer items-center gap-2 text-sm"
      >
        Show all answers
      </Checkbox>
      <QuestionVariantCards
        variants={previews}
        selectedVariant={selectedVariant}
        onVariantChange={onVariantChange}
      />
    </div>
  );
};

export const BlogWidgetQuestionViewer: FC<{
  id: string;
  bank: string;
  subject?: string;
  variants: Variant[];
  annexes?: Annex[];
  learningObjectives?: ComponentProps<
    typeof BlogWidgetQuestionExplanation
  >["learningObjectives"];
  onAnnexClick?: (annex: Annex, editable: boolean) => void;
}> = ({
  id,
  bank,
  subject,
  variants,
  annexes,
  learningObjectives,
  onAnnexClick,
}) => {
  const [variant, setVariant] = useState(variants[0].variantId);
  const [answers, setAnswers] = useState<Answers>({});
  const [panel, setPanel] = useState<Panel>();
  const card = useRef<HTMLDivElement>(null);
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const position = variants.findIndex((v) => v.variantId === variant);
  const current = variants[position];
  if (!current) return null;

  const selected = answers[variant];
  const isCorrect = selected === current.correctOptionId;
  const correctIndex = current.options.findIndex(
    (o) => o.id === current.correctOptionId,
  );
  const hasVariants = variants.length > 1;

  const changeVariant = (
    next: number,
    direction = Math.sign(next - variant),
  ) => {
    if (next === variant) return;
    setVariant(next);
    if (isDesktop) card.current?.scrollIntoView({ block: "nearest" });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    card.current?.animate(
      [
        { opacity: 0, transform: `translateX(${direction * 36}px)` },
        { opacity: 1, transform: "translateX(0)" },
      ],
      { duration: 300, easing: "ease-out" },
    );
  };

  const togglePanel = (next: Panel) => {
    if (!isDesktop && next === "Variants") {
      card.current?.scrollIntoView({ block: "start" });
    }
    setPanel(panel === next ? undefined : next);
  };

  const pager = hasVariants && (
    <div className="flex items-center rounded-lg border border-rule-strong bg-paper">
      <ButtonIcon
        label="Previous variant"
        className="max-lg:size-10"
        onClick={() =>
          changeVariant(variants.at(position - 1)?.variantId ?? variant, -1)
        }
      >
        <ChevronLeftIcon />
      </ButtonIcon>
      <span
        aria-live="polite"
        aria-atomic="true"
        className="text-xs font-semibold tabular-nums"
      >
        <span className="sr-only">Variant </span>
        {position + 1} / {variants.length}
      </span>
      <ButtonIcon
        label="Next variant"
        className="max-lg:size-10"
        onClick={() =>
          changeVariant(variants[(position + 1) % variants.length].variantId, 1)
        }
      >
        <ChevronRightIcon />
      </ButtonIcon>
    </div>
  );

  const details = panel && (
    <div
      className={cn(
        "flex flex-col max-lg:rounded-t-xl max-lg:bg-paper",
        "max-lg:pb-[env(safe-area-inset-bottom)]",
        panel === "Variants"
          ? "max-lg:mt-[40dvh] max-lg:min-h-[60dvh]"
          : "max-lg:mt-[20dvh] max-lg:min-h-[80dvh]",
      )}
    >
      <div
        className={cn(
          "flex items-center justify-between gap-2 px-2 py-1 lg:px-4",
          "max-lg:sticky max-lg:top-0 max-lg:z-10 max-lg:rounded-t-xl max-lg:bg-paper",
        )}
      >
        <h3 className="m-0 text-base font-bold">{panel}</h3>
        {!isDesktop && panel === "Variants" && pager}
        <ButtonIcon
          className="max-lg:size-10"
          label={`Close ${panel.toLowerCase()}`}
          onClick={() => setPanel(undefined)}
        >
          <CloseIcon />
        </ButtonIcon>
      </div>
      <div className="p-2 lg:p-4 lg:pt-0">
        {panel === "Explanation" ? (
          <BlogWidgetQuestionExplanation
            explanation={current.explanation}
            annexes={annexes}
            onAnnexClick={onAnnexClick}
            learningObjectives={learningObjectives}
          />
        ) : (
          <VariantList
            variants={variants}
            answers={answers}
            selectedVariant={variant}
            onVariantChange={changeVariant}
          />
        )}
      </div>
    </div>
  );

  return (
    <>
      <div className="flex flex-col gap-3 overflow-clip p-2 lg:p-4">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-accent">
            {[bank, subject].filter(Boolean).join(" · ")}
          </span>
          {pager}
        </div>
        <div ref={card} className="scroll-mt-28">
          <BlogWidgetQuestionOnly
            question={current.question}
            options={current.options}
            correctOptionId={current.correctOptionId}
            annexes={annexes}
            onAnnexClick={onAnnexClick}
            selectedOptionId={selected ?? null}
            onOptionClick={(optionId) =>
              setAnswers({ ...answers, [variant]: optionId })
            }
            disabled={Boolean(selected)}
          />
        </div>
        <div
          className={cn(
            "flex flex-wrap items-center gap-2 max-lg:[&>button]:h-10",
            "max-sm:[&>button]:px-2",
          )}
        >
          <Button
            variant={selected ? "primary" : "default"}
            aria-expanded={panel === "Explanation"}
            onClick={() => togglePanel("Explanation")}
          >
            <BookIcon className="max-sm:hidden" />
            Explanation
          </Button>
          {hasVariants && (
            <Button
              aria-expanded={panel === "Variants"}
              onClick={() => togglePanel("Variants")}
            >
              Variants
            </Button>
          )}
          <span className="ml-auto font-mono text-xs text-muted">{id}</span>
        </div>
        <div
          role="status"
          className="flex items-center justify-between gap-2 text-sm empty:hidden"
        >
          {selected && (
            <>
              <span className={isCorrect ? "text-success" : "text-danger"}>
                {isCorrect
                  ? "Correct"
                  : `Incorrect · ${String.fromCharCode(65 + correctIndex)} is correct`}
              </span>
              <button
                type="button"
                onClick={() => setAnswers({ ...answers, [variant]: undefined })}
                className="cursor-pointer font-semibold text-accent hover:underline"
              >
                Try again
              </button>
            </>
          )}
        </div>
      </div>
      {isDesktop ? (
        panel && <div className="border-t border-rule">{details}</div>
      ) : (
        <Modal
          open={Boolean(panel)}
          onClose={() => setPanel(undefined)}
          className={cn(
            "m-0! h-dvh max-h-none! w-full! max-w-none! rounded-none!",
            "overflow-y-auto! overscroll-contain border-0! bg-transparent!",
            "motion-safe:transition-transform starting:translate-y-full",
          )}
        >
          {details}
        </Modal>
      )}
    </>
  );
};
