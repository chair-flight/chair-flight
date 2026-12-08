import { useState } from "react";
import { Checkbox } from "../../../libs/ui/components/base/checkbox";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

const OPTIONS = ["Meteorology", "Navigation", "Performance"];

export const BaseCheckboxStory: Story = () => {
  const [checked, setChecked] = useState<string[]>(["Navigation"]);
  const all = checked.length === OPTIONS.length;

  return (
    <div className="grid gap-6">
      <StoryBlock title="States">
        <div className="grid gap-3">
          <Checkbox labelClassName="flex items-center gap-2 text-sm">
            Unchecked
          </Checkbox>
          <Checkbox
            labelClassName="flex items-center gap-2 text-sm"
            defaultChecked
          >
            Checked
          </Checkbox>
          <Checkbox
            labelClassName="flex items-center gap-2 text-sm"
            disabled
            defaultChecked
          >
            Disabled
          </Checkbox>
        </div>
      </StoryBlock>
      <StoryBlock title="Indeterminate">
        <div className="grid gap-2">
          <Checkbox
            labelClassName="flex items-center gap-2 text-sm font-semibold"
            checked={all}
            indeterminate={!all && checked.length > 0}
            onChange={() => setChecked(all ? [] : OPTIONS)}
          >
            All subjects
          </Checkbox>
          {OPTIONS.map((option) => (
            <Checkbox
              key={option}
              labelClassName="flex items-center gap-2 pl-6 text-sm"
              checked={checked.includes(option)}
              onChange={() =>
                setChecked(
                  checked.includes(option)
                    ? checked.filter((value) => value !== option)
                    : [...checked, option],
                )
              }
            >
              {option}
            </Checkbox>
          ))}
        </div>
      </StoryBlock>
    </div>
  );
};

BaseCheckboxStory.title = "Checkbox";
BaseCheckboxStory.about =
  "A checkbox with checked, indeterminate and disabled states.";
BaseCheckboxStory.group = "Base";
BaseCheckboxStory.snippet = `<Checkbox
  checked={true}
  indeterminate={false}
  disabled={false}
  className="disabled:cursor-default"
  onChange={(event) => {}}
/>`;
