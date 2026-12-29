# Development

You need [Bun](https://bun.com) 1.5 and, for the benchmarks, Node.js 22.18 or later.

- `packages/cn` is the published package, `pico-cn`.
- `packages/conformance` compares it with clsx and tailwind-merge. It's never published.

```sh
bun install
bun check             # check types
bun lint              # lint, add --fix to fix
bun fmt               # format
bun test              # run the tests
bun run check:package # build, pack, and check what would be published
bun run size          # compare the sizes
bun run bench         # compare the speed
bun run bench:corpus  # compare the speed with the code of 58 repositories
bun changeset         # describe a change for the next release
```

## The comparison

The tests compare pico-cn with tailwind-merge in:

- 144,265 `cn()` calls found in 58 repositories, collected by [cnfast](https://github.com/aidenybai/cnfast).
- every class in tailwind-merge's default config, next to one of every group.
- combinations of common classes, and 300,000 random strings.

When two strings merge differently, the tests look for the pairs of classes that cause it. Any pair that isn't in [`known-gaps.ts`](../packages/conformance/known-gaps.ts) fails the tests, except in the random strings, where pairs with a class that tailwind-merge doesn't know are only counted. Going over the size or the number of differences in [`limits.ts`](../packages/conformance/limits.ts) also fails them.

If you close a gap, remove it from `known-gaps.ts` and [`differences.md`](differences.md), and lower the limits.

## When Tailwind adds utilities

Update tailwind-merge in `packages/conformance`. The tests list the new classes that are missing. Add them to [`utilities.ts`](../packages/cn/src/utilities.ts).

## Releases

When a changeset lands on `main`, a pull request called "Version Packages" is opened or updated. Merging it publishes the new version to npm.
