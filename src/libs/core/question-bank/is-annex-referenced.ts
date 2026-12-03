export const isAnnexReferenced = (annexId: string, text: string) =>
  new RegExp(`annex:${annexId.replaceAll(/\W/g, "\\$&")}(?![\\w-])`).test(text);
