import type { ClassNameArray, ClassNameValue, ClassValue } from "./types.ts";

const joinValue = (value: ClassValue): string => {
  if (typeof value === "string") return value;
  if (typeof value === "number") return `${value}`;
  let result = "";
  if (Array.isArray(value)) {
    // Not `for of`, because clsx doesn't use the iterator.
    for (let i = 0; i < value.length; i++) {
      const item = (value as ClassValue[])[i];
      const part = item && joinValue(item);
      if (part) result += (result && " ") + part;
    }
  } else if (typeof value === "object") {
    for (const key in value) if (value[key]) result += (result && " ") + key;
  }
  return result;
};

const joinList = (list: ClassNameArray): string => {
  let result = "";
  // Not `for of`, because tailwind-merge also accepts array-like objects.
  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    const part = item && (typeof item === "string" ? item : joinList(item));
    if (part) result += (result && " ") + part;
  }
  return result;
};

/** Joins strings, numbers, arrays, and the keys of objects that have a truthy value. */
export const clsx = (...inputs: ClassValue[]): string => joinValue(inputs);

/** Joins strings and nested arrays, like tailwind-merge's `twJoin`. */
export const twJoin = (...inputs: ClassNameValue[]): string => joinList(inputs);
