import { Markdown } from "../../../libs/ui/components/base/markdown";
import { StoryBlock } from "../-components/story-block";
import type { Annex } from "../../../libs/ui/types/annex";
import type { Story } from "../../../libs/ui/types/story";

const ANNEXES: Annex[] = [
  {
    id: "AUQBH",
    href: "/content/annexes/atpl-a/AUQBH.svg",
    width: 1285,
    height: 1540,
  },
];

const TEXT = `Plain text with **bold**, *italic*, _underscore italic_, **bold with *italic* inside**, \`inline code\` and a [link](https://example.com). Stall speed is V_S1g_, water is H_2_O (also H<sub>2</sub>O) and area is m<sup>2</sup>.

A second paragraph, to check the spacing between paragraphs.  
This line follows a hard line break.`;

const HEADINGS = `# Heading one

Text under heading one.

## Heading two

Text under heading two.

### Heading three

Text under heading three.

#### Heading four

Text under heading four.`;

const LISTS = `- First item
- Second item with **bold**
  - Nested item
  - Another nested item
- Third item

1. Step one
2. Step two with *italic*
3. Step three`;

const QUOTES = `> Check the quantity before the first flight of the day.

<hr />

> **Quoted bold** next to normal quoted text, then a list:
>
> - First quoted item
> - Second quoted item with **bold**
>
> 1. First quoted step
> 2. Second quoted step

Text after the quote, with **bold outside** for comparison.`;

const TABLES = `| System | Pressure | Note       |
| ------ | -------- | ---------- |
| A      | 3000 psi | **Normal** |
| B      | 3000 psi | *Standby*  |`;

const MATHS = `Inline maths $$\\text{TAS} = M \\times a$$ in a sentence.

$$
\\text{TAS} = M \\times 38.967854 \\times \\sqrt{\\text{OAT} + 273.15}
$$

$$
\\text{Speed} & = \\frac{\\text{distance}}{\\text{time}} \\\\
& = \\frac{120}{0.5} \\\\
& = 240 \\text{ kt}
$$`;

const SEARCH =
  "Pressure is **pressure** again, inside `pressure` it stays plain.";

const GAPS =
  "The inbound leg is on the track ______ and the outbound leg ends at the ______ end.";

const IMAGES = `
![Small annex](annex:AUQBH) ![Small annex](annex:AUQBH)

![Medium annex](annex:AUQBH:md)

![Large annex](annex:AUQBH:lg)

![Expandable annex](annex:AUQBH:expandable) ![Editable annex](annex:AUQBH:editable)

![Expandable medium annex](annex:AUQBH:md:expandable)

![Missing annex](annex:missing)
`;

const CAPTIONS = `![Figure 5-2 of ICAO Annex 14, Volume I](annex:AUQBH:md)

![](annex:AUQBH:md)

![Figure 5-2 of ICAO Annex 14, Volume I](annex:AUQBH:md:centered)

![A small annex with a caption](annex:AUQBH) ![](annex:AUQBH)

![Centred small annex](annex:AUQBH:centered)

![An expandable, centred annex](annex:AUQBH:md:expandable:centered)
`;

export const BaseMarkdownStory: Story = () => (
  <div className="flex max-w-2xl flex-col gap-8">
    <StoryBlock title="Text">
      <Markdown>{TEXT}</Markdown>
    </StoryBlock>
    <StoryBlock title="Headings">
      <Markdown>{HEADINGS}</Markdown>
    </StoryBlock>
    <StoryBlock title="Lists">
      <Markdown>{LISTS}</Markdown>
    </StoryBlock>
    <StoryBlock title="Quotes">
      <Markdown>{QUOTES}</Markdown>
    </StoryBlock>
    <StoryBlock title="Table">
      <Markdown>{TABLES}</Markdown>
    </StoryBlock>
    <StoryBlock title="Question table">
      <Markdown question>{TABLES}</Markdown>
    </StoryBlock>
    <StoryBlock title="Maths">
      <Markdown>{MATHS}</Markdown>
    </StoryBlock>
    <StoryBlock title="Search highlight">
      <Markdown highlight="pressure">{SEARCH}</Markdown>
    </StoryBlock>
    <StoryBlock title="Large text">
      <Markdown large>{TEXT}</Markdown>
    </StoryBlock>
    <StoryBlock title="Answer gaps">
      <Markdown large>{GAPS}</Markdown>
    </StoryBlock>
    <StoryBlock title="Images">
      <Markdown renderAnnexes annexes={ANNEXES}>
        {IMAGES}
      </Markdown>
    </StoryBlock>
    <StoryBlock title="Captions and centring">
      <Markdown renderAnnexes annexes={ANNEXES}>
        {CAPTIONS}
      </Markdown>
    </StoryBlock>
    <StoryBlock title="Clickable images">
      <Markdown renderAnnexes annexes={ANNEXES} onAnnexClick={() => {}}>
        {IMAGES}
      </Markdown>
    </StoryBlock>
  </div>
);

BaseMarkdownStory.title = "Markdown";
BaseMarkdownStory.about = "Rendered markdown for trusted content.";
BaseMarkdownStory.group = "Base";
BaseMarkdownStory.snippet = `<Markdown
  className="max-w-xl"
  highlight="lift"
  question={false}
  large={false}
  renderAnnexes={true}
  annexes={[]}
  onAnnexClick={(annex, editable) => {}}
>
  **Lift** acts at right angles to the airflow.
</Markdown>`;
