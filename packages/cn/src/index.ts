import { clsx, twJoin } from "./join.ts";
import { mergeString } from "./merge.ts";
import type { ClassNameValue, ClassValue } from "./types.ts";

/** Joins class names like `clsx`, then removes the Tailwind classes that a later one overrides. */
export const cn = (...inputs: ClassValue[]): string =>
  mergeString(clsx(...inputs));

/** Like tailwind-merge's `twMerge`: takes strings and nested arrays, but not objects. */
export const twMerge = (...inputs: ClassNameValue[]): string =>
  mergeString(twJoin(...inputs));

export { clsx, twJoin };

export type {
  ClassArray,
  ClassDictionary,
  ClassNameArray,
  ClassNameValue,
  ClassValue,
} from "./types.ts";
