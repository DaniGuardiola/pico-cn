// Measures one library with one workload, in its own process so that they don't affect each other.
// Usage: node bench/worker.ts <library> <workload or repository>

import { readCalls, repositories } from "../corpora/index.ts";
import { type Calls, workloads } from "./workloads.ts";

const libraries: Record<
  string,
  () => Promise<(...inputs: Calls[number]) => string>
> = {
  "pico-cn": async () => (await import("../../cn/src/index.ts")).cn,
  "clsx + tailwind-merge": async () =>
    (await import("../reference.ts")).reference,
  cn: async () => (await import("cn")).cn,
};

const [library = "", name = ""] = process.argv.slice(2);
const merge = await libraries[library]!();
const calls = repositories.includes(name) ? readCalls(name) : workloads[name]!;

let characters = 0; // printed, so the calls can't be optimized away

/** Repeats the workload for some time. Returns nanoseconds per call. */
const run = (milliseconds: number): number => {
  const start = performance.now();
  let count = 0;
  let elapsed: number;
  do {
    for (const call of calls) characters += merge(...call).length;
    count += calls.length;
    elapsed = performance.now() - start;
  } while (elapsed < milliseconds);
  return (elapsed * 1e6) / count;
};

run(300);
const nanoseconds = Math.min(...Array.from({ length: 5 }, () => run(200)));
console.log(JSON.stringify({ nanoseconds, characters }));
