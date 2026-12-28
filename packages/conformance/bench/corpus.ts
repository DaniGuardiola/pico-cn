import { repositories } from "../corpora/index.ts";
import { measureLibraries, printTimings, type Timings } from "./measure.ts";

const geometricMean = (values: number[]) =>
  Math.exp(
    values.reduce((sum, value) => sum + Math.log(value), 0) / values.length,
  );

const all: Timings[] = [];
for (const repository of repositories) {
  const timings = measureLibraries(repository);
  printTimings(repository, timings);
  all.push(timings);
}

for (const library of ["clsx + tailwind-merge", "cn"] as const) {
  const mean = geometricMean(
    all.map((timings) => timings["pico-cn"] / timings[library]),
  );
  console.log(
    `pico-cn takes ${mean.toFixed(2)}x the time of ${library} (geometric mean)`,
  );
}
