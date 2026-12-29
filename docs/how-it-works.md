# How it works

tailwind-merge has a config with every Tailwind class, and turns it into a tree when it's first used. pico-cn has the same information in [a table made of text](../packages/cn/src/utilities.ts), because repetitive text compresses very well. A line looks like this:

```
border-*=|B>border-width*,C>border-color*
```

It says that `border-`, with or without a side, sets a width if there is no value or it looks like a width (`|B`), and a color otherwise (`C`). The `*` in the group is the side, so `border-t-2` is in the group `border-width:t`.

[`merge.ts`](../packages/cn/src/merge.ts) uses it to merge a string:

1. It goes through the classes from last to first.
2. It splits each class into variants, name and value. For the name, it tries the longest one first: `border-t-red-500`, `border-t-red`, `border-t`.
3. If a later class with the same variants overrides that group, it leaves the class out. If not, it keeps it and marks its group as overridden, along with the ones it covers: `border-x` covers the left and right sides, and `size` covers the width and height.

It remembers the last strings, and the groups of the last classes. Each memory holds at least 1,000, and forgets what wasn't used lately when it's full.
