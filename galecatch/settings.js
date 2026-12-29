// Seizure friendly is on unless the player turns it off.
const read = () => { try { return localStorage.getItem("gale-calm") !== "off"; } catch { return true; } };
export const settings = { calm: read() };
export function setCalm(calm) {
  settings.calm = calm;
  try { localStorage.setItem("gale-calm", calm ? "on" : "off"); } catch {}
}

export const MODES = ["Easy", "Medium", "Mythic"];
const readMode = () => { try { return Math.max(0, MODES.indexOf(localStorage.getItem("gale-level"))); } catch { return 0; } };
settings.mode = readMode();
export function setMode(mode) {
  settings.mode = mode;
  try { localStorage.setItem("gale-level", MODES[mode]); } catch {}
}
