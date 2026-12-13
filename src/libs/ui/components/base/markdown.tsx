import { createElement, useLayoutEffect, useRef } from "react";
import { cn } from "../../utils/cn";
import { parseMarkdown } from "../../utils/parse-markdown";
import { Highlight } from "../base/highlight";
import type { FC, ReactNode } from "react";
import type { Annex } from "../../types/annex";
import type { MarkdownNode } from "../../utils/parse-markdown";

const renderNode = (
  node: MarkdownNode,
  highlight: string | string[] | undefined,
  key: number,
  renderAnnexes: boolean,
  annexes: Annex[],
  onAnnexClick?: (annex: Annex, editable: boolean) => void,
): ReactNode => {
  if (typeof node === "string") {
    // Runs of underscores are answer gaps. Glyphs leave seams between them in
    // some fonts, so a border draws one continuous line over the hidden text.
    return node.split(/(_{3,})/).map((part, index) =>
      part.startsWith("___") ? (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: parts of a static string
          key={`${key}-${index}`}
          className="border-current border-b [-webkit-text-fill-color:transparent]"
        >
          {part}
        </span>
      ) : (
        // biome-ignore lint/suspicious/noArrayIndexKey: parts of a static string
        <Highlight key={`${key}-${index}`} highlight={highlight}>
          {part}
        </Highlight>
      ),
    );
  }

  if (node.tag === "math-block") {
    return (
      <div
        key={key}
        data-math-block
        className="my-3 *:mx-auto *:w-max"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: math is rendered to trusted HTML at parse time
        dangerouslySetInnerHTML={{ __html: node.html ?? "" }}
      />
    );
  }

  if (node.tag === "raw") {
    return (
      // biome-ignore lint/security/noDangerouslySetInnerHtml: raw markdown HTML is rendered as written
      <span key={key} dangerouslySetInnerHTML={{ __html: node.html ?? "" }} />
    );
  }

  if (node.tag === "img" && !renderAnnexes) {
    return <span key={key}>[annex]</span>;
  }

  if (node.tag === "img") {
    // `annex:<id>`, optionally followed by modifiers: `annex:<id>:lg:editable`.
    // Only `expandable` and `editable` annexes can be opened. The alt text, when
    // there is one, is the caption.
    const [, annexId, ...modifiers] = (node.props?.src ?? "").split(":");
    const annex = annexes.find((annex) => annex.id === annexId);
    if (!annex) return <span key={key}>[annex]</span>;

    const large = modifiers.includes("lg");
    const medium = !large && modifiers.includes("md");
    const small = !large && !medium;
    const centered = modifiers.includes("centered");
    const caption = node.props?.alt;
    const wrapperClassName = cn(
      small ? "w-20" : "block w-full",
      small && !centered && "mr-2 inline-block align-top",
      small && centered && "block",
      medium && "max-w-xs",
      large && "max-w-2xl",
      centered && "mx-auto",
    );
    const image = (
      <img
        src={annex.href}
        alt={caption || "Annex"}
        width={annex.width}
        height={annex.height}
        className={cn(
          "border border-rule bg-white",
          small
            ? "size-20 rounded-md object-cover object-top"
            : "h-auto w-full",
        )}
      />
    );

    const content = (
      <>
        {image}
        {caption && (
          <span
            aria-hidden
            className="mt-1 block text-center text-muted text-xs leading-4"
          >
            {caption}
          </span>
        )}
      </>
    );

    const editable = modifiers.includes("editable");
    const expandable = editable || modifiers.includes("expandable");

    if (!onAnnexClick || !expandable) {
      return (
        <span key={key} className={wrapperClassName}>
          {content}
        </span>
      );
    }
    return (
      <button
        key={key}
        type="button"
        aria-label="Open annex"
        className={cn("cursor-zoom-in", wrapperClassName)}
        onClick={() => onAnnexClick(annex, editable)}
      >
        {content}
      </button>
    );
  }

  const children = node.children?.map((child, index) =>
    renderNode(
      child,
      node.tag === "code" ? undefined : highlight,
      index,
      renderAnnexes,
      annexes,
      onAnnexClick,
    ),
  );
  return createElement(node.tag, { key, ...node.props }, children);
};

