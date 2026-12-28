/** How far pico-cn may be from clsx + tailwind-merge. Lower these when it gets closer. */
export const limits = {
  /** Different results in the 144,265 calls of `corpora`. */
  realCalls: 24,
  /** Different results in 300,000 random strings, where many classes aren't valid. */
  randomClasses: 864,
  /** Size of `cn`, minified and compressed with gzip, in bytes. */
  gzipped: 3770,
};
