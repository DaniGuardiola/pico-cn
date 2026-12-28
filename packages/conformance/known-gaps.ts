export interface KnownGap {
  /** Matches the class strings that have the gap. */
  pattern: RegExp;
  /** `[classes, result of pico-cn, result of clsx + tailwind-merge]` */
  example: [string, string, string];
}

/**
 * Where pico-cn gives a different result on purpose, to stay small. Any other difference fails the
 * tests. They are explained in docs/differences.md.
 */
export const knownGaps: Record<string, KnownGap> = {
  "any value counts": {
    pattern: /\b(break-word|ease-spring|leading-tighter|transform-x-0)\b/,
    example: [
      "leading-tighter leading-4",
      "leading-4",
      "leading-tighter leading-4",
    ],
  },
  "line-clamp overrides overflow-x and overflow-y": {
    pattern: /overflow-[xy]-.*line-clamp-/s,
    example: [
      "overflow-x-auto line-clamp-2",
      "line-clamp-2",
      "overflow-x-auto line-clamp-2",
    ],
  },
  "a container without a name overrides one with a name": {
    pattern: /@container\S*\/.*@container/s,
    example: [
      "@container/main @container",
      "@container",
      "@container/main @container",
    ],
  },
  "decoration-none is a style, and decoration-(position:...) a color": {
    pattern: /decoration-(none|\(position:)/,
    example: [
      "decoration-red-500 decoration-none",
      "decoration-red-500 decoration-none",
      "decoration-none",
    ],
  },
  "functions other than var and calc are colors in mask stops": {
    pattern: /mask-\S+-(from|to)-\[(?!var|calc|min|max|clamp)[\w-]+\(/,
    example: [
      "mask-t-from-10% mask-t-from-[sin(1)]",
      "mask-t-from-10% mask-t-from-[sin(1)]",
      "mask-t-from-[sin(1)]",
    ],
  },
  "unfinished classes": {
    pattern: /[\w-]-(\s|$)|\[\[/,
    example: ["text-red-500 text-", "text-red-500 text-", "text-"],
  },
};

export const isKnownGap = (classes: string): boolean =>
  Object.values(knownGaps).some(({ pattern }) => pattern.test(classes));
