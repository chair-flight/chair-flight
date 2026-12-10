export const formatMillisecondsAsClock = (
  milliseconds: number,
  withHours = true,
) => {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return (withHours ? [hours, minutes, seconds] : [minutes, seconds])
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
};

export const formatEpochAsDate = (epochMs: number) =>
  new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(epochMs);

export const formatEpochAsTimeAgo = (epochMs: number, nowMs: number) => {
  const minutes = Math.max(0, Math.floor((nowMs - epochMs) / 60_000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)}h ago`;
  if (minutes < 60 * 24 * 30) return `${Math.floor(minutes / 60 / 24)}d ago`;
  return formatEpochAsDate(epochMs);
};

export const formatIsoDateAsDate = (isoDate: string) =>
  new Intl.DateTimeFormat("en-GB", { dateStyle: "long" }).format(
    new Date(isoDate),
  );

export const formatQuestionPreviewAsMarkdown = (preview?: {
  question: string;
  answer: string;
}) => (preview ? `${preview.question}\n\n✅ ${preview.answer}` : "");

export const formatDaysUntilDeletion = (rejectedAt: number): string => {
  const day = 24 * 60 * 60 * 1000;
  const days = Math.ceil((rejectedAt + 7 * day - Date.now()) / day);
  if (days <= 0) return "tonight";
  return days === 1 ? "in 1 day" : `in ${days} days`;
};
