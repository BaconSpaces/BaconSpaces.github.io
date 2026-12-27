// Seizure friendly is on unless the player turns it off.
const read = () => { try { return localStorage.getItem("gale-calm") !== "off"; } catch { return true; } };
export const settings = { calm: read() };
export function setCalm(calm) {
  settings.calm = calm;
  try { localStorage.setItem("gale-calm", calm ? "on" : "off"); } catch {}
}

const readHard = () => { try { return localStorage.getItem("gale-level") === "medium"; } catch { return false; } };
settings.medium = readHard();
export function setMedium(medium) {
  settings.medium = medium;
  try { localStorage.setItem("gale-level", medium ? "medium" : "easy"); } catch {}
}
