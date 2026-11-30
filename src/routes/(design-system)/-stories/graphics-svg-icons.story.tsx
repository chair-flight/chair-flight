import { cn } from "../../../libs/ui/utils/cn";
import { StoryBlock } from "../-components/story-block";
import type { FC } from "react";
import type { Story } from "../../../libs/ui/types/story";

const ICON_MODULES = import.meta.glob<Record<string, FC<{ size?: number }>>>(
  [
    "../../../libs/ui/components/icons/*-icon.tsx",
    "!../../../libs/ui/components/icons/svg-icon.tsx",
  ],
  { eager: true },
);

const ICONS = Object.values(ICON_MODULES)
  .flatMap((module) => Object.entries(module))
  .toSorted(([first], [second]) => first.localeCompare(second));

export const GraphicsSvgIconsStory: Story = () => (
  <StoryBlock title="Icon library">
    <div className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-3">
      {ICONS.map(([name, Icon]) => (
        <div
          key={name}
          className={cn(
            "flex flex-col items-center gap-3 rounded-xl border",
            "border-rule px-2 py-4",
          )}
        >
          <Icon />
          <span className="text-center text-xs break-all text-muted">
            {name}
          </span>
        </div>
      ))}
    </div>
  </StoryBlock>
);

GraphicsSvgIconsStory.title = "SVG Icons";
GraphicsSvgIconsStory.about = "UI icons at their default 16 × 16 px size.";
GraphicsSvgIconsStory.group = "SVG";
