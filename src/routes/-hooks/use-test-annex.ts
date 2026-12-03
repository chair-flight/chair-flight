import { useCallback, useMemo, useState } from "react";
import { useDisclose } from "../../libs/ui/hooks/use-disclose";
import type { QuestionAnnex } from "../../libs/schemas/app/question-annex";

export const useTestAnnex = () => {
  const { isOpen, open, close } = useDisclose();
  const [selection, setSelection] = useState<{
    annex?: QuestionAnnex;
    editable: boolean;
  }>({ editable: false });

  const onAnnexClick = useCallback(
    (annex: QuestionAnnex, editable: boolean) => {
      setSelection({ annex, editable });
      open();
    },
    [open],
  );

  const annexModal = useMemo(
    () => ({ open: isOpen, onClose: close }),
    [close, isOpen],
  );
  const annexViewer = useMemo(
    () => ({
      href: selection.annex?.href ?? "",
      width: selection.annex?.width,
      height: selection.annex?.height,
      annotations: selection.annex?.annotations,
      editable: selection.editable,
      onClose: close,
    }),
    [close, selection],
  );

  return { annexModal, annexViewer, onAnnexClick };
};
