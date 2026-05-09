/** Single active universe for MVP */
export const ACTIVE_BOOK_SLUG = "the-signal-below";

/** ~500 words min, ~4000 max per spec */
export const MIN_CHAPTER_WORDS = 500;
export const MAX_CHAPTER_WORDS = 4000;

export type RoundStatus =
  | "submission_open"
  | "voting_open"
  | "complete";

export type SubmissionStatus = "submitted" | "winner" | "archived";
