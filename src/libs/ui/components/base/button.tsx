import { cn } from "../../utils/cn";
import type { ComponentProps, FC } from "react";

export const BUTTON_DEFAULT_VARIANT_CLASS = cn(
  "border-rule-strong bg-paper text-ink",
  "not-disabled:hover:border-accent not-disabled:hover:text-accent",
);

export const Button: FC<
  ComponentProps<"button"> & {
    href?: string;
    variant?: "default" | "primary" | "danger" | "success" | "warning";
    size?: "small" | "medium" | "large";
  }
> = ({
  variant = "default",
  size = "small",
  type = "button",
  className,
  href,
  ...props
}) => {
  const classes = cn(
    "inline-flex flex-none cursor-pointer items-center justify-center",
    "gap-2 border font-semibold whitespace-nowrap no-underline",
    "disabled:cursor-default",
    size === "small" && "h-8 rounded-md px-3 text-[13px]",
    size === "medium" && "h-10 rounded-md px-4 text-sm",
    size === "large" && "h-12 rounded-lg px-6 text-base",
    variant === "default" && BUTTON_DEFAULT_VARIANT_CLASS,
    variant === "primary" && "border-brand bg-brand text-white",
    variant === "danger" && "border-danger bg-danger text-white",
    variant === "success" && "border-success bg-success text-white",
    variant === "warning" && "border-warning bg-paper text-warning",
    className,
  );

  if (href) {
    return (
      <a href={href} className={classes} {...(props as ComponentProps<"a">)} />
    );
  }

  return <button type={type} className={classes} {...props} />;
};
