import { useState } from "react";
import { NestedCheckboxSelect } from "../../../libs/ui/components/base/nested-checkbox-select";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

const ITEMS = [
  {
    id: "050.01",
    label: "The atmosphere",
    subLabel: "210 questions",
    children: [
      { id: "050.01.01", label: "Composition", subLabel: "60 questions" },
      { id: "050.01.02", label: "Air temperature", subLabel: "150 questions" },
    ],
  },
  {
    id: "050.02",
    label: "Wind",
    subLabel: "180 questions",
    children: [
      { id: "050.02.01", label: "Definition", subLabel: "180 questions" },
    ],
  },
];

export const BaseNestedCheckboxSelectStory: Story = () => {
  const [values, setValues] = useState(["050.01", "050.01.01", "050.01.02"]);

  return (
    <StoryBlock title="Subject and chapter selection">
      <div className="flex max-w-md flex-col gap-3">
        <NestedCheckboxSelect
          items={ITEMS}
          values={values}
          onChange={setValues}
        />
        <p className="m-0 text-xs text-muted">Selected: {values.join(", ")}</p>
      </div>
    </StoryBlock>
  );
};

BaseNestedCheckboxSelectStory.title = "Nested checkbox select";
BaseNestedCheckboxSelectStory.about =
  "Parent checkboxes that expand to their children, with a mixed state.";
BaseNestedCheckboxSelectStory.group = "Base";
BaseNestedCheckboxSelectStory.snippet = `<NestedCheckboxSelect
  items={[
    {
      id: "010",
      label: "Air law",
      subLabel: "120 questions",
      children: [{ id: "010.01", label: "ICAO", subLabel: "40 questions" }],
    },
  ]}
  values={["010.01"]}
  className="max-h-80"
  onChange={(values) => {}}
/>`;
