import { memoize } from "./memoize.ts";
import { overrides, patterns, sides, utilities } from "./utilities.ts";

const forEachLine = (
  text: string,
  callback: (name: string, value: string) => void,
): void => {
  for (const line of text.split("\n")) {
    const [names, value] = line.split("=") as [string, string];
    for (const name of names.split(" ")) callback(name, value);
  }
};

const expandPattern = (pattern: string): string =>
  pattern.replace(/[A-Z]/g, (letter) => expandPattern(patterns[letter]!));

const groupsByName = new Map<string, [pattern: RegExp, group: string][]>();
forEachLine(utilities, (template, value) => {
  for (const rule of value.split(",")) {
    const [source, target = "*"] = rule.split(">") as [string, string?];
    const pattern = RegExp(`^(${expandPattern(source)})$`);
    const group = target.replace(/^\*/, template);
    const names = template.includes("*") ? (sides[template] ?? sides[""]!) : "";
    for (const side of names.split(" ")) {
      const name = template.replace(
        /(-?)\*/,
        (_, dash: string) => side && dash + side,
      );
      if (!groupsByName.has(name)) groupsByName.set(name, []);
      groupsByName
        .get(name)!
        .push([
          pattern,
          group.includes("*") ? `${group.replace("*", "")}:${side}` : group,
        ]);
    }
  }
});

const overriddenGroups: Record<string, string> = {};
forEachLine(overrides, (group, others) => (overriddenGroups[group] = others));

/** Where the dash after the longest name can be, `backdrop-hue-rotate-`. */
const LAST_DASH = 19;

/** Finds the group of a class without variants, looking for the longest name first. */
const findGroup = (utility: string): string | undefined => {
  if (/^\[[^:]+:.*]$/.test(utility)) return utility.split(":")[0]; // arbitrary property
  for (
    let end = utility.length;
    end > 0;
    end = utility.lastIndexOf("-", Math.min(end - 1, LAST_DASH))
  ) {
    const groups = groupsByName.get(utility.slice(0, end)) ?? [];
    for (const [pattern, group] of groups)
      if (pattern.test(utility.slice(end + 1))) return group;
  }
  return undefined;
};

/** `before:hover:` isn't the same as `hover:before:`, so these stay where they are. */
const orderedVariant =
  /^(\[.*|\*\*?|after|backdrop|before|details-content|file|first-letter|first-line|marker|placeholder|selection)$/;

/** What splits a class, skipping quoted and escaped characters. */
const tokens = /\\.|(["'])(\\.|.)*?(\1|$)|[[\]():/]/g;

/** The group of a class and the ones it overrides, with its variants. Empty if it isn't known. */
const findGroups = memoize((className): string[] => {
  let context = "";
  let variants: string[] = [];
  let depth = 0;
  let start = 0;
  let slash = 0;
  for (const { 0: token, index } of className.matchAll(tokens)) {
    if ("[(".includes(token)) depth++;
    else if ("])".includes(token)) depth--;
    else if (!depth && token === "/") slash = index;
    else if (!depth && token === ":") {
      const variant = className.slice(start, index);
      start = index + 1;
      if (orderedVariant.test(variant)) {
        context += `${variants.sort().join(":")}:${variant}:`;
        variants = [];
      } else variants.push(variant);
    }
  }
  const utility = className.slice(start);
  const withoutImportant = utility.replace(/^!|!$/, "");
  context +=
    variants.sort().join(":") + (withoutImportant === utility ? ":" : "!");

  const group =
    // `text-lg/7` is `text-lg`, but there is no `aspect-16` in `aspect-16/9`
    (slash > start &&
      findGroup(className.slice(start, slash).replace(/^!?-?/, ""))) ||
    findGroup(withoutImportant.replace(/^-/, ""));
  if (!group) return [];
  const overridden = overriddenGroups[group]?.split(" ") ?? [];
  return [group, ...overridden].flatMap((other) => {
    const [name, side] = other.split(":") as [string, string?];
    if (side === undefined) return context + other;
    return (sides[side] ?? side)
      .split(" ")
      .map((covered) => `${context}${name}:${covered}`);
  });
});

/** Removes the classes that a later one overrides. */
export const mergeString: (classes: string) => string = memoize((classes) => {
  const overridden = new Set<string>();
  let result = "";
  for (const className of classes.trim().split(/\s+/).reverse()) {
    const groups = findGroups(className);
    if (overridden.has(groups[0]!)) continue;
    for (const group of groups) overridden.add(group);
    result = className + (result && " ") + result;
  }
  return result;
});
