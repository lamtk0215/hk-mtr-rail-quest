import { GameState, GameHistoryEntry } from '../types/game';

const CURRENT_GAME_KEY = 'hk_mtr_rail_quest_current_v1';
const HISTORY_KEY = 'hk_mtr_rail_quest_history_v1';

export function saveCurrentGame(state: GameState | null): void {
  try {
    if (!state) {
      localStorage.removeItem(CURRENT_GAME_KEY);
      return;
    }
    localStorage.setItem(CURRENT_GAME_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadCurrentGame(): GameState | null {
  try {
    const raw = localStorage.getItem(CURRENT_GAME_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || !Array.isArray(parsed.players) || parsed.isFinished) {
      return null;
    }
    parsed.players = parsed.players.map((p) => ({
      ...p,
      isBot: Boolean(p.isBot || /^(🤖\s*)?(電腦|CPU)\b/i.test(p.name.trim())),
    }));
    return parsed;
  } catch {
    return null;
  }
}

export function loadGameHistory(): GameHistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveGameToHistory(entry: GameHistoryEntry): GameHistoryEntry[] {
  const existing = loadGameHistory();
  if (existing.some((h) => h.id === entry.id)) {
    return existing;
  }
  const updated = [entry, ...existing].slice(0, 25);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
  return updated;
}

export function clearGameHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // Ignore
  }
}
