import { readdirSync, readFileSync } from "node:fs";

/** The arguments of one `cn()` call. */
export type Call = string[];

export const repositories: string[] = readdirSync(import.meta.dirname)
  .filter((file) => file.endsWith(".json") && file !== "repos.json")
  .map((file) => file.replace(".json", ""));

/** Every `cn()` call found in the source code of a repository. */
export const readCalls = (repository: string): Call[] =>
  JSON.parse(
    readFileSync(`${import.meta.dirname}/${repository}.json`, "utf8"),
  ) as Call[];
