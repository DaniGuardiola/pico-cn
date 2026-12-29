import { measureLibraries, printTimings } from "./measure.ts";
import { workloads } from "./workloads.ts";

for (const name of Object.keys(workloads))
  printTimings(name, measureLibraries(name));
