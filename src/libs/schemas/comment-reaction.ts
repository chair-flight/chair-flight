export const commentReactionKeys = [
  "thumbs-up",
  "thumbs-down",
  "this-tbh",
  "plus-one",
  "heart",
  "muscle",
  "joy",
  "thinking",
  "plane",
  "poop",
  "ok-hand",
  "skull",
  "kekw",
] as const;

export type CommentReaction = (typeof commentReactionKeys)[number];
