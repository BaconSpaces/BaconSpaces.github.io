// Downloads any missing CC0 models into public/models (runs before dev and build).
import { access, mkdir, writeFile } from 'node:fs/promises';
const MODELS = {
  'low-poly-autumn-oak-tree': 'library-imports',
  'low-poly-game-pine-tree': 'library-imports',
};
const dir = new URL('../public/models/', import.meta.url);
await mkdir(dir, { recursive: true });
for (const [name, folder] of Object.entries(MODELS)) {
  const file = new URL(`${name}.glb`, dir);
  try { await access(file); continue; } catch {}
  try {
    const res = await fetch(`https://mint.gg/examples/${folder}/${name}.glb`);
    if (!res.ok) throw new Error(res.status);
    await writeFile(file, Buffer.from(await res.arrayBuffer()));
    console.log('Downloaded', name);
  } catch (e) { console.warn(`Could not get ${name} (${e.message}); using the simple shape.`); }
}
