import { useState } from "react";
import { Button } from "../../../libs/ui/components/base/button";
import { QuestionNavigation } from "../../../libs/ui/components/base/question-navigation";
import { QuestionViewerBody } from "../../../libs/ui/components/base/question-viewer-body";
import { StoryBlock } from "../-components/story-block";
import { ITEMS } from "./base-question-navigation.story";
import type { Story } from "../../../libs/ui/types/story";

type Tab = "info" | "navigation" | "variants";

const PARAGRAPH =
  "Which of the following statements about hydraulic pressure is correct? " +
  "Consider the system with two engine driven pumps and one electric pump.";

export const BaseQuestionViewerBodyStory: Story = () => {
  const [tab, setTab] = useState<Tab | undefined>(undefined);
  const [current, setCurrent] = useState(4);

  return (
    <StoryBlock
      title="Body"
      note="At 1024 px or wider the aside slides in next to the question. Below that it is a drawer over the whole app, with a dimmed sleeve to dismiss. Resize the window to compare."
    >
      <div className="flex flex-wrap gap-2">
        {(["info", "navigation", "variants"] as const).map((name) => (
          <Button key={name} onClick={() => setTab(name)}>
            {name}
          </Button>
        ))}
        <Button onClick={() => setTab(undefined)}>close</Button>
      </div>
      <div className="h-140 overflow-hidden rounded-lg border border-rule bg-canvas">
        <QuestionViewerBody currentTab={tab} onTabChange={setTab}>
          <QuestionViewerBody.Main>
            <div className="flex flex-col gap-2">
              {[...Array(3).keys()].map((index) => (
                <div
                  key={index}
                  className="rounded-lg border border-rule bg-paper p-3 text-sm"
                >
                  {PARAGRAPH}
                </div>
              ))}
            </div>
          </QuestionViewerBody.Main>
          <QuestionViewerBody.Aside tab="info" title="Explanation">
            <p className="m-0 text-sm">{PARAGRAPH.repeat(6)}</p>
          </QuestionViewerBody.Aside>
          <QuestionViewerBody.Aside tab="navigation" title="Navigation" compact>
            <QuestionNavigation
              items={ITEMS}
              currentIndex={current}
              onSelect={setCurrent}
            />
          </QuestionViewerBody.Aside>
          <QuestionViewerBody.Aside tab="variants" title="Variants">
            <p className="m-0 text-sm">{PARAGRAPH}</p>
          </QuestionViewerBody.Aside>
        </QuestionViewerBody>
      </div>
    </StoryBlock>
  );
};

BaseQuestionViewerBodyStory.title = "Question viewer body";
BaseQuestionViewerBodyStory.about =
  "The question column with a sliding aside or mobile drawer.";
BaseQuestionViewerBodyStory.group = "Base";
BaseQuestionViewerBodyStory.snippet = `<QuestionViewerBody
  currentTab="info"
  onTabChange={(tab) => {}}
  shakes={0}
  framed={false}
>
  <QuestionViewerBody.Main>Question</QuestionViewerBody.Main>
  <QuestionViewerBody.Aside tab="info" title="Explanation" compact={false}>
    Explanation
  </QuestionViewerBody.Aside>
</QuestionViewerBody>`;
