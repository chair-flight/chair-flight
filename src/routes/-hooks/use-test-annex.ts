import { useState } from "react";
import { useDisclose } from "../../libs/ui/hooks/use-disclose";
import type { QuestionAnnex } from "../../libs/schemas/app/question-annex";

export const useTestAnnex = () => {
  const { isOpen, open, close } = useDisclose();
  const [selection, setSelection] = useState<{
    annex?: QuestionAnnex;
    editable: boolean;
  }>({ editable: false });

  const onAnnexClick = (annex: QuestionAnnex, editable: boolean) => {
    setSelection({ annex, editable });
    open();
  };

  const annexModal = { open: isOpen, onClose: close };
  const annexViewer = {
    href: selection.annex?.href ?? "",
    width: selection.annex?.width,
    height: selection.annex?.height,
    annotations: selection.annex?.annotations,
    editable: selection.editable,
    onClose: close,
  };

  return { annexModal, annexViewer, onAnnexClick };
};
