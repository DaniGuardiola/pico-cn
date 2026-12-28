import type { ClassValue } from "./types.ts";

/**
 * Joins strings and ignores everything else, like `clsx/lite`. It doesn't merge.
 *
 * It accepts any value because `clsx/lite` does too.
 */
export const clsx = (...inputs: ClassValue[]): string =>
  inputs
    .filter(
      (input): input is string => typeof input === "string" && input !== "",
    )
    .join(" ");

export default clsx;
