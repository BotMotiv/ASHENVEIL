const SAVE_KEY = "ashenveil.chapter1.save.v1";

const DEFAULT_SAVE = Object.freeze({
  checkpoint: 160,
  bossDefeated: false,
  bellShard: false,
  dashUnlocked: false,
  weaponLevel: 0,
  introSeen: false
});

export class SaveSystem {
  static read() {
    try {
      const value = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
      if (!value || typeof value !== "object") return { ...DEFAULT_SAVE };
      return {
        checkpoint: Number.isFinite(value.checkpoint) ? value.checkpoint : DEFAULT_SAVE.checkpoint,
        bossDefeated: value.bossDefeated === true,
        bellShard: value.bellShard === true,
        dashUnlocked: value.dashUnlocked === true,
        weaponLevel: Number.isFinite(value.weaponLevel) ? Math.max(0, Math.min(1, value.weaponLevel)) : 0,
        introSeen: value.introSeen === true
      };
    } catch {
      return { ...DEFAULT_SAVE };
    }
  }

  static write(patch) {
    const next = { ...SaveSystem.read(), ...patch };
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(next)); }
    catch { /* Storage restrictions should never prevent the chapter from running. */ }
    return next;
  }

  static reset() {
    try { localStorage.removeItem(SAVE_KEY); } catch { /* no-op */ }
  }
}
