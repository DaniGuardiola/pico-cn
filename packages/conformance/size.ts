import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

export interface Size {
  minified: number;
  gzipped: number;
}

/** The size of a module bundled with everything it imports. */
export const measure = async (source: string): Promise<Size> => {
  const entry = fileURLToPath(new URL("entry.ts", import.meta.url));
  const { outputs } = await Bun.build({
    entrypoints: [entry],
    files: { [entry]: source },
    minify: true,
  });
  const code = await outputs[0]!.text();
  return {
    minified: Buffer.byteLength(code),
    gzipped: gzipSync(code, { level: 9 }).length,
  };
};

if (import.meta.main) {
  const sources = {
    "pico-cn": `export { cn } from "../cn/src/index.ts"`,
    "clsx + tailwind-merge": `export { reference } from "./reference.ts"`,
    cn: `export { cn } from "cn"`,
  };
  for (const [name, source] of Object.entries(sources)) {
    const { minified, gzipped } = await measure(source);
    console.log(`${name.padEnd(22)} ${minified} B minified, ${gzipped} B gzip`);
  }
}
