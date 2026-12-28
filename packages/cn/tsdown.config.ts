import { defineConfig } from "tsdown"

export default defineConfig({
  entry: {
    index: "src/index.ts",
    lite: "src/lite.ts",
  },
  format: ["esm", "cjs"],
  dts: true,
  hash: false,
  target: "es2022",
  minify: false,
  clean: true,
})
