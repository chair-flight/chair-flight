import { QuestionExplanation } from "../base/question-explanation";
import { QuestionLearningObjectivesTable } from "../base/question-learning-objectives-table";
import type { ComponentProps, FC } from "react";
import type { Annex } from "../../types/annex";

export const BlogWidgetQuestionExplanation: FC<{
  explanation: string;
  annexes?: Annex[];
  onAnnexClick?: (annex: Annex, editable: boolean) => void;
  learningObjectives?: ComponentProps<
    typeof QuestionLearningObjectivesTable
  >["learningObjectives"];
}> = ({ explanation, annexes, onAnnexClick, learningObjectives = [] }) => (
  <>
    <QuestionExplanation
      explanation={explanation}
      annexes={annexes}
      onAnnexClick={onAnnexClick}
    />
    {learningObjectives.length > 0 && (
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer py-2 font-semibold">
          Learning objectives
        </summary>
        <QuestionLearningObjectivesTable
          learningObjectives={learningObjectives}
        />
      </details>
    )}
  </>
);
