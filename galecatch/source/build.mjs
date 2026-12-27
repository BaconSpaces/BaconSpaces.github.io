// Bundles everything into one double-clickable GaleCatch.html
import { build } from "esbuild";
import { readFileSync, writeFileSync } from "fs";
const out = await build({ entryPoints: ["src/main.jsx"], bundle: true, minify: true, write: false, format: "iife", jsx: "automatic",
  loader: { ".wasm": "binary", ".glb": "binary", ".png": "dataurl", ".jpg": "dataurl" }, define: { "process.env.NODE_ENV": '"production"' } });
const js = out.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const icon = "data:image/png;base64," + readFileSync("assets/logo.png").toString("base64");
writeFileSync("GaleCatch.html", `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Gale Catch</title><link rel="icon" href="${icon}"><style>${readFileSync("src/style.css")}</style></head><body><div id="root"></div><script>${js}</script></body></html>`);
