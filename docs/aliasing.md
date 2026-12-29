# Use pico-cn in your dependencies too

Some packages import `clsx` or `tailwind-merge`, like `class-variance-authority`, so your bundle can still include them. Point both to pico-cn to leave them out:

```js
// vite.config.js
export default {
  resolve: {
    alias: { "tailwind-merge": "pico-cn", clsx: "pico-cn" },
  },
};
```

It works because pico-cn exports `twMerge`, `twJoin` and `clsx`, and `pico-cn/lite` replaces `clsx/lite`.

It doesn't work for packages that:

- import something else, like `extendTailwindMerge` or the default export of `clsx`. The build fails.
- include their own copy of tailwind-merge. Nothing changes.
