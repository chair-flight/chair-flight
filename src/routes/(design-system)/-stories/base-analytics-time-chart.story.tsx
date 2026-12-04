import { AnalyticsTimeChart } from "../../../libs/ui/components/base/analytics-time-chart";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

const DATES = Array.from(
  { length: 30 },
  (_, index) => `2026-11-${String(index + 1).padStart(2, "0")}`,
);

const SERIES = ["Created", "Completed"].map((label, line) => ({
  label,
  values: DATES.map((_, index) => 12 - line * 8 + ((index * 7) % 6)),
}));

export const BaseAnalyticsTimeChartStory: Story = () => (
  <>
    <StoryBlock title="Two lines">
      <AnalyticsTimeChart dates={DATES} series={SERIES} />
    </StoryBlock>
    <StoryBlock title="Four lines">
      <AnalyticsTimeChart
        dates={DATES}
        series={["PPL", "ATPL", "A320", "B737"].map((label, line) => ({
          label,
          values: DATES.map((_, index) => 20 - line * 5 + ((index * 3) % 4)),
        }))}
      />
    </StoryBlock>
    <StoryBlock title="Empty">
      <AnalyticsTimeChart dates={DATES} series={[]} />
    </StoryBlock>
  </>
);

BaseAnalyticsTimeChartStory.title = "Analytics time chart";
BaseAnalyticsTimeChartStory.about = "Up to four counts per day, as lines.";
BaseAnalyticsTimeChartStory.group = "Base";
BaseAnalyticsTimeChartStory.snippet = `<AnalyticsTimeChart
  dates={["2026-11-01", "2026-11-02"]}
  series={[{ label: "Created", values: [4, 6] }]}
/>`;
