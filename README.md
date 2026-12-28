# pico-cn

`clsx` and `tailwind-merge` in 3.7 KB instead of 9 KB, minified and gzipped.

```ts
import { cn } from "pico-cn";

cn("rounded border px-2", "border-red-500 px-4");
// "rounded border border-red-500 px-4"

cn("px-2 py-1", isActive && "bg-blue-500", { "text-white": isActive });
// "px-2 py-1 bg-blue-500 text-white", or "px-2 py-1" if it isn't active
```

It joins class names, and when two Tailwind CSS v4 classes set the same thing, the last one wins.

I replayed 144,265 `cn()` calls from 58 open source projects, and all but 24 give the same result as the original pair. 19 of those 24 have a broken class, like `text-`. [See every difference](https://github.com/DaniGuardiola/pico-cn/blob/main/docs/differences.md).

## Install

```sh
npm install pico-cn
```

If you use shadcn/ui, replace the function in `lib/utils.ts`:

```ts
export { cn } from "pico-cn";
```

It's ESM only. In Node.js, it needs version 22.12 or later.

## What's inside

| Import                     | Same as                               |
| -------------------------- | ------------------------------------- |
| `cn` from `pico-cn`        | `twMerge(clsx(...))`                  |
| `twMerge`, `twJoin`        | the ones from `tailwind-merge`        |
| `clsx` from `pico-cn`      | `clsx`                                |
| `clsx` from `pico-cn/lite` | `clsx/lite`, which only joins strings |

You can also [use it in place of the originals in your dependencies](https://github.com/DaniGuardiola/pico-cn/blob/main/docs/aliasing.md).

## Before you switch

- There is no configuration. If you use `extendTailwindMerge`, stay with `tailwind-merge`.
- A class of yours that looks like a utility can be removed. For example, `float-animation` doesn't survive next to `float-left`.
- If speed matters more to you than size, use [`cn`](https://github.com/shadcn-ui/cn).

## Size and speed

|                                            | pico-cn | clsx + tailwind-merge |      cn |
| ------------------------------------------ | ------: | --------------------: | ------: |
| Size, minified                             |  8.3 KB |               30.2 KB | 26.4 KB |
| Size, minified and gzipped                 |  3.7 KB |                9.0 KB | 10.8 KB |
| `cn(base, variant, condition && extra)`    |  121 ns |                 96 ns |   16 ns |
| 257 strings, over and over                 |   24 ns |                 27 ns |   16 ns |
| 50,000 different strings, like in a server |  2.8 µs |                2.8 µs |  0.8 µs |
| 50,000 strings, all with arbitrary values  |  6.9 µs |                3.6 µs |  1.2 µs |

Time per call, on an Apple M3 Max with Node.js 26, compared with clsx 2.1.1, tailwind-merge 3.7.3 and cn 0.5.2. With the code of each of the 58 projects, pico-cn is faster than the pair in most. In the slowest one, it takes up to 1.6 times as long.

## More

- [How it works](https://github.com/DaniGuardiola/pico-cn/blob/main/docs/how-it-works.md)
- [Development](https://github.com/DaniGuardiola/pico-cn/blob/main/docs/development.md)

## Credits

The idea of merging with a small static table comes from my work on [`tw-merge`](https://github.com/DaniGuardiola/tw-merge) in 2023. This repository started as a copy of [`shadcn-ui/cn`](https://github.com/shadcn-ui/cn), and the groups of utilities come from [`tailwind-merge`](https://github.com/dcastil/tailwind-merge).

MIT license.
