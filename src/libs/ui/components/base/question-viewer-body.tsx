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
  framed = false,
  children,
}: {
  currentTab: T | undefined;
  onTabChange: (tab: T | undefined) => void;
  shakes?: number;
  framed?: boolean;
  children: ReactNode;
}) => {
  const onDesktop = useMediaQuery("(min-width: 1024px)");
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const sheetTouch = useRef<{ y: number; atTop: boolean }>(undefined);
  const initialTab = framed && onDesktop ? currentTab : undefined;
  const [renderedTab, setRenderedTab] = useState(initialTab);
  const [open, setOpen] = useState(initialTab !== undefined);
  const [contentIn, setContentIn] = useState(initialTab !== undefined);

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
        "flex flex-col text-left transition-[opacity,transform]",
        aside.props.compact && (framed ? "lg:max-h-full" : "lg:max-w-98.75"),
        framed
          ? "gap-3 lg:gap-4 lg:rounded-xl lg:border lg:border-rule lg:bg-paper lg:p-4"
          : "gap-4",
        "duration-125 ease-out motion-reduce:transition-none",
        contentIn ? "translate-x-0 opacity-100" : "translate-x-6 opacity-0",
      )}
    >
      <div
        className={cn(
          framed && "flex items-center justify-between",
          framed && !onDesktop && "sticky top-0 z-10 -my-1 bg-paper py-1",
        )}
      >
        <h2
          className={cn(
            "m-0 font-semibold",
            framed ? "text-sm" : "text-xs tracking-wider text-muted uppercase",
          )}
        >
          {aside.props.title}
        </h2>
        {framed && !onDesktop && (
          <ButtonIcon
            label="Dismiss panel"
            onClick={() => onTabChange(undefined)}
          >
            <CloseIcon />
          </ButtonIcon>
        )}
      </div>
      {aside.props.children}
    </div>
  );

  return (
    <div
      className={cn(
        framed
          ? "lg:max-w-296 [--aside-width:clamp(23rem,38vw,28rem)]"
          : "lg:max-w-7xl [--aside-width:clamp(24rem,40vw,32rem)]",
        "h-full lg:mx-auto lg:grid lg:transition-[grid-template-columns]",
        "lg:duration-250 lg:ease-out motion-reduce:transition-none",
        "lg:grid-rows-[minmax(0,1fr)]",
        open
          ? "lg:grid-cols-[1fr_minmax(0,48rem)_var(--aside-width)_1fr]"
          : "lg:grid-cols-[1fr_minmax(0,48rem)_0px_1fr]",
      )}
    >
      <div
        className={cn(
          "min-w-0 p-2 max-lg:h-full lg:col-start-2",
          framed ? "lg:p-4" : "min-[1280px]:p-4",
          framed && open && "lg:pr-2",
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
          {!framed && (
            <span
              aria-hidden="true"
              className="absolute inset-y-4 left-0 w-px bg-rule"
            />
          )}
          <div
            key={framed ? renderedTab : undefined}
            className={cn(
              "h-full w-(--aside-width) overflow-y-auto overscroll-contain p-2",
              framed ? "lg:p-4 lg:pl-2" : "min-[1280px]:p-4",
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
                  "relative z-50 rounded-t-xl bg-paper",
                  framed
                    ? "mt-[40lvh] min-h-[60lvh] px-3 py-2"
                    : "mt-[50lvh] min-h-[50lvh] p-2",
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
