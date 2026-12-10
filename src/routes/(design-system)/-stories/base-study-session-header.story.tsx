import { useState } from "react";
import { StudySessionHeader } from "../../../libs/ui/components/base/study-session-header";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const BaseStudySessionHeaderStory: Story = () => {
  const [current, setCurrent] = useState(4);
  const [open, setOpen] = useState(false);

  const props = {
    breadcrumbs: ["ATPL", "Aircraft General Knowledge"],
    questionNavigation: {
      currentIndex: current,
      total: 20,
      open,
      onToggle: () => setOpen((previous) => !previous),
      onPrevious: () => setCurrent((previous) => previous - 1),
      onNext: () => setCurrent((previous) => previous + 1),
    },
    exitButton: { onClick: () => undefined },
  };

  return (
    <div className="flex flex-col gap-6">
      <StoryBlock title="Desktop">
        <StudySessionHeader {...props} />
      </StoryBlock>
      <StoryBlock title="Mobile" note="375 px.">
        <div className="w-[375px]">
          <StudySessionHeader {...props} />
        </div>
      </StoryBlock>
      <StoryBlock title="Exam timer">
        <StudySessionHeader
          {...props}
          timer={{ hours: 0, minutes: 4, seconds: 12, warning: true }}
        />
      </StoryBlock>
      <StoryBlock title="Mobile: all answered">
        <div className="w-[375px]">
          <StudySessionHeader
            {...props}
            exitButton={{ emphasize: true, onClick: () => undefined }}
          />
        </div>
      </StoryBlock>
    </div>
  );
};

BaseStudySessionHeaderStory.title = "Study session header";
BaseStudySessionHeaderStory.about =
  "Breadcrumb, centred question navigation, exam timer and exit button for test sessions.";
BaseStudySessionHeaderStory.group = "Base";
BaseStudySessionHeaderStory.snippet = `<StudySessionHeader
  breadcrumbs={["ATPL", "Aircraft General Knowledge"]}
  timer={{ hours: 1, minutes: 30, seconds: 0, warning: false }}
  questionNavigation={{
    currentIndex: 0,
    total: 20,
    open: false,
    onToggle: () => {},
    onPrevious: () => {},
    onNext: () => {},
  }}
  exitButton={{ emphasize: false, onClick: () => {} }}
/>`;
