import { expect, test } from "bun:test";

import { cn, twMerge } from "../../cn/src/index.ts";
import { readCalls, repositories } from "../corpora/index.ts";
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

const countDifferences = (inputs: string[]): number =>
  inputs.filter((input) => twMerge(input) !== reference(input)).length;

test("real calls", () => {
  const calls = repositories.flatMap(readCalls);
  expect(calls.length).toBe(144_265);
  const differences = calls.filter(
    (call) => cn(...call) !== reference(...call),
  );
  expect(differences.length).toBeLessThanOrEqual(limits.realCalls);
}, 30_000);

test("common classes", () => {
  expect(countDifferences(createCombinations())).toBeLessThanOrEqual(
    limits.commonClasses,
  );
}, 30_000);

test("random classes", () => {
  const random = createRandom(0x5eed1234);
  const pick = createPick(random);
  const inputs = Array.from({ length: 300_000 }, () =>
    createClasses(random, pick),
  );
  expect(countDifferences(inputs)).toBeLessThanOrEqual(limits.randomClasses);
}, 60_000);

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
