import { useState } from "react";
import { QuestionViewer } from "../../../libs/ui/components/elements/question-viewer";
import { STORY_LINK, StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const ElementsQuestionViewerStory: Story = () => {
  const [tab, setTab] = useState<"question" | "explanation">("explanation");
  const [selectedOptionId, setSelectedOptionId] = useState<string>();
  const [shuffleCount, setShuffleCount] = useState(0);
  const [variant, setVariant] = useState(1);
  const [questionIndex, setQuestionIndex] = useState(0);

  return (
    <StoryBlock title="Default">
      <div className="h-[560px] overflow-hidden rounded-lg border border-rule">
        <QuestionViewer
          tab={tab}
          onTabChange={setTab}
          shuffle={{
            count: shuffleCount,
            onShuffle: () => {
              setShuffleCount((previous) => previous + 1);
              setSelectedOptionId(undefined);
            },
          }}
          navigation={{
            currentQuestionIndex: questionIndex,
            totalQuestions: 12,
            onNavigation: (target) =>
              setQuestionIndex((previous) => {
                if (typeof target === "number") return target;
                return target === "next" ? previous + 1 : previous - 1;
              }),
          }}
          information={{
            explanation: "The cylinder is filled to **1850 psi**.",
            links: [{ label: "Chapter", text: "Oxygen", link: STORY_LINK }],
            variants: {
              items: [
                {
                  variant: 1,
                  question: "What is the maximum oxygen pressure?",
                },
                { variant: 2, question: "Oxygen psi?" },
              ],
              selectedVariant: variant,
              onVariantChange: setVariant,
            },
          }}
          goBack={{ onClick: () => undefined }}
          linkToQuestion={STORY_LINK}
          onAnnexClick={() => undefined}
          annexModal={{ open: false, onClose: () => undefined }}
          annexViewer={{ href: "" }}
          question={{
            title: "Q1",
            question: "What is the flight crew maximum oxygen pressure?",
            options: [
              { id: "a", text: "1850 psi" },
              { id: "b", text: "1100 psi" },
              { id: "c", text: "3000 psi" },
              { id: "d", text: "1000 psi" },
            ],
            correctOptionId: "a",
            selectedOptionId,
            showResult: Boolean(selectedOptionId),
            onOptionClick: setSelectedOptionId,
          }}
        />
      </div>
    </StoryBlock>
  );
};

ElementsQuestionViewerStory.title = "Question viewer";
ElementsQuestionViewerStory.about =
  "A question with optional navigation, explanation and variants.";
ElementsQuestionViewerStory.group = "Elements";
ElementsQuestionViewerStory.snippet = `<QuestionViewer
  tab="question"
  onTabChange={(tab) => {}}
  question={{
    question: "What is lift?",
    options: [{ id: "a", text: "A force" }],
    onOptionClick: (optionId) => {},
  }}
  annexModal={{ open: false, onClose: () => {} }}
  annexViewer={{ href: "/content/annexes/b737/annex-1.png" }}
  onAnnexClick={(annex, editable) => {}}
  goBack={{ label: "Back", onClick: () => {} }}
  linkToQuestion={STORY_LINK}
  shuffle={{ count: 3, onShuffle: () => {} }}
  navigation={{
    currentQuestionIndex: 0,
    totalQuestions: 20,
    statuses: ["correct"],
    flags: [true],
    onNavigation: (target) => {},
  }}
  information={{
    explanation: "Lift is an aerodynamic force.",
    variants: {
      items: [{ variant: 1, question: "What is lift?", correctText: "A force" }],
      selectedVariant: 1,
      onVariantChange: (variant) => {},
    },
    links: [{ label: "010.01", text: "ICAO", link: STORY_LINK }],
    relatedQuestions: [{ label: "QABCD", text: "Drag", link: STORY_LINK }],
    notes: [{ title: "Note", content: "Check the units." }],
  }}
/>`;
