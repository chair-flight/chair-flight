export const getQuestionAnnexHref = (
  questionBank: string,
  annex: { id: string; format: string },
) => `/content/annexes/${questionBank}/${annex.id}.${annex.format}`;
