import { ButtonIcon } from "../../../libs/ui/components/base/button-icon";
import { CloseIcon } from "../../../libs/ui/components/icons/close-icon";
import { MenuIcon } from "../../../libs/ui/components/icons/menu-icon";
import { MoreIcon } from "../../../libs/ui/components/icons/more-icon";
import { RefreshIcon } from "../../../libs/ui/components/icons/refresh-icon";
import { StoryBlock } from "./story-block";
import type { FC } from "react";

export const BaseButtonIcon: FC = () => (
  <StoryBlock title="Enabled and disabled">
    <div className="flex items-center gap-3">
      <ButtonIcon label="Menu">
        <MenuIcon />
      </ButtonIcon>
      <ButtonIcon label="More actions" variant="default">
        <MoreIcon />
      </ButtonIcon>
      <ButtonIcon label="Shuffle">
        <RefreshIcon />
      </ButtonIcon>
      <ButtonIcon label="Disabled" disabled>
        <CloseIcon />
      </ButtonIcon>
    </div>
  </StoryBlock>
);
