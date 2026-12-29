import { expect, test } from "bun:test";
import { clsx as clsxReference } from "clsx";
import { clsx as liteReference } from "clsx/lite";
import { twJoin as twJoinReference } from "tailwind-merge";

import { clsx, twJoin } from "../../cn/src/index.ts";
import { clsx as lite } from "../../cn/src/lite.ts";
import { createPick, createRandom } from "../random.ts";

const RUNS = 20_000;

const random = createRandom(0x5eed1234);
const pick = createPick(random);

const strings = ["p-2", "px-4", "text-sm", "hover:p-1", "", "a b", " "];
const falsy = [null, undefined, false, 0, 0n, NaN, ""];

const createValue = (depth = 0): unknown => {
  const kind = random();
  if (kind < 0.35) return pick(strings);
  if (kind < 0.45) return pick(falsy);
  if (kind < 0.55) return pick([1, 2, 42, -1, 3n, true]);
  if (kind < 0.75 && depth < 3)
    return Array.from({ length: Math.floor(random() * 4) }, () =>
      createValue(depth + 1),
    );
  if (kind < 0.9)
    return Object.fromEntries(
      Array.from({ length: Math.floor(random() * 4) }, () => [
        pick(["p-2", "flex", "block", "x", ""]),
        pick([true, false, 1, 0, "y", null]),
      ]),
    );
  return pick([
    { length: 2, 0: pick(["p-4", ""]), 1: pick(["m-2", null]) },
    () => "p-2",
  ]);
};

const createArguments = (create: () => unknown) =>
  Array.from({ length: Math.floor(random() * 6) }, create) as never[];

const expectSame = (
  actual: (...inputs: never[]) => string,
  reference: (...inputs: never[]) => string,
  create: () => unknown,
) => {
  for (let run = 0; run < RUNS; run++) {
    const inputs = createArguments(create);
    const expected = reference(...inputs);
    if (actual(...inputs) !== expected)
      expect(actual(...inputs), Bun.inspect(inputs)).toBe(expected);
  }
};

test("clsx joins like clsx", () => {
  expectSame(clsx, clsxReference, createValue);
});

test("clsx joins arrays by index", () => {
  const classes = ["p-2", "flex"];
  classes[Symbol.iterator] = () => [].values();
  expect(clsx(classes)).toBe(clsxReference(classes));
});

test("twJoin joins like tailwind-merge", () => {
  expectSame(twJoin, twJoinReference, createValue);
});

test("lite joins like clsx/lite", () => {
  expectSame(lite, liteReference, createValue);
});
