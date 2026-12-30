import { describe, expect, it } from 'vitest';
import { generatePersonalizedRitual } from '../services/ritualGenerator';
import { AI_DISCLOSURE_LABEL } from '../types/wellness';

describe('ritualGenerator', () => {
  it('generates a tailored session with explicit GB 45438-2025 AI disclosure label', () => {
    const ritual = generatePersonalizedRitual({
      mood: 'anxious',
      scene: '工位午休',
      durationMinutes: 5,
      style: '诗意东方',
      soundscape: 'cedar-incense',
      intention: '下午有一个重要汇报',
    });

    expect(ritual.isAIGenerated).toBe(true);
    expect(ritual.aiDisclosureLabel).toBe(AI_DISCLOSURE_LABEL);
    expect(ritual.durationMinutes).toBe(5);
    expect(ritual.durationSeconds).toBe(300);
    expect(ritual.soundscape).toBe('cedar-incense');
    expect(ritual.scriptCues.length).toBeGreaterThanOrEqual(4);
    expect(ritual.scriptCues.some((c) => c.text.includes('下午有一个重要汇报'))).toBe(true);
  });

  it('adds extra relaxation cue for 10-minute sessions and maps sleepless mood to sleep category', () => {
    const ritual = generatePersonalizedRitual({
      mood: 'sleepless',
      scene: '睡前床头',
      durationMinutes: 10,
      style: '身体扫描',
      soundscape: 'twilight-tide',
    });

    expect(ritual.category).toBe('深度助眠');
    expect(ritual.scriptCues.length).toBe(6);
    expect(ritual.scriptCues[0].atSeconds).toBe(0);
  });
});
