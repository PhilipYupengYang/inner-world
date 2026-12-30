import type {
  CoPresenceNote,
  FeedbackEntry,
  ListeningRecord,
  RitualSession,
  UserPreferences,
  VoiceConsentRecord,
} from '../types/wellness';
import { INITIAL_COPRESENCE_NOTES } from '../data/contentLibrary';

const KEYS = {
  prefs: 'iw_prefs_v1',
  favorites: 'iw_favorites_v1',
  history: 'iw_history_v1',
  voiceConsent: 'iw_voice_consent_v1',
  wishlist: 'iw_wishlist_v1',
  rsvps: 'iw_rsvps_v1',
  notes: 'iw_copresence_notes_v1',
  feedbacks: 'iw_feedbacks_v1',
  savedRituals: 'iw_saved_ai_rituals_v1',
} as const;

export const DEFAULT_PREFS: UserPreferences = {
  onboardingCompleted: false,
  primaryGoals: ['睡前更安静', '缓解日常紧绷'],
  preferredDuration: 5,
  preferredStyle: '诗意东方',
  preferredSoundscape: 'bamboo-rain',
  enableVoiceGuide: false,
  simulatedPlus: false,
};

export const DEFAULT_VOICE_CONSENT: VoiceConsentRecord = {
  consentedSelfOnly: false,
  consentedBiometricProcessing: false,
  consentedNoThirdParty: false,
  consentedRevocable: false,
  mode: 'none',
  status: 'idle',
};

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadPreferences(): UserPreferences {
  return { ...DEFAULT_PREFS, ...readJson<Partial<UserPreferences>>(KEYS.prefs, {}) };
}

export function savePreferences(prefs: UserPreferences): void {
  writeJson(KEYS.prefs, prefs);
}

export function loadFavorites(): string[] {
  return readJson<string[]>(KEYS.favorites, ['morning-bamboo-breath']);
}

export function saveFavorites(ids: string[]): void {
  writeJson(KEYS.favorites, ids);
}

export function loadHistory(): ListeningRecord[] {
  return readJson<ListeningRecord[]>(KEYS.history, []);
}

export function appendHistory(record: ListeningRecord): ListeningRecord[] {
  const existing = loadHistory();
  const next = [record, ...existing].slice(0, 40);
  writeJson(KEYS.history, next);
  return next;
}

export function loadVoiceConsent(): VoiceConsentRecord {
  return {
    ...DEFAULT_VOICE_CONSENT,
    ...readJson<Partial<VoiceConsentRecord>>(KEYS.voiceConsent, {}),
  };
}

export function saveVoiceConsent(record: VoiceConsentRecord): void {
  writeJson(KEYS.voiceConsent, record);
}

export function revokeVoiceConsent(): VoiceConsentRecord {
  const cleared = { ...DEFAULT_VOICE_CONSENT };
  writeJson(KEYS.voiceConsent, cleared);
  return cleared;
}

export function loadWishlist(): string[] {
  return readJson<string[]>(KEYS.wishlist, []);
}

export function saveWishlist(ids: string[]): void {
  writeJson(KEYS.wishlist, ids);
}

export function loadRsvps(): string[] {
  return readJson<string[]>(KEYS.rsvps, []);
}

export function saveRsvps(ids: string[]): void {
  writeJson(KEYS.rsvps, ids);
}

export function loadNotes(): CoPresenceNote[] {
  const notes = readJson<CoPresenceNote[]>(KEYS.notes, INITIAL_COPRESENCE_NOTES);
  return notes.length > 0 ? notes : INITIAL_COPRESENCE_NOTES;
}

export function saveNotes(notes: CoPresenceNote[]): void {
  writeJson(KEYS.notes, notes.slice(0, 30));
}

export function loadFeedbacks(): FeedbackEntry[] {
  return readJson<FeedbackEntry[]>(KEYS.feedbacks, []);
}

export function saveFeedbacks(entries: FeedbackEntry[]): void {
  writeJson(KEYS.feedbacks, entries);
}

export function loadSavedRituals(): RitualSession[] {
  return readJson<RitualSession[]>(KEYS.savedRituals, []);
}

export function saveSavedRituals(sessions: RitualSession[]): void {
  writeJson(KEYS.savedRituals, sessions.slice(0, 8));
}

export function clearAllLocalData(): void {
  if (typeof window === 'undefined') return;
  Object.values(KEYS).forEach((key) => {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore
    }
  });
}
