import { useState } from "react";
import { QuestionViewerHeader } from "../../../libs/ui/components/base/question-viewer-header";
import { STORY_LINK, StoryBlock } from "../-components/story-block";
import { ITEMS } from "./base-question-navigation.story";
import type { Story } from "../../../libs/ui/types/story";

const TIME = { hours: 1, minutes: 24, seconds: 9 };

export const BaseQuestionViewerHeaderStory: Story = () => {
  const [current, setCurrent] = useState(4);
  const [open, setOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [flagged, setFlagged] = useState(false);
  const [shuffleCount, setShuffleCount] = useState(0);
  const [copied, setCopied] = useState(false);

  const link = {
    copied,
    onCopy: () => setCopied((previous) => !previous),
  };
  const onExit = () => undefined;

  const shuffle = {
    count: shuffleCount,
    onShuffle: () => setShuffleCount((previous) => previous + 1),
  };

  const infoPanel = {
    open: infoOpen,
    onToggle: () => setInfoOpen((previous) => !previous),
  };
  const flag = {
    flagged,
    onToggle: () => setFlagged((previous) => !previous),
  };

  const questionNavigation = {
    currentIndex: current,
    total: ITEMS.length,
    open,
    onToggle: () => setOpen((previous) => !previous),
    onPrevious: () => setCurrent((previous) => previous - 1),
    onNext: () => setCurrent((previous) => previous + 1),
  };

  const layouts = [
    {
      title: "All elements",
      props: {
        time: TIME,
        openQuestion: { to: "/" as const },
        link,
        shuffle,
        flag,
        infoPanel,
        questionNavigation,
        onExit,
      },
    },
    {
      title: "Exam layout",
      props: { time: TIME, flag, questionNavigation, onExit },
    },
    {
      title: "Exam layout, all answered",
      props: { time: TIME, flag, questionNavigation, onExit, exitReady: true },
    },
    {
      title: "Study layout",
      props: { flag, infoPanel, questionNavigation, onExit },
    },
    {
      title: "Single question viewer layout",
      props: { link, shuffle, infoPanel },
    },
    {
      title: "Multiple question viewer layout",
      props: { link, shuffle, infoPanel, questionNavigation },
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <StoryBlock
        title="Floating: all elements"
        note="Desktop only; below 512 px it is always full width."
      >
        <div>
          <QuestionViewerHeader
            backButton={STORY_LINK}
            title="Hydraulics"
            {...layouts[0].props}
          />
        </div>
      </StoryBlock>
      {layouts.map(({ title, props }) => (
        <StoryBlock key={title} title={`Standard: ${title}`}>
          <QuestionViewerHeader
            fullWidth
            backButton={STORY_LINK}
            title="Hydraulics"
            {...props}
          />
        </StoryBlock>
      ))}
      {layouts.map(({ title, props }) => (
        <StoryBlock
          key={title}
          title={`Mobile: ${title}`}
          note="375 px. The title is hidden below 448 px."
        >
          <div className="w-[375px]">
            <QuestionViewerHeader
              backButton={STORY_LINK}
              title="Hydraulics"
              {...props}
            />
          </div>
        </StoryBlock>
      ))}
    </div>
  );
};

BaseQuestionViewerHeaderStory.title = "Question viewer header";
BaseQuestionViewerHeaderStory.about =
  "Back link, title, time and question navigation bar.";
BaseQuestionViewerHeaderStory.group = "Base";
BaseQuestionViewerHeaderStory.snippet = `<QuestionViewerHeader
  fullWidth={true}
  backButton={STORY_LINK}
  title="QCJDM"
  time={{ hours: 1, minutes: 30, seconds: 0, warning: false }}
  openQuestion={STORY_LINK}
  link={{ copied: false, onCopy: () => {} }}
  shuffle={{ count: 3, onShuffle: () => {} }}
  flag={{ flagged: true, onToggle: () => {} }}
  infoPanel={{ open: false, onToggle: () => {} }}
  questionNavigation={{
    currentIndex: 0,
    total: 20,
    open: false,
    onToggle: () => {},
    onPrevious: () => {},
    onNext: () => {},
  }}
  exitReady={false}
  onExit={() => {}}
/>`;
