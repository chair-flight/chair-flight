import { AnimatedBackground } from "../../../libs/ui/components/base/animated-background";
import { StoryBlock } from "../-components/story-block";
import type { AnimatedBackgroundScene } from "../../../libs/ui/components/base/animated-background";
import type { Story } from "../../../libs/ui/types/story";

const SCENES: { scene: AnimatedBackgroundScene; name: string }[] = [
  { scene: "streamlines", name: "Streamlines" },
  { scene: "git", name: "Git flows" },
  { scene: "variants", name: "Variants" },
  { scene: "runway", name: "Runway" },
  { scene: "traffic", name: "Air traffic" },
];

export const BaseAnimatedBackgroundStory: Story = () => (
  <div className="flex max-w-5xl flex-col gap-4">
    {SCENES.map(({ scene, name }) => (
      <StoryBlock key={scene} title={name}>
        <div className="relative h-112 w-full">
          <AnimatedBackground
            scene={scene}
            className="absolute inset-0 text-muted"
          />
        </div>
      </StoryBlock>
    ))}
  </div>
);

BaseAnimatedBackgroundStory.title = "Animated background";
BaseAnimatedBackgroundStory.about =
  "A gray animated line drawing for one home page section, laid out against the section it sits in.";
BaseAnimatedBackgroundStory.group = "Base";
