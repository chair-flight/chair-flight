import { Children, isValidElement, useEffect, useState } from "react";
import { cn } from "../../utils/cn";
import { CloseIcon } from "../icons/close-icon";
import { ButtonIcon } from "./button-icon";
import type { ReactElement, ReactNode } from "react";

const PANEL_MS = 250;
const SWITCH_MS = PANEL_MS / 2;

const Main = ({ children }: { children: ReactNode }) => <>{children}</>;

const Aside = <T extends string>(_props: {
  tab: T;
  title: string;
  compact?: boolean;
  children: ReactNode;
}) => null;

type AsideElement = ReactElement<{
  tab: string;
  title: string;
  compact?: boolean;
  children: ReactNode;
}>;

const QuestionViewerBodyRoot = <T extends string>({
  currentTab,
  onTabChange,
  shakes = 0,
  children,
}: {
  currentTab: T | undefined;
  onTabChange: (tab: T | undefined) => void;
  shakes?: number;
  children: ReactNode;
}) => {
  const [renderedTab, setRenderedTab] = useState<T | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const [contentIn, setContentIn] = useState(false);

  useEffect(() => {
    if (currentTab === undefined) {
      setOpen(false);
      setContentIn(false);
      const timer = window.setTimeout(
        () => setRenderedTab(undefined),
        PANEL_MS,
      );
      return () => window.clearTimeout(timer);
    }
    if (renderedTab === undefined) {
      setRenderedTab(currentTab);
      return;
    }
    if (renderedTab === currentTab) {
      let second = 0;
      const first = requestAnimationFrame(() => {
        second = requestAnimationFrame(() => {
          setOpen(true);
          setContentIn(true);
        });
      });
      return () => {
        cancelAnimationFrame(first);
        cancelAnimationFrame(second);
      };
    }
    setContentIn(false);
    const timer = window.setTimeout(
      () => setRenderedTab(currentTab),
      SWITCH_MS,
    );
    return () => window.clearTimeout(timer);
  }, [currentTab, renderedTab]);

  const elements = Children.toArray(children).filter(isValidElement);
  const main = elements.find((element) => element.type === Main);
  const aside = elements.find(
    (element): element is AsideElement =>
      element.type === Aside &&
      (element as AsideElement).props.tab === renderedTab,
  );

  return (
    <div
      className={cn(
        "[--aside-width:clamp(24rem,40vw,32rem)]",
        "h-full lg:mx-auto lg:grid lg:max-w-7xl lg:transition-[grid-template-columns]",
        "lg:duration-250 lg:ease-out motion-reduce:transition-none",
        "lg:grid-rows-[minmax(0,1fr)]",
        open
          ? "lg:grid-cols-[1fr_minmax(0,48rem)_var(--aside-width)_1fr]"
          : "lg:grid-cols-[1fr_minmax(0,48rem)_0px_1fr]",
      )}
    >
      <div
        className={cn(
          "min-w-0 p-2 min-[1280px]:p-4 max-lg:h-full lg:col-start-2",
          "min-h-0 overflow-y-auto overscroll-contain",
        )}
      >
        <div
          key={shakes}
          className={cn(shakes > 0 && "motion-safe:animate-shake")}
        >
          {main}
        </div>
      </div>
      {aside && (
        <>
          <button
            type="button"
            aria-label="Close panel"
            tabIndex={-1}
            onClick={() => onTabChange(undefined)}
            className={cn(
              "fixed inset-0 z-40 cursor-pointer border-0 bg-black/50 p-0",
              "transition-opacity duration-250 lg:hidden",
              open ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          />
          <aside
            inert={!open}
            aria-label={aside.props.title}
            className={cn(
              "z-50 bg-paper",
              "max-lg:fixed max-lg:inset-y-0 max-lg:right-0 max-lg:left-10",
              "max-lg:shadow-xl max-lg:transition-transform",
              "max-lg:duration-250 max-lg:ease-out",
              open ? "max-lg:translate-x-0" : "max-lg:translate-x-full",
              "lg:relative lg:z-auto lg:col-start-3 lg:min-h-0",
              "lg:overflow-hidden lg:bg-transparent",
            )}
          >
            <span
              aria-hidden="true"
              className="absolute inset-y-4 left-0 hidden w-px bg-rule lg:block"
            />
            <div
              className={cn(
                "h-full overflow-y-auto overscroll-contain p-2",
                "min-[1280px]:p-4 lg:w-(--aside-width)",
              )}
            >
              <div
                className={cn(
                  "flex flex-col gap-4 text-left transition-[opacity,transform]",
                  aside.props.compact && "lg:max-w-98.75",
                  "duration-125 ease-out motion-reduce:transition-none",
                  contentIn
                    ? "translate-x-0 opacity-100"
                    : "translate-x-6 opacity-0",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <h2
                    className={cn(
                      "m-0 text-xs font-semibold tracking-wider text-muted",
                      "uppercase",
                    )}
                  >
                    {aside.props.title}
                  </h2>
                  <ButtonIcon
                    label="Close panel"
                    className="lg:hidden"
                    onClick={() => onTabChange(undefined)}
                  >
                    <CloseIcon />
                  </ButtonIcon>
                </div>
                {aside.props.children}
              </div>
            </div>
          </aside>
        </>
      )}
    </div>
  );
};

export const QuestionViewerBody = Object.assign(QuestionViewerBodyRoot, {
  Main,
  Aside,
});
