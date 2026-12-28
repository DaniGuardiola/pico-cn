import { execFileSync } from "node:child_process";

const LIBRARIES = ["pico-cn", "clsx + tailwind-merge", "cn"] as const;

export type Timings = Record<(typeof LIBRARIES)[number], number>;

/** Nanoseconds per call of each library. */
export const measureLibraries = (workload: string): Timings =>
  Object.fromEntries(
    LIBRARIES.map((library) => {
      const output = execFileSync(
        process.execPath,
        [`${import.meta.dirname}/worker.ts`, library, workload],
        { encoding: "utf8" },
      );
      return [
        library,
        (JSON.parse(output) as { nanoseconds: number }).nanoseconds,
      ];
    }),
  ) as Timings;

export const printTimings = (label: string, timings: Timings): void => {
  const columns = Object.entries(timings).map(
    ([library, nanoseconds]) =>
      `${library} ${nanoseconds.toFixed(0).padStart(5)} ns`,
  );
  console.log(`${label.padEnd(55)} ${columns.join("   ")}`);
};
