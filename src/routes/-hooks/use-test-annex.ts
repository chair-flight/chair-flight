import { useState } from "react";
import { useDisclose } from "../../libs/ui/hooks/use-disclose";
import type { Annex } from "../../libs/ui/types/annex";

export const useTestAnnex = () => {
  const { isOpen, open, close } = useDisclose();
  const [selection, setSelection] = useState<{
    annex?: Annex;
    editable: boolean;
  }>({ editable: false });

  const onAnnexClick = (annex: Annex, editable: boolean) => {
    setSelection({ annex, editable });
    open();
  };

  const annexModal = { open: isOpen, onClose: close };
  const annexViewer = {
    href: selection.annex?.href ?? "",
    width: selection.annex?.width,
    height: selection.annex?.height,
    editable: selection.editable,
    onClose: close,
  };

  return { annexModal, annexViewer, onAnnexClick };
};
