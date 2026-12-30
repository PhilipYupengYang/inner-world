import { describe, expect, it } from 'vitest';
import {
  CULTURAL_ESSAYS,
  CULTURAL_OBJECTS,
  CURATED_SESSIONS,
  SALON_EVENTS,
} from '../data/contentLibrary';

describe('contentLibrary integrity', () => {
  it('uses relative ./images/ paths for all visual assets so GitHub Pages works cleanly', () => {
    const allImages = [
      ...CURATED_SESSIONS.map((s) => s.image),
      ...CULTURAL_ESSAYS.map((e) => e.image),
      ...CULTURAL_OBJECTS.map((o) => o.image),
      ...SALON_EVENTS.map((ev) => ev.image),
    ];

    allImages.forEach((src) => {
      expect(src.startsWith('./images/')).toBe(true);
    });
  });

  it('has valid script cues and positive durations for every curated session', () => {
    expect(CURATED_SESSIONS.length).toBeGreaterThanOrEqual(8);
    CURATED_SESSIONS.forEach((session) => {
      expect(session.durationSeconds).toBe(session.durationMinutes * 60);
      expect(session.scriptCues.length).toBeGreaterThanOrEqual(3);
      expect(session.closingQuote.length).toBeGreaterThan(4);
    });
  });

  it('links every cultural essay to an existing paired session', () => {
    const sessionIds = new Set(CURATED_SESSIONS.map((s) => s.id));
    CULTURAL_ESSAYS.forEach((essay) => {
      expect(sessionIds.has(essay.pairedSessionId)).toBe(true);
    });
  });
});
