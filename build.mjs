import * as esbuild from "esbuild";
import fs from "fs";
import path from "path";

const outDir = path.resolve("web-release");
const assetsSrc = path.resolve("public/assets/aistudio");
const assetsDst = path.join(outDir, "assets/aistudio");

fs.mkdirSync(assetsDst, { recursive: true });
// Only ship assets the game source actually references (public/ also holds
// 2K concept art and phone screenshots that must not bloat the web build).
const srcText = fs
  .readdirSync("src-web")
  .map((f) => fs.readFileSync(path.join("src-web", f), "utf8"))
  .join("\n");
if (fs.existsSync(assetsSrc)) {
  for (const file of fs.readdirSync(assetsSrc)) {
    if (!srcText.includes(file)) continue;
    fs.copyFileSync(path.join(assetsSrc, file), path.join(assetsDst, file));
  }
}

// Glossy vector art atlas + backgrounds (built by art-samples/tools/build_atlas.py + make_bgs.py)
const vecSrc = path.resolve("public/assets/vector");
const vecDst = path.join(outDir, "assets/vector");
if (fs.existsSync(vecSrc)) {
  fs.rmSync(vecDst, { recursive: true, force: true });
  fs.mkdirSync(vecDst, { recursive: true });
  for (const file of fs.readdirSync(vecSrc)) {
    fs.copyFileSync(path.join(vecSrc, file), path.join(vecDst, file));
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
