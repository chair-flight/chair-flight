import {
  Children,
  isValidElement,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { useMediaQuery } from "../../hooks/use-media-query";
import { cn } from "../../utils/cn";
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
  const onDesktop = useMediaQuery("(min-width: 1024px)");
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const sheetTouch = useRef<{ y: number; atTop: boolean }>(undefined);
  const [renderedTab, setRenderedTab] = useState<T | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const [contentIn, setContentIn] = useState(false);

  useEffect(() => {
    if (onDesktop || !open) {
      return;
    }
    const closeOnPullDown = () => {
      if (window.scrollY < -24) {
        onTabChange(undefined);
      }
    };
    window.addEventListener("scroll", closeOnPullDown, { passive: true });
    return () => window.removeEventListener("scroll", closeOnPullDown);
  }, [onDesktop, open, onTabChange]);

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

  const hasAside = elements.some((element) => element.type === Aside);

  const panel = aside && (
    <div
      className={cn(
        "flex flex-col gap-4 text-left transition-[opacity,transform]",
        aside.props.compact && "lg:max-w-98.75",
        "duration-125 ease-out motion-reduce:transition-none",
        contentIn ? "translate-x-0 opacity-100" : "translate-x-6 opacity-0",
      )}
    >
      <h2 className="m-0 text-xs font-semibold tracking-wider text-muted uppercase">
        {aside.props.title}
      </h2>
      {aside.props.children}
    </div>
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
      {aside && onDesktop && (
        <aside
          inert={!open}
          aria-label={aside.props.title}
          className="relative col-start-3 min-h-0 overflow-hidden bg-transparent"
        >
          <span
            aria-hidden="true"
            className="absolute inset-y-4 left-0 w-px bg-rule"
          />
          <div
            className={cn(
              "h-full w-(--aside-width) overflow-y-auto overscroll-contain p-2",
              "min-[1280px]:p-4",
            )}
          >
            {panel}
          </div>
        </aside>
      )}
      {hasAside &&
        !onDesktop &&
        hydrated &&
        createPortal(
          <div
            data-sheet
            onTouchStart={(event) => {
              sheetTouch.current = {
                y: event.touches[0]?.clientY ?? 0,
                atTop: window.scrollY <= 2,
              };
            }}
            onTouchMove={(event) => {
              const start = sheetTouch.current;
              const y = event.touches[0]?.clientY ?? 0;
              if (start?.atTop && window.scrollY <= 2 && y - start.y > 60) {
                sheetTouch.current = undefined;
                onTabChange(undefined);
              }
            }}
          >
            <button
              type="button"
              aria-label="Close panel"
              tabIndex={-1}
              onClick={() => onTabChange(undefined)}
              className={cn(
                "fixed inset-0 z-40 cursor-pointer border-0 bg-black/50 p-0",
                "transition-opacity duration-250",
                open ? "opacity-100" : "pointer-events-none opacity-0",
              )}
            />
            {aside && (
              <aside
                inert={!open}
                aria-label={aside.props.title}
                className={cn(
                  "relative z-50 mt-[50lvh] min-h-[50lvh] rounded-t-xl bg-paper p-2",
                  "shadow-[0_-8px_24px_rgb(0_0_0/0.25),0_20lvh_0_0_var(--color-paper)] transition-transform duration-250 ease-out",
                  open ? "translate-y-0" : "translate-y-full",
                )}
              >
                {panel}
              </aside>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
};

export const QuestionViewerBody = Object.assign(QuestionViewerBodyRoot, {
  Main,
  Aside,
});
