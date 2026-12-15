import { BackgroundPattern1 } from "../../../libs/ui/components/outlines/background-pattern-1";
import { GraphicAirplaneAirbus320Front } from "../../../libs/ui/components/outlines/graphic-airplane-airbus-320-front";
import { GraphicAirplaneAirbus320Side } from "../../../libs/ui/components/outlines/graphic-airplane-airbus-320-side";
import { GraphicAirplaneAirbus320Top } from "../../../libs/ui/components/outlines/graphic-airplane-airbus-320-top";
import { GraphicAirplaneBoeing737Front } from "../../../libs/ui/components/outlines/graphic-airplane-boeing-737-front";
import { GraphicAirplaneBoeing737Side } from "../../../libs/ui/components/outlines/graphic-airplane-boeing-737-side";
import { GraphicAirplaneBoeing737Top } from "../../../libs/ui/components/outlines/graphic-airplane-boeing-737-top";
import { GraphicAirplaneCessna172Side } from "../../../libs/ui/components/outlines/graphic-airplane-cessna-172-side";
import { GraphicAirplaneTecnamP2006tSide } from "../../../libs/ui/components/outlines/graphic-airplane-tecnam-p2006t-side";
import { GraphicLostFlightChart } from "../../../libs/ui/components/outlines/graphic-lost-flight-chart";
import { GraphicPropeller } from "../../../libs/ui/components/outlines/graphic-propeller";
import { GraphicTurbofan } from "../../../libs/ui/components/outlines/graphic-turbofan";
import { GraphicWing } from "../../../libs/ui/components/outlines/graphic-wing";
import { GraphicYoke } from "../../../libs/ui/components/outlines/graphic-yoke";
import { StoryBlock } from "../-components/story-block";
import type { FC } from "react";
import type { Story } from "../../../libs/ui/types/story";

const modules = import.meta.glob<Record<string, FC<{ className?: string }>>>(
  "../../../libs/ui/components/outlines/{subject-atpl,subject-ppl,b737,chapter-a320}-*.tsx",
  { eager: true },
);

const icons = Object.entries(modules).map(([path, module]) => {
  const filename = path
    .slice(path.lastIndexOf("/") + 1, -4)
    .replace(/^(chapter|subject)-/, "");
  const [bank, code, ...words] = filename.split("-");
  const name = words
    .join(" ")
    .replace(/^\w/, (letter) => letter.toUpperCase())
    .replace(/\b(apu|atc|nav)\b/gi, (word) => word.toUpperCase());
  return { bank, code, name, Icon: Object.values(module)[0] };
});

export const OutlinesSvgStory: Story = () => (
  <div className="flex max-w-4xl flex-col gap-10">
    <section>
      <h2 className="mb-4 font-semibold uppercase">Airplanes</h2>
      <div className="grid gap-6 sm:grid-cols-2">
        <StoryBlock title="Airbus A320-200 · side view">
          <GraphicAirplaneAirbus320Side className="w-full text-accent" />
        </StoryBlock>
        <StoryBlock title="Boeing 737-800 · side view">
          <GraphicAirplaneBoeing737Side className="w-full text-accent" />
        </StoryBlock>
        <StoryBlock title="Airbus A320-200 · front view">
          <GraphicAirplaneAirbus320Front className="w-full text-accent" />
        </StoryBlock>
        <StoryBlock title="Boeing 737-800 · front view">
          <GraphicAirplaneBoeing737Front className="w-full text-accent" />
        </StoryBlock>
        <StoryBlock title="Airbus A320neo · top view">
          <GraphicAirplaneAirbus320Top className="mx-auto max-h-80 w-full text-accent" />
        </StoryBlock>
        <StoryBlock title="Boeing 737-800 · top view">
          <GraphicAirplaneBoeing737Top className="mx-auto max-h-80 w-full text-accent" />
        </StoryBlock>
        <StoryBlock title="Cessna 172 · side view">
          <GraphicAirplaneCessna172Side className="w-full text-accent" />
        </StoryBlock>
        <StoryBlock title="Tecnam P2006T · side view">
          <GraphicAirplaneTecnamP2006tSide className="w-full text-accent" />
        </StoryBlock>
      </div>
    </section>
    <section>
      <h2 className="mb-4 font-semibold uppercase">Graphics</h2>
      <div className="grid gap-6 sm:grid-cols-2">
        <StoryBlock title="Turbofan">
          <GraphicTurbofan className="w-full text-accent" />
        </StoryBlock>
        <StoryBlock title="Propeller">
          <GraphicPropeller className="w-full text-accent" />
        </StoryBlock>
        <StoryBlock title="Swept wing · top view">
          <GraphicWing className="w-full text-accent" />
        </StoryBlock>
        <StoryBlock title="Yoke">
          <GraphicYoke className="w-full text-accent" />
        </StoryBlock>
        <StoryBlock title="Lost flight chart">
          <GraphicLostFlightChart className="w-full text-accent" />
        </StoryBlock>
        <StoryBlock title="Background pattern 1">
          <BackgroundPattern1 className="aspect-3/2 h-auto w-full text-accent" />
        </StoryBlock>
      </div>
    </section>
    {["atpl", "ppl", "b737", "a320"].map((bank) => (
      <section key={bank}>
        <h2 className="mb-4 font-semibold uppercase">{bank}</h2>
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 xl:grid-cols-4">
          {icons
            .filter((icon) => icon.bank === bank)
            .map(({ code, name, Icon }) => (
              <StoryBlock key={code} title={`${code} · ${name}`}>
                <Icon className="mx-auto block size-24 text-accent sm:size-32" />
              </StoryBlock>
            ))}
        </div>
      </section>
    ))}
  </div>
);

OutlinesSvgStory.title = "SVG Outlines";
OutlinesSvgStory.about =
  "Line drawings of aircraft and parts, and subject and chapter icons.";
OutlinesSvgStory.group = "SVG";
OutlinesSvgStory.snippet = `<GraphicAirplaneAirbus320Side className="w-full text-accent" />
<GraphicAirplaneBoeing737Side className="w-full text-accent" />
<GraphicAirplaneAirbus320Top className="w-full text-accent" />
<GraphicAirplaneBoeing737Top className="w-full text-accent" />
<GraphicAirplaneCessna172Side className="w-full text-accent" />
<GraphicAirplaneTecnamP2006tSide className="w-full text-accent" />
<GraphicWing className="w-full text-accent" />
<PplNavigation className="size-20 text-accent" />
<AtplInstruments className="size-20 text-accent" />
<B737FlightControls className="size-20 text-accent" />
<A320FlightControls className="size-20 text-accent" />`;
