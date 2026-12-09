import { useEffect, useRef } from "react";

const CHAIN_TIMEOUT_MS = 2000;

type ShortcutHandler = (event: KeyboardEvent) => unknown;

export const useKeyboardShortcuts = (
  shortcuts: Record<string, ShortcutHandler | undefined | false>,
  { allowInInputs = false }: { allowInInputs?: boolean } = {},
) => {
  const shortcutsRef = useRef(shortcuts);
  const allowInInputsRef = useRef(allowInInputs);
  const pendingStepsRef = useRef<string[]>([]);
  const chainTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    shortcutsRef.current = shortcuts;
    allowInInputsRef.current = allowInInputs;
  });

  useEffect(() => {
    const resetChain = () => {
      clearTimeout(chainTimeoutRef.current);
      pendingStepsRef.current = [];
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (["Meta", "Control", "Shift", "Alt"].includes(event.key)) return;
      if (event.altKey || event.isComposing) return;
      const withModifier = event.metaKey || event.ctrlKey;
      const target = event.target;
      if (
        !withModifier &&
        !allowInInputsRef.current &&
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
      ) {
        resetChain();
        return;
      }

      const shifted = event.shiftKey && event.key.length > 1;
      const step = `${withModifier ? "mod+" : ""}${shifted ? "shift+" : ""}${event.key.toLowerCase()}`;
      const activeShortcuts = Object.entries(shortcutsRef.current).filter(
        ([, handler]) => handler,
      );

      const resolve = (steps: string[]) => {
        const chain = steps.join(" ");
        const match = activeShortcuts.find(([keys]) => keys === chain);
        if (match) return { handler: match[1], steps: [] };
        const isPrefix = activeShortcuts.some(([keys]) =>
          keys.startsWith(`${chain} `),
        );
        return { handler: undefined, steps: isPrefix ? steps : [] };
      };

      const continued = resolve([...pendingStepsRef.current, step]);
      const resolved =
        continued.handler || continued.steps.length > 0
          ? continued
          : resolve([step]);

      resetChain();
      if (!resolved.handler && resolved.steps.length === 0) return;
      if (resolved.handler) {
        if (resolved.handler(event) !== false) event.preventDefault();
        return;
      }
      event.preventDefault();
      pendingStepsRef.current = resolved.steps;
      chainTimeoutRef.current = setTimeout(resetChain, CHAIN_TIMEOUT_MS);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      resetChain();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);
};
