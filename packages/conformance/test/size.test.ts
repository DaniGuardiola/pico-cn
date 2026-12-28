import { expect, test } from "bun:test";

import { limits } from "../limits.ts";
import { measure } from "../size.ts";

test("cn stays small", async () => {
  const { gzipped } = await measure(`export { cn } from "../cn/src/index.ts"`);
  expect(gzipped).toBeLessThanOrEqual(limits.gzipped);
});
