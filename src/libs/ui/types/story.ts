import type { FC } from "react";

export type Story = FC & {
  title: string;
  about: string;
  group:
    | "Foundations"
    | "Base"
    | "Elements"
    | "Containers"
    | "Tests"
    | "SVG"
    | "Backgrounds";
};
