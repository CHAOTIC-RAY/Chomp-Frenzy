import * as esbuild from "esbuild";
import fs from "fs";
import path from "path";

const outDir = path.resolve("web-release");
const assetsSrc = path.resolve("public/assets/aistudio");
const assetsDst = path.join(outDir, "assets/aistudio");

fs.mkdirSync(assetsDst, { recursive: true });
if (fs.existsSync(assetsSrc)) {
  for (const file of fs.readdirSync(assetsSrc)) {
    fs.copyFileSync(path.join(assetsSrc, file), path.join(assetsDst, file));
  }
}

await esbuild.build({
  entryPoints: ["src-web/main.ts"],
  bundle: true,
  outfile: path.join(outDir, "chomp.js"),
  format: "iife",
  platform: "browser",
  target: ["es2020"],
  minify: true,
  sourcemap: true,
});

console.log("Built CHOMP bundle -> web-release/chomp.js");
