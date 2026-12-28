# Differences from clsx and tailwind-merge

`clsx`, `twJoin` and `pico-cn/lite` give the same results as the originals.

`cn` and `twMerge` are compared with clsx 2.1.1 and tailwind-merge 3.7.3, without a config. In 144,265 `cn()` calls from [58 open source repositories](../packages/conformance/corpora/repos.json), 24 results are different:

- 19 calls have a broken class, like `text-` or `text-[[10px]`.
- 5 calls have a class that only pico-cn counts as a utility, like `ease-spring`. More about this below.

These are all the known differences. The tests fail if they find any other.

## No configuration

There is no `extendTailwindMerge`. If you need it, use tailwind-merge or [cn](https://github.com/shadcn-ui/cn).

Colors and fonts from your theme work, and so does a prefix. Other names from your theme aren't recognized, so both classes stay:

```ts
cn("text-hero text-lg"); // "text-hero text-lg"
cn("shadow-card shadow-lg"); // "shadow-card shadow-lg"
```

This is also what tailwind-merge does without a config.

## Some utilities accept any value

To save space, any class that starts with one of these names counts as that utility:

`align`, `appearance`, `aspect`, `auto-cols`, `auto-rows`, `backface`, `box-decoration`, `break`, `break-after`, `break-before`, `break-inside`, `caption`, `clear`, `cursor`, `ease`, `field-sizing`, `float`, `forced-color-adjust`, `grid-cols`, `grid-flow`, `grid-rows`, `hyphens`, `leading`, `list-image`, `mask-clip`, `mask-conic`, `mask-from`, `mask-linear`, `mask-origin`, `mask-radial`, `mask-to`, `mask-type`, `mix-blend`, `overscroll`, `perspective`, `pointer-events`, `scheme`, `scrollbar-gutter`, `snap`, `touch`, `tracking`, `transform`, `transition`, `whitespace`, `will-change`, `wrap`

Your own values for them work without a config:

```ts
cn("ease-spring ease-in"); // "ease-in", but tailwind-merge keeps both
```

But a class of yours that only looks like a utility can be removed:

```ts
cn("float-animation float-left"); // "float-left"
```

The other utilities check the value, but some accept a few that Tailwind doesn't have, like `p-full` or `opacity-auto`.

## Smaller differences

| Classes                                  | pico-cn        | tailwind-merge              |
| ---------------------------------------- | -------------- | --------------------------- |
| `overflow-x-auto line-clamp-2`           | `line-clamp-2` | keeps both                  |
| `@container/main @container`             | `@container`   | keeps both                  |
| `decoration-red-500 decoration-none`     | keeps both     | `decoration-none`           |
| `decoration-2 decoration-(position:--x)` | keeps both     | `decoration-(position:--x)` |
| `mask-t-from-10% mask-t-from-[sin(1)]`   | keeps both     | `mask-t-from-[sin(1)]`      |
| `text-red-500 text-`                     | keeps both     | `text-`                     |

In masks, `var()`, `calc()`, `min()`, `max()` and `clamp()` are positions, and other functions are colors.
