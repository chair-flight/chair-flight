import { OmniSearchDialog } from "../../../libs/ui/components/base/omni-search-dialog";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

const INDEX = [
  {
    section: "ATPL Theory",
    items: [
      { text: "Browse subjects", href: "/question-banks/atpl_a/content" },
      { text: "Create a test", href: "/question-banks/atpl_a/tests/new" },
    ],
  },
  {
    section: "Chair Flight",
    items: [
      { text: "Blog", href: "/blog" },
      { text: "About", href: "/about" },
    ],
  },
];

export const BaseOmniSearchDialogStory: Story = () => (
  <>
    <StoryBlock title="Index — editable input and removable scope">
      <OmniSearchDialog searchScope="ATPL Theory" index={INDEX} />
    </StoryBlock>
    <StoryBlock title="Results — each resource has its own icon">
      <OmniSearchDialog
        index={INDEX}
        searchValue="lift"
        results={[
          {
            type: "question",
            id: "QABCD",
            info: "ATPL · 081.01",
            href: "#question",
            text: "How does the angle of attack affect lift?",
            terms: ["lift"],
          },
          {
            type: "learning-objective",
            id: "081.01.01",
            info: "ATPL · Learning objective",
            href: "#objective",
            text: "Explain the relationship between lift and angle of attack. This longer extract demonstrates the two-line limit when more context is available in the source document.",
            terms: ["lift"],
          },
          {
            type: "blog-post",
            id: "principles-of-flight",
            info: "Understanding lift · 2026-11-28",
            href: "#post",
            text: "Explore the principles of lift with our latest study guide.",
            terms: ["lift"],
          },
        ]}
      />
    </StoryBlock>
    <StoryBlock title="Nothing found">
      <OmniSearchDialog index={INDEX} searchValue="unmatched" results={[]} />
    </StoryBlock>
  </>
);

BaseOmniSearchDialogStory.title = "Omni search dialog";
BaseOmniSearchDialogStory.about =
  "Search index, results and empty states without a modal.";
BaseOmniSearchDialogStory.group = "Base";
