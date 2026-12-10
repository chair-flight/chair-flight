export const rejectionReasonKeys = [
  "spam",
  "unconstructive",
  "offensive",
  "off-topic",
  "incorrect",
] as const;

export type RejectionReason = (typeof rejectionReasonKeys)[number];

export const rejectionReasonLabels: Record<RejectionReason, string> = {
  spam: "Spam",
  unconstructive: "Unconstructive",
  offensive: "Offensive",
  "off-topic": "Off topic",
  incorrect: "Incorrect information",
};
