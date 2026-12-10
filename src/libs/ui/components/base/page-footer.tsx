import { Link } from "@tanstack/react-router";
import { cn } from "../../utils/cn";
import type { LinkProps } from "@tanstack/react-router";
import type { FC } from "react";

export const PageFooter: FC<{
  links: {
    to: LinkProps["to"];
    label: string;
  }[];
}> = ({ links }) => (
  <footer
    className={cn(
      "flex flex-none justify-center gap-5 px-4 py-4 text-xs",
      "[&_a]:text-accent [&_a]:no-underline [&_a:hover]:underline",
    )}
  >
    {links.map((link) => (
      <Link key={link.label} to={link.to}>
        {link.label}
      </Link>
    ))}
    <a
      href="https://github.com/chair-flight/chair-flight"
      target="_blank"
      rel="noreferrer"
    >
      GitHub
    </a>
  </footer>
);
