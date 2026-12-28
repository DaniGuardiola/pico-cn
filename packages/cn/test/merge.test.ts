import { expect, test } from "bun:test";

import { cn } from "../src/index.ts";

/** Each case is the input and the expected result. */
const testCases = (name: string, cases: [string, string][]) => {
  test.each(cases)(`${name}: %s`, (input, expected) => {
    expect(cn(input)).toBe(expected);
  });
};

testCases("a border on one side keeps the border color", [
  ["border-b border-border", "border-b border-border"],
  ["border-border border-t", "border-border border-t"],
  ["border-x border-x-red-500", "border-x border-x-red-500"],
  ["divide-y divide-border", "divide-y divide-border"],
  ["border-b border-b-2", "border-b-2"],
  ["border-b border", "border"],
]);
