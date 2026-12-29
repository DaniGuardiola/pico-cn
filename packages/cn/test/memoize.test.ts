import { expect, test } from "bun:test";

import { memoize } from "../src/memoize.ts";

/** Asks for the same keys in order, several times. Returns how many had to be computed. */
const countComputed = (keys: number): number => {
  let computed = 0;
  const get = memoize((key) => {
    computed++;
    return key;
  });
  for (let round = 0; round < 5; round++) {
    for (let i = 0; i < keys; i++) expect(get(`key-${i}`)).toBe(`key-${i}`);
  }
  return computed;
};

test("computes each key once while they fit", () => {
  expect(countComputed(1000)).toBe(1000);
});

test("still remembers most keys when one doesn't fit", () => {
  expect(countComputed(1001)).toBeLessThan(1100);
});
