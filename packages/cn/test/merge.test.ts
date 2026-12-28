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

testCases("classes with different jobs stay together", [
  ["ring-1 ring-inset ring-gray-300", "ring-1 ring-inset ring-gray-300"],
  [
    "ring-ring ring-offset-2 ring-offset-white",
    "ring-ring ring-offset-2 ring-offset-white",
  ],
  ["flex-1 flex-wrap", "flex-1 flex-wrap"],
  ["flex-center flex-1", "flex-center flex-1"],
  ["scale-50 scale-x-75", "scale-50 scale-x-75"],
  ["border-[0.5px] border-border", "border-[0.5px] border-border"],
  ["bg-clip-text bg-red-500", "bg-clip-text bg-red-500"],
  ["drop-shadow-lg drop-shadow-red-500", "drop-shadow-lg drop-shadow-red-500"],
  [
    "outline-2 outline-dashed outline-red-500",
    "outline-2 outline-dashed outline-red-500",
  ],
  ["from-red-500 from-10%", "from-red-500 from-10%"],
  ["content-wrapper content-center", "content-wrapper content-center"],
  ["text-body text-sm", "text-body text-sm"],
]);

testCases("the last class of a kind wins", [
  ["h-dvh h-4", "h-4"],
  ["w-xs w-4", "w-4"],
  ["rounded-4xl rounded-md", "rounded-md"],
  ["rounded-ss-lg rounded-lg", "rounded-lg"],
  ["from-red-500 from-blue-500", "from-blue-500"],
  ["scroll-smooth scroll-auto", "scroll-auto"],
  ["backface-hidden backface-visible", "backface-visible"],
  ["tabular-nums proportional-nums", "proportional-nums"],
  ["shadow-2xs shadow-md", "shadow-md"],
  ["items-center place-items-start", "place-items-start"],
  ["overflow-x-auto truncate", "truncate"],
  ["p-4 absolute sr-only", "sr-only"],
  ["text-[clamp(1rem,2vw,3rem)] text-lg", "text-lg"],
  ["inset-0 top-1 inset-y-2", "inset-0 inset-y-2"],
]);

testCases("variants and important marks are kept apart", [
  ["hover:focus:p-1 focus:hover:p-2", "focus:hover:p-2"],
  ["before:hover:p-1 hover:before:p-2", "before:hover:p-1 hover:before:p-2"],
  ["hover:focus:before:p-1 focus:hover:before:p-2", "focus:hover:before:p-2"],
  [
    "first-letters:hover:p-1 hover:first-letters:p-2",
    "hover:first-letters:p-2",
  ],
  ["p-1! p-2", "p-1! p-2"],
  ["!p-1 p-2!", "p-2!"],
  [
    "group-hover/a:p-1 group-hover/b:p-2",
    "group-hover/a:p-1 group-hover/b:p-2",
  ],
  ["-mt-2 mt-1", "mt-1"],
  ["leading-6 text-lg/7", "text-lg/7"],
]);

testCases("masks and contain", [
  ["mask-none mask-[url(a.png)]", "mask-[url(a.png)]"],
  [
    "mask-cover mask-no-repeat mask-center",
    "mask-cover mask-no-repeat mask-center",
  ],
  ["mask-t-from-10% mask-y-from-50%", "mask-y-from-50%"],
  [
    "mask-b-from-red-500 mask-b-from-50%",
    "mask-b-from-red-500 mask-b-from-50%",
  ],
  ["contain-size contain-layout contain-strict", "contain-strict"],
]);

test("the time doesn't explode with long classes", () => {
  const start = performance.now();
  cn(`bg-[url(${"a-".repeat(2 ** 18)}x.png)] bg-none`);
  expect(performance.now() - start).toBeLessThan(500);
});
