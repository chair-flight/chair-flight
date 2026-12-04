import { OmniSearchDialog } from "../../../libs/ui/components/base/omni-search-dialog";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const BaseOmniSearchDialogStory: Story = () => (
  <>
    <StoryBlock title="Empty">
      <OmniSearchDialog searchScope="ATPL" />
    </StoryBlock>
    <StoryBlock title="Results">
      <OmniSearchDialog
        searchValue="lift"
        results={[
          {
            type: "chapter",
            id: "081.01",
            info: "ATPL · Chapter",
            href: "#chapter",
            text: "Lift",
            terms: ["lift"],
          },
          {
            type: "tests-page",
            id: "Tests",
            info: "ATPL",
            href: "#tests",
            text: "Resume and review your tests.",
            terms: [],
          },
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
      <OmniSearchDialog searchValue="unmatched" results={[]} />
    </StoryBlock>
  </>
);

BaseOmniSearchDialogStory.title = "Omni search dialog";
BaseOmniSearchDialogStory.about =
  "Empty, results and nothing-found states without a modal.";
BaseOmniSearchDialogStory.group = "Base";
BaseOmniSearchDialogStory.snippet = `<OmniSearchDialog
  searchPlaceholder="Search"
  searchScope="B737"
  searchValue="fuel"
  results={[
    {
      type: "chapter",
      id: "12",
      info: "B737",
      href: "/question-banks/b737/chapters/12",
      text: "Fuel",
      terms: ["fuel"],
    },
  ]}
  status="1 result"
  showFooter={true}
  activeIndex={0}
  onSearchValueChange={(value) => {}}
  onKeyDown={(event) => {}}
  onCloseButtonClick={() => {}}
  onLinkClick={(event) => {}}
/>`;
