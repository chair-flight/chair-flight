import { useState } from "react";
import { VariantsDemoAndsButtons } from "../../../libs/ui/components/base/variants-demo-ands-buttons";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const BaseVariantsDemoAndsButtonsStory: Story = () => {
  const [hemisphere, setHemisphere] = useState<"northern" | "southern">(
    "northern",
  );
  const [speed, setSpeed] = useState<"accelerate" | "decelerate">("accelerate");

  const select = (
    nextHemisphere: "northern" | "southern",
    nextSpeed: "accelerate" | "decelerate",
  ) => {
    setHemisphere(nextHemisphere);
    setSpeed(nextSpeed);
  };

  return (
    <div className="max-w-md">
      <StoryBlock title="ANDS buttons">
        <VariantsDemoAndsButtons
          hemisphere={hemisphere}
          speed={speed}
          onSelect={select}
        />
      </StoryBlock>
    </div>
  );
};

BaseVariantsDemoAndsButtonsStory.title = "Variants demo ANDS buttons";
BaseVariantsDemoAndsButtonsStory.about =
  "A controlled table of compass acceleration errors with a button per case.";
BaseVariantsDemoAndsButtonsStory.group = "Base";
BaseVariantsDemoAndsButtonsStory.snippet = `<VariantsDemoAndsButtons
  hemisphere="northern"
  speed="accelerate"
  onSelect={(hemisphere, speed) => {}}
  className="max-w-md"
/>`;
