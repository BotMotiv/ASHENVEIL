const SAVE_KEY = "ashenveil.chapter1.save.v1";

export class SaveSystem {
  static read() {
    try {
      const value = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
      if (!value || typeof value !== "object") return { checkpoint: 160, bossDefeated: false };
      return {
        checkpoint: Number.isFinite(value.checkpoint) ? value.checkpoint : 160,
        bossDefeated: value.bossDefeated === true
      };
    } catch {
      return { checkpoint: 160, bossDefeated: false };
    }
  }

  static write(patch) {
    const next = { ...SaveSystem.read(), ...patch };
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(next)); }
    catch { /* Private browsing or storage restrictions should not block play. */ }
    return next;
  }

  static reset() {
    try { localStorage.removeItem(SAVE_KEY); } catch { /* no-op */ }
  }
}
