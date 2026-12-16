import { useState } from "react";
import { getTestScore } from "../../../libs/core/tests/get-test-score";
import type { Test } from "../../../libs/schemas/tests/test";
import type { Annex } from "../../../libs/ui/types/annex";

export const useTestReview = (test: Test) => {
  const [annexId, setAnnexId] = useState<string>();

  const annexes = test.questions.flatMap((q) => q.annexes);
  const annex = annexes.find((a) => a.id === annexId);

  return {
    annexDialog: {
      isOpen: annex !== undefined,
      viewer: {
        annotations: annex?.annotations,
        editable: annex?.isEditable,
        height: annex?.height,
        href: annex?.href ?? "",
        width: annex?.width,
      },
      close: () => setAnnexId(undefined),
    },
    reviewer: {
      result: getTestScore(test),
      test: {
        ...test,
        questions: test.questions.map((q) => ({ ...q, flagged: q.isFlagged })),
      },
      onAnnexClick: (clicked: Annex) => setAnnexId(clicked.id),
    },
  };
};
