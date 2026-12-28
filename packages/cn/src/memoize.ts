const SIZE = 1000;

/**
 * Remembers at least the last 1,000 results. When there are more, it forgets the ones that weren't
 * used lately instead of all of them.
 */
export const memoize = <T extends string | string[]>(
  compute: (key: string) => T,
): ((key: string) => T) => {
  let recent = new Map<string, T>();
  let older = recent;
  return (key) => {
    let value = recent.get(key);
    if (value === undefined) {
      value = older.get(key) ?? compute(key);
      if (recent.size >= SIZE) {
        older = recent;
        recent = new Map();
      }
      recent.set(key, value);
    }
    return value;
  };
};
