import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const HOST = "0.0.0.0";
const staticDir = path.join(__dirname, "web-release");
const publicAssetsDir = path.join(__dirname, "public", "assets");

app.use("/assets", express.static(publicAssetsDir));

app.use(
  express.static(staticDir, {
    setHeaders: (res, filePath) => {
      if (filePath.endsWith(".wasm")) {
        res.setHeader("Content-Type", "application/wasm");
      }
    },
  })
);

app.use((_req, res) => {
  res.sendFile(path.join(staticDir, "index.html"));
});

app.listen(PORT, HOST, () => {
  console.log(`CHOMP running on http://${HOST}:${PORT}`);
});
