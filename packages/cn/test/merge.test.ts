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

testCases("quoted and escaped characters don't split a class", [
  ["data-[label='(']:p-2 data-[label='(']:p-4", "data-[label='(']:p-4"],
  ['data-[label="]:"]:p-2 data-[label="]:"]:p-4', 'data-[label="]:"]:p-4'],
  [
    "data-[label='\\'(']:p-2 data-[label='\\'(']:p-4",
    "data-[label='\\'(']:p-4",
  ],
  ["data-[label=\\(]:p-2 data-[label=\\(]:p-4", "data-[label=\\(]:p-4"],
]);

testCases("arbitrary lengths aren't colors", [
  ["text-[+2px] text-blue-500", "text-[+2px] text-blue-500"],
  ["border-[+.5em] border-blue-500", "border-[+.5em] border-blue-500"],
  ...["round(up,2rem,1px)", "mod(5px,2px)", "rem(5px,2px)"].map(
    (value): [string, string] => [
      `text-lg text-[${value}] text-blue-500`,
      `text-[${value}] text-blue-500`,
    ],
  ),
  ...["abs(-2px)", "hypot(1px,2px)"].map((value): [string, string] => [
    `border-2 border-[${value}] border-blue-500`,
    `border-[${value}] border-blue-500`,
  ]),
]);

testCases(
  "explicit mask positions aren't colors",
  [
    "[position:var(--p)]",
    "[percentage:var(--p)]",
    "[inherit]",
    "[initial]",
    "[unset]",
    "[revert-layer]",
    "[+10%]",
    "[round(up,2rem,1px)]",
  ].map((value) => [
    `mask-t-from-10% mask-t-from-${value} mask-t-from-red-500`,
    `mask-t-from-${value} mask-t-from-red-500`,
  ]),
);

testCases("other arbitrary values of a mask are colors", [
  [
    "mask-t-from-red-500 mask-t-from-[color:var(--c)] mask-t-from-10%",
    "mask-t-from-[color:var(--c)] mask-t-from-10%",
  ],
  [
    "mask-t-from-red-500 mask-t-from-[--alpha(red/50%)] mask-t-from-10%",
    "mask-t-from-[--alpha(red/50%)] mask-t-from-10%",
  ],
]);

testCases("theme colors can start like another utility", [
  ["bg-clip-brand bg-clip-text", "bg-clip-brand bg-clip-text"],
  ["bg-origin-brand bg-origin-border", "bg-origin-brand bg-origin-border"],
  ["bg-linear-brand bg-none", "bg-linear-brand bg-none"],
  ["bg-radial-brand bg-red-500", "bg-red-500"],
  ["bg-repeat-brand bg-repeat-x", "bg-repeat-brand bg-repeat-x"],
  ["bg-linear-to-br bg-none", "bg-none"],
  ["bg-conic-45 bg-none", "bg-none"],
  ["bg-radial-500 bg-none", "bg-radial-500 bg-none"],
  ["border-linear border-2", "border-linear border-2"],
  ["border-linear-500 border-2", "border-linear-500 border-2"],
  ["border-red-500 border-linear-brand", "border-linear-brand"],
  ["border-tl border-2", "border-tl border-2"],
  ["border-h border-2", "border-h border-2"],
  ["border-wavy border-dashed", "border-wavy border-dashed"],
  ["text-shadow text-shadow-lg", "text-shadow text-shadow-lg"],
  ["text-shadow text-red-500", "text-red-500"],
  ["ring-offset ring-red-500", "ring-red-500"],
]);

testCases("size overrides width and height", [
  ["w-1 h-2 size-3", "size-3"],
  ["size-3 w-1 h-2", "size-3 w-1 h-2"],
  ["w-1 h-2", "w-1 h-2"],
]);

test("the time doesn't explode with long classes", () => {
  const start = performance.now();
  cn(`bg-[url(${"a-".repeat(2 ** 18)}x.png)] bg-none`);
  expect(performance.now() - start).toBeLessThan(500);
});
