import { expect, test } from "bun:test";
import { clsx } from "clsx";

import { cn, twMerge } from "../../cn/src/index.ts";
import { readCalls, repositories } from "../corpora/index.ts";
import { isKnownGap, knownGaps } from "../known-gaps.ts";
import { limits } from "../limits.ts";
import { createPick, createRandom } from "../random.ts";
import { reference } from "../reference.ts";
import {
  cases,
  commonClasses,
  mixedClasses,
  overlapping,
  variants,
} from "./classes.ts";
import { createClasses } from "./grammar.ts";

const permute = (list: string[]): string[][] =>
  list.length < 2
    ? [list]
    : list.flatMap((item, i) =>
        permute(list.toSpliced(i, 1)).map((rest) => [item, ...rest]),
      );

const createCombinations = (): string[] => {
  const random = createRandom(0xdecafbad);
  const pick = createPick(random);
  return [
    ...Object.values(cases).flat(),
    ...commonClasses.flatMap((a) => commonClasses.map((b) => `${a} ${b}`)),
    ...variants.flatMap((variant) =>
      commonClasses
        .filter((_, i) => i % 7 === 0)
        .flatMap((a) =>
          commonClasses
            .filter((_, i) => i % 11 === 0)
            .map((b) => `${variant}${a} ${variant}${b}`),
        ),
    ),
    ...overlapping.flatMap(permute).map((classes) => classes.join(" ")),
    ...Array.from({ length: 30_000 }, () =>
      Array.from({ length: 1 + Math.floor(random() * 10) }, () =>
        pick(mixedClasses),
      ).join(" "),
    ),
  ];
};

/** tailwind-merge only removes the repeated class if it knows it. */
const isTailwindClass = (name: string): boolean =>
  reference(`${name} ${name}`) === name;

const findDifferences = (inputs: string[]): string[] =>
  inputs.filter((input) => twMerge(input) !== reference(input));

/**
 * The pairs of classes that explain the differences, so that a known gap can't hide another pair in
 * the same string. If no pair of a string gives a different result, it's the whole string.
 */
const isolateDifferences = (inputs: string[]): string[] => {
  const cases = findDifferences(inputs).flatMap((input) => {
    const classes = input.trim().split(/\s+/);
    const pairs = findDifferences(
      classes.flatMap((a, i) => classes.slice(i + 1).map((b) => `${a} ${b}`)),
    );
    return pairs.length ? pairs : input;
  });
  return [...new Set(cases)];
};

const findUnknownDifferences = (inputs: string[]): string[] =>
  isolateDifferences(inputs).filter((input) => !isKnownGap(input));

test("a known gap doesn't hide another difference in the same string", () => {
  expect(
    isolateDifferences(["leading-tighter leading-4 text-red-500 text-"]),
  ).toEqual(["leading-tighter leading-4", "text-red-500 text-"]);
});

test("real calls", () => {
  const calls = repositories.flatMap(readCalls);
  expect(calls.length).toBe(144_265);
  const differences = calls.filter(
    (call) => cn(...call) !== reference(...call),
  );
  expect(
    findUnknownDifferences(differences.map((call) => clsx(...call))),
  ).toEqual([]);
  expect(differences.length).toBeLessThanOrEqual(limits.realCalls);
}, 30_000);

test("common classes", () => {
  expect(findUnknownDifferences(createCombinations())).toEqual([]);
}, 30_000);

test("random classes", () => {
  const random = createRandom(0x5eed1234);
  const pick = createPick(random);
  const inputs = Array.from({ length: 300_000 }, () =>
    createClasses(random, pick),
  );
  expect(findDifferences(inputs).length).toBeLessThanOrEqual(
    limits.randomClasses,
  );

  // Many of these classes don't exist, and pico-cn accepts some of them.
  expect(
    findUnknownDifferences(inputs).filter((input) =>
      input.split(/\s+/).every(isTailwindClass),
    ),
  ).toEqual([]);
}, 60_000);

test.each(Object.entries(knownGaps))(
  "known gap: %s",
  (_, { pattern, example }) => {
    const [input, actual, expected] = example;
    expect(input).toMatch(pattern);
    expect(cn(input)).toBe(actual);
    expect(reference(input)).toBe(expected);
  },
);

test("merging twice changes nothing", () => {
  for (const input of createCombinations()) {
    const merged = twMerge(input);
    if (twMerge(merged) !== merged) expect(twMerge(merged), input).toBe(merged);
  }
}, 30_000);

test("many different arbitrary properties", () => {
  const input = Array.from(
    { length: 9000 },
    (_, i) => `hover:[p${i}:x] focus:[p${i}:x]`,
  ).join(" ");
  expect(twMerge(input)).toBe(input);
});

test("variants in any order", () => {
  for (const order of permute([
    "hover",
    "focus",
    "dark",
    "md",
    "first",
    "last",
  ])) {
    expect(
      twMerge(`${order.join(":")}:p-1 last:first:md:dark:focus:hover:p-2`),
    ).toBe("last:first:md:dark:focus:hover:p-2");
  }
});