export const Markdown: FC<{
  children: string;
  className?: string;
  highlight?: string | string[];
  question?: boolean;
  large?: boolean;
  renderAnnexes?: boolean;
  annexes?: Annex[];
  onAnnexClick?: (annex: Annex, editable: boolean) => void;
}> = ({
  children,
  className,
  highlight,
  question,
  large,
  renderAnnexes = false,
  annexes = [],
  onAnnexClick,
}) => {
  const nodes = parseMarkdown(children);
  const markdownRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const blocks =
      markdownRef.current?.querySelectorAll<HTMLDivElement>(
        "[data-math-block]",
      );
    if (!blocks?.length) return;

    const fitMath = () => {
      for (const block of blocks) {
        const math = block.querySelector<HTMLElement | MathMLElement>(
          ":scope > *",
        );
        if (!math || !block.clientWidth) continue;
        const zoom = Number(math.style.zoom) || 1;
        const naturalWidth = math.getBoundingClientRect().width / zoom;
        const fittedZoom = Math.min(1, block.clientWidth / naturalWidth);
        if (Math.abs(fittedZoom - zoom) > 0.001) {
          math.style.zoom = String(fittedZoom);
        }
      }
    };

    fitMath();
    const observer = new ResizeObserver(fitMath);
    for (const block of blocks) observer.observe(block);
    return () => observer.disconnect();
  });

  return (
    <div
      ref={markdownRef}
      className={cn(
        "text-ink/80 wrap-break-word",
        large
          ? "text-base leading-5.5 md:leading-6.5"
          : "[:where(&)]:text-[13px] [:where(&)]:leading-5.5",
        "*:first:mt-0 *:last:mb-0",
        "[&_:is(h1,h2,h3,h4)]:mt-5 [&_:is(h1,h2,h3,h4)]:mb-2",
        "[&_:is(h1,h2,h3,h4)]:font-bold [&_:is(h1,h2,h3,h4)]:text-ink",
        "[&_h1]:text-lg [&_h2]:text-base [&_h3]:text-sm",
        "[&_:is(p,ul,ol,table,blockquote)]:my-3",
        "[&_.math-lines]:grid",
        "[&_.math-lines]:justify-center",
        "[&_.math-lines]:gap-x-[0.5em] [&_.math-lines]:gap-y-[1.5em]",
        "[&_.math-lines]:items-baseline",
        "[&_.math-cell]:justify-self-start",
        "**:data-[columns='1']:grid-cols-[max-content]",
        "**:data-[columns='2']:grid-cols-[max-content_max-content]",
        "**:data-[columns='2']:**:[.math-cell:nth-child(odd)]:justify-self-end",
        "[&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6",
        "[&_a]:text-accent [&_a]:underline",
        "[&_blockquote]:border-l-4 [&_blockquote]:border-rule-strong",
        "[&_blockquote]:pl-4 [&_blockquote]:text-muted",
        "[&_blockquote_:is(ul,ol)]:my-0 [&_blockquote_li]:my-1",
        "[&_:is(strong,b)]:font-extrabold [&_:is(strong,b)]:text-ink",
        "[&_blockquote_:is(strong,b)]:font-bold",
        "[&_blockquote_:is(strong,b)]:text-[color-mix(in_srgb,var(--ink)_70%,var(--muted))]",
        "[&_table]:block [&_table]:w-full [&_table]:overflow-x-auto",
        "[&_table]:border-collapse",
        "[&_:is(th,td)]:border [&_:is(th,td)]:border-rule",
        "[&_:is(th,td)]:px-2 [&_:is(th,td)]:py-1 [&_:is(th,td)]:text-left",
        "[&_code]:rounded [&_code]:bg-accent-soft [&_code]:px-1",
        large ? "[&_code]:text-sm" : "[&_code]:text-[13px]",
        question && "[&_thead]:bg-accent-soft",
        question && "[&_tbody_:is(th,td)]:bg-paper",
        className,
      )}
    >
      {nodes.map((node, index) =>
        renderNode(
          node,
          highlight,
          index,
          renderAnnexes,
          annexes,
          onAnnexClick,
        ),
      )}
    </div>
  );
};
