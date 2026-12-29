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
  "decoration-(position:...) is a color": {
    pattern: /decoration-\(position:/,
    example: [
      "decoration-2 decoration-(position:--x)",
      "decoration-2 decoration-(position:--x)",
      "decoration-(position:--x)",
    ],
  },
  "ring-offset-(length:...) is a width": {
    pattern: /ring-offset-\(length:/,
    example: [
      "ring-offset-2 ring-offset-(length:--x)",
      "ring-offset-(length:--x)",
      "ring-offset-2 ring-offset-(length:--x)",
    ],
  },
  "any number with a unit is a length": {
    pattern: /\[[\d.]+(deg|turn)]/,
    example: [
      "from-red-500 from-[45deg]",
      "from-red-500 from-[45deg]",
      "from-[45deg]",
    ],
  },
  "a length only counts at the start of a value": {
    pattern: /\[(var|env|fit-content)\([^\]]*\d(px|r?em|%)/,
    example: [
      "text-red-500 text-[var(--x,2px)]",
      "text-[var(--x,2px)]",
      "text-red-500 text-[var(--x,2px)]",
    ],
  },
  "bg-blend, font-stretch and font-features accept any value": {
    pattern:
      /(bg-blend|font-stretch|font-features)-(\S+-)?(brand|500|hard|soft|plus|darker|lighter|ultra|extra|semi)(\s|$)/,
    example: [
      "bg-blend-brand bg-blend-multiply",
      "bg-blend-multiply",
      "bg-blend-brand bg-blend-multiply",
    ],
  },
  "a math function is always a length": {
    pattern: /\[round\(var\(--[\w-]+\),1\)]/,
    example: [
      "border-2 border-[round(var(--x),1)]",
      "border-[round(var(--x),1)]",
      "border-2 border-[round(var(--x),1)]",
    ],
  },
  "functions other than var and the math ones are colors in mask stops": {
    pattern:
      /mask-\S+-(from|to)-\[(?!var|calc|min|max|clamp|round|mod|rem|abs|hypot|--spacing)[\w-]+\(/,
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
