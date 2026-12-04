import { useState } from "react";
import { SliderWithInput } from "../../../libs/ui/components/base/slider-with-input";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const BaseSliderWithInputStory: Story = () => {
  const [value, setValue] = useState(40);

  return (
    <StoryBlock title="Enabled and disabled">
      <div className="grid max-w-md gap-4">
        <SliderWithInput value={value} min={1} max={100} onChange={setValue} />
        <SliderWithInput
          value={value}
          min={1}
          max={100}
          disabled
          onChange={setValue}
        />
      </div>
    </StoryBlock>
  );
};

BaseSliderWithInputStory.title = "Slider with input";
BaseSliderWithInputStory.about =
  "A number field and a range slider kept in sync.";
BaseSliderWithInputStory.group = "Base";
BaseSliderWithInputStory.snippet = `<SliderWithInput
  value={20}
  min={1}
  max={100}
  disabled={false}
  onChange={(value) => {}}
/>`;
