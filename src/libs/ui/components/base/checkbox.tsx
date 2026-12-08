import { useEffect, useRef } from "react";
import { cn } from "../../utils/cn";
import type { ComponentProps, FC } from "react";

export const Checkbox: FC<
  Omit<ComponentProps<"input">, "type"> & {
    indeterminate?: boolean;
    labelClassName?: string;
  }
> = ({
  indeterminate = false,
  className,
  labelClassName,
  children,
  ...props
}) => {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);

  const inputProps = {
    type: "checkbox" as const,
    className: cn("size-4 flex-none cursor-pointer accent-accent", className),
    ...props,
  };

  if (children === undefined) return <input ref={ref} {...inputProps} />;

  return (
    <label className={labelClassName}>
      <input ref={ref} {...inputProps} />
      {children}
    </label>
  );
};
