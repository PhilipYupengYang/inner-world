import { beforeEach, describe, expect, it } from 'vitest';
import {
  appendHistory,
  clearAllLocalData,
  loadFavorites,
  loadHistory,
  loadPreferences,
  loadSavedRituals,
  loadVoiceConsent,
  revokeVoiceConsent,
  saveFavorites,
  savePreferences,
  saveSavedRituals,
  saveVoiceConsent,
} from '../services/storage';

describe('storage service', () => {
  const store = new Map<string, string>();
  const mockLocalStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => {
      store.clear();
    },
  };

  beforeEach(() => {
    store.clear();
    Object.defineProperty(window, 'localStorage', {
      value: mockLocalStorage,
      configurable: true,
      writable: true,
    });
  });

  it('persists and clears user preferences and favorites', () => {
    const prefs = loadPreferences();
    expect(prefs.onboardingCompleted).toBe(false);

    savePreferences({ ...prefs, onboardingCompleted: true, simulatedPlus: true });
    expect(loadPreferences().onboardingCompleted).toBe(true);
    expect(loadPreferences().simulatedPlus).toBe(true);

    saveFavorites(['morning-bamboo-breath', 'desk-reset-446']);
    expect(loadFavorites()).toContain('desk-reset-446');

    clearAllLocalData();
    expect(loadPreferences().onboardingCompleted).toBe(false);
    expect(loadFavorites()).toEqual(['morning-bamboo-breath']);
  });

  it('records listening history and revokes biometric voice consent', () => {
    appendHistory({
      sessionId: 'test-1',
      title: '晨起竹露',
      category: '正念冥想',
      durationMinutes: 3,
      completedAt: '22:30',
      isAIGenerated: false,
    });
    expect(loadHistory().length).toBe(1);

    saveVoiceConsent({
      consentedSelfOnly: true,
      consentedBiometricProcessing: true,
      consentedNoThirdParty: true,
      consentedRevocable: true,
      mode: 'demo-sample',
      status: 'calibrated',
      durationSec: 8,
    });
    expect(loadVoiceConsent().status).toBe('calibrated');

    const cleared = revokeVoiceConsent();
    expect(cleared.status).toBe('idle');
    expect(cleared.consentedBiometricProcessing).toBe(false);
    expect(loadVoiceConsent().mode).toBe('none');
  });

  it('persists and clears saved AI rituals', () => {
    saveSavedRituals([
      {
        id: 'ai-test-1',
        title: '睡前测试仪式',
        subtitle: '定制副标题',
        category: '深度助眠',
        durationMinutes: 5,
        durationSeconds: 300,
        soundscape: 'bamboo-rain',
        image: './images/hero-morning-mist.jpg',
        isPremium: false,
        isAIGenerated: true,
        tags: ['AI 定制原型'],
        guideName: '心境 AI 编排原型',
        closingQuote: '晚安。',
        recommendedMoods: ['sleepless'],
        scriptCues: [{ atSeconds: 0, label: '入静', text: '放松肩颈。' }],
      },
    ]);

    expect(loadSavedRituals().length).toBe(1);
    expect(loadSavedRituals()[0].id).toBe('ai-test-1');

    clearAllLocalData();
    expect(loadSavedRituals()).toEqual([]);
  });
});
