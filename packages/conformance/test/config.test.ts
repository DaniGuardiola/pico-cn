import { expect, test } from "bun:test";
import { getDefaultConfig, validators } from "tailwind-merge";

import { twMerge } from "../../cn/src/index.ts";
import { isKnownGap } from "../known-gaps.ts";
import { reference } from "../reference.ts";

/** Values that each validator of tailwind-merge accepts. */
const values: Record<keyof typeof validators, string[]> = {
  isAny: ["red-500"],
  isAnyNonArbitrary: ["sans"],
  isArbitraryFamilyName: ["[family-name:x]"],
  isArbitraryImage: ["[url(x.png)]", "[linear-gradient(red,blue)]"],
  isArbitraryLength: [
    "[3px]",
    "[+3px]",
    "[length:var(--x)]",
    "[calc(1px+2px)]",
    "[round(up,2rem,1px)]",
  ],
  isArbitraryMaskPosition: [
    "[10%]",
    "[45deg]",
    "[var(--x)]",
    "[position:x]",
    "[inherit]",
  ],
  isArbitraryNumber: ["[1.5]", "[number:var(--x)]"],
  isArbitraryPosition: ["[position:x]"],
  isArbitraryShadow: ["[0_1px_2px_red]", "[inset_0_1px_red]"],
  isArbitrarySize: ["[size:x]", "[length:x]"],
  isArbitraryValue: ["[3px]", "[var(--x)]"],
  isArbitraryVariable: ["(--x)"],
  isArbitraryVariableFamilyName: ["(family-name:--x)"],
  isArbitraryVariableImage: ["(image:--x)"],
  isArbitraryVariableLength: ["(length:--x)"],
  isArbitraryVariableMaskPosition: ["(--x)", "(position:--x)"],
  isArbitraryVariablePosition: ["(position:--x)"],
  isArbitraryVariableShadow: ["(--x)", "(shadow:--x)"],
  isArbitraryVariableSize: ["(size:--x)"],
  isArbitraryVariableWeight: ["(--x)", "(weight:--x)"],
  isArbitraryWeight: ["[600]", "[weight:var(--x)]"],
  isFraction: ["1/2"],
  isInteger: ["3"],
  isNamedContainerQuery: [],
  isNumber: ["2", "1.5"],
  isPercent: ["10%"],
  isTshirtSize: ["lg", "2xl"],
};

type Definition =
  | string
  | ((value: never) => unknown)
  | { [name: string]: readonly Definition[] };

const { theme, classGroups } = getDefaultConfig() as unknown as {
  theme: object;
  classGroups: Record<string, readonly Definition[]>;
};

const listClasses = (definition: Definition, prefix = ""): string[] => {
  const withPrefix = (value: string) =>
    [prefix, value].filter(Boolean).join("-");
  if (typeof definition === "string") return [withPrefix(definition)];
  if (typeof definition === "object")
    return Object.entries(definition).flatMap(([name, definitions]) =>
      definitions.flatMap((nested) => listClasses(nested, withPrefix(name))),
    );
  if ("isThemeGetter" in definition)
    return (definition(theme as never) as Definition[]).flatMap((nested) =>
      listClasses(nested, prefix),
    );
  const [validator] = Object.entries(validators).find(
    ([, check]) => check === definition,
  )!;
  return values[validator as keyof typeof validators].map(withPrefix);
};

const groups = Object.values(classGroups).map((definitions) =>
  definitions.flatMap((definition) => listClasses(definition)),
);

const isDifferent = (classes: string) =>
  twMerge(classes) !== reference(classes) && !isKnownGap(classes);

test("every class in tailwind-merge's config, with one of every group", () => {
  const representatives = groups.flatMap(([first]) => first ?? []);
  const differences: string[] = [];
  for (const a of new Set(groups.flat())) {
    for (const b of representatives) {
      for (const classes of [`${a} ${b}`, `${b} ${a}`]) {
        if (isDifferent(classes)) differences.push(classes);
      }
    }
  }
  expect(differences).toEqual([]);
}, 60_000);

test("every class overrides the others of its group", () => {
  const pairs = groups.flatMap((group) =>
    group.flatMap((a) => group.map((b) => `${a} ${b}`)),
  );
  const differences = pairs.filter(isDifferent);
  expect(differences).toEqual([]);
}, 60_000);

test("theme colors and fonts can have the name of any part of a class", () => {
  const all = [...new Set(groups.flat())];
  const names = new Set(
    all
      .filter((name) => !/[[(.]/.test(name))
      .flatMap((name) => {
        const words = name.split("-");
        return words.flatMap((word, i) => [
          word,
          words.slice(i, i + 2).join("-"),
          words.slice(i).join("-"),
        ]);
      }),
  );
  const differences: string[] = [];
  for (const name of all) {
    const [, prefix] = /^(.+)-(red-500|sans)$/.exec(name) ?? [];
    if (!prefix) continue;
    // One class of every group that starts like this one, to see which ones are overridden.
    const [start] = prefix.split("-");
    const others = groups
      .flatMap(([first]) => first ?? [])
      .filter((other) => other.split("-")[0] === start)
      .join(" ");
    for (const value of [...names].flatMap((value) => [value, `${value}-500`]))
      if (isDifferent(`${others} ${prefix}-${value}`))
        differences.push(`${prefix}-${value}`);
  }
  expect(differences).toEqual([]);
}, 60_000);
