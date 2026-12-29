// Bundles everything into one double-clickable index.html
import { build } from "esbuild";
import { readFileSync, writeFileSync } from "fs";
const out = await build({ entryPoints: ["src/main.jsx"], bundle: true, minify: true, write: false, format: "iife", jsx: "automatic",
  loader: { ".wasm": "binary", ".glb": "binary", ".png": "dataurl", ".jpg": "dataurl", ".mp3": "dataurl" }, define: { "process.env.NODE_ENV": '"production"' } });
const js = out.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
writeFileSync("index.html", `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${readFileSync("head.html")}<style>${readFileSync("src/style.css")}</style></head><body><div id="root"></div><script src="config.js"></script><script>${js}</script></body></html>`);
