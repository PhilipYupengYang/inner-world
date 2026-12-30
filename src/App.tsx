import { useCallback, useEffect, useRef, useState } from 'react';
import {
  type CoPresenceNote,
  type FeedbackEntry,
  type ListeningRecord,
  type MoodKey,
  type NavTab,
  type RitualSession,
  type SoundscapePreset,
  type UserPreferences,
  type VoiceConsentRecord,
} from './types/wellness';
import {
  appendHistory,
  clearAllLocalData,
  DEFAULT_PREFS,
  DEFAULT_VOICE_CONSENT,
  loadFavorites,
  loadFeedbacks,
  loadHistory,
  loadNotes,
  loadPreferences,
  loadRsvps,
  loadSavedRituals,
  loadVoiceConsent,
  loadWishlist,
  revokeVoiceConsent,
  saveFavorites,
  saveFeedbacks,
  saveNotes,
  savePreferences,
  saveRsvps,
  saveSavedRituals,
  saveVoiceConsent,
  saveWishlist,
} from './services/storage';
import { INITIAL_COPRESENCE_NOTES } from './data/contentLibrary';
import { soundscapeEngine } from './audio/soundscapeEngine';
import { speakCue, stopSpeaking } from './audio/voiceGuide';
import { Navigation } from './components/Navigation';
import { OnboardingModal } from './components/OnboardingModal';
import { TodayView } from './components/TodayView';
import { StudioView } from './components/StudioView';
import { LibraryView } from './components/LibraryView';
import { CultureView } from './components/CultureView';
import { ProfileView } from './components/ProfileView';
import { AudioPlayerModal } from './components/AudioPlayerModal';
import { MiniPlayerBar } from './components/MiniPlayerBar';
import { FeedbackModal } from './components/FeedbackModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('today');
  const [prefs, setPrefs] = useState<UserPreferences>(() => loadPreferences());
  const [showOnboarding, setShowOnboarding] = useState<boolean>(
    () => !loadPreferences().onboardingCompleted
  );
  const [favorites, setFavorites] = useState<string[]>(() => loadFavorites());
  const [history, setHistory] = useState<ListeningRecord[]>(() => loadHistory());
  const [voiceConsent, setVoiceConsent] = useState<VoiceConsentRecord>(() =>
    loadVoiceConsent()
  );
  const [wishlist, setWishlist] = useState<string[]>(() => loadWishlist());
  const [rsvps, setRsvps] = useState<string[]>(() => loadRsvps());
  const [notes, setNotes] = useState<CoPresenceNote[]>(() => loadNotes());
  const [feedbacks, setFeedbacks] = useState<FeedbackEntry[]>(() => loadFeedbacks());
  const [customSessions, setCustomSessions] = useState<RitualSession[]>(() =>
    loadSavedRituals()
  );
  const [studioMood, setStudioMood] = useState<MoodKey | undefined>(undefined);
  const [showFeedback, setShowFeedback] = useState(false);

  // Toast notice
  const [toast, setToast] = useState<string | null>(null);
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  }, []);

  // Audio player state
  const [currentSession, setCurrentSession] = useState<RitualSession | null>(null);
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [ambientPreset, setAmbientPreset] = useState<SoundscapePreset>(
    prefs.preferredSoundscape
  );
  const [ambientVolume, setAmbientVolume] = useState(0.55);
  const [bowlVolume, setBowlVolume] = useState(0.35);
  const [voiceEnabled, setVoiceEnabled] = useState(prefs.enableVoiceGuide);
  const lastSpokenCueRef = useRef<number>(-1);

  // Track session completion outside the state updater (StrictMode-safe)
  const completedSessionRef = useRef<string | null>(null);

  // Timer progression
  useEffect(() => {
    if (!currentSession || !isPlaying || isCompleted) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) =>
        Math.min(prev + 1, currentSession.durationSeconds)
      );
    }, 1000);
    return () => window.clearInterval(id);
  }, [currentSession, isPlaying, isCompleted]);

  // Handle session completion side effects cleanly once per session play
  useEffect(() => {
    if (!currentSession || isCompleted) return;
    if (elapsedSeconds < currentSession.durationSeconds) {
      completedSessionRef.current = null;
      return;
    }
    const completionKey = `${currentSession.id}-${currentSession.durationSeconds}`;
    if (completedSessionRef.current === completionKey) return;
    completedSessionRef.current = completionKey;

    setIsPlaying(false);
    setIsCompleted(true);
    soundscapeEngine.playChime(0.65, 324);
    stopSpeaking();
    const rec: ListeningRecord = {
      sessionId: currentSession.id,
      title: currentSession.title,
      category: currentSession.category,
      durationMinutes: currentSession.durationMinutes,
      completedAt: new Date().toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      isAIGenerated: currentSession.isAIGenerated,
    };
    setHistory(appendHistory(rec));
  }, [currentSession, elapsedSeconds, isCompleted]);

  // Optional Chinese TTS speaking cue on cue transition
  useEffect(() => {
    if (!currentSession || !isPlaying || !voiceEnabled || isCompleted) return;
    const idx = currentSession.scriptCues.reduce(
      (best, cue, i) => (elapsedSeconds >= cue.atSeconds ? i : best),
      0
    );
    if (idx !== lastSpokenCueRef.current) {
      lastSpokenCueRef.current = idx;
      const cue = currentSession.scriptCues[idx];
      if (cue) speakCue(cue.text, true);
    }
  }, [currentSession, isPlaying, voiceEnabled, elapsedSeconds, isCompleted]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      soundscapeEngine.stop();
      stopSpeaking();
    };
  }, []);

  const handlePlaySession = useCallback(
    (session: RitualSession) => {
      setCurrentSession(session);
      setAmbientPreset(session.soundscape);
      setElapsedSeconds(0);
      setIsCompleted(false);
      setIsPlayerOpen(true);
      setIsPlaying(true);
      lastSpokenCueRef.current = -1;
      soundscapeEngine.start(session.soundscape);
      soundscapeEngine.playChime(0.5, 432);
    },
    []
  );

  const handleTogglePlay = useCallback(() => {
    if (!currentSession) return;
    if (isCompleted) {
      setElapsedSeconds(0);
      setIsCompleted(false);
      setIsPlaying(true);
      lastSpokenCueRef.current = -1;
      soundscapeEngine.start(ambientPreset);
      soundscapeEngine.playChime(0.45, 432);
      return;
    }

    setIsPlaying((prev) => {
      const next = !prev;
      if (next) {
        soundscapeEngine.start(ambientPreset);
      } else {
        soundscapeEngine.pause();
        stopSpeaking();
      }
      return next;
    });
  }, [currentSession, isCompleted, ambientPreset]);

  const handleStopAndCloseMini = useCallback(() => {
    setIsPlaying(false);
    setIsPlayerOpen(false);
    setCurrentSession(null);
    soundscapeEngine.stop();
    stopSpeaking();
  }, []);

  const handleChangePreset = useCallback(
    (preset: SoundscapePreset) => {
      setAmbientPreset(preset);
      if (isPlaying) {
        soundscapeEngine.start(preset);
      }
    },
    [isPlaying]
  );

  const handleSelectMood = (mood: MoodKey | undefined) => {
    const next: UserPreferences = {
      ...prefs,
      lastMood: mood,
      lastMoodDate: mood ? new Date().toISOString().slice(0, 10) : undefined,
    };
    setPrefs(next);
    savePreferences(next);
  };

  const handleCompleteOnboarding = (next: UserPreferences) => {
    setPrefs(next);
    savePreferences(next);
    setAmbientPreset(next.preferredSoundscape);
    setShowOnboarding(false);
    showToast('已保存你的本地偏好');
  };

  const handleSkipOnboarding = () => {
    const next = { ...prefs, onboardingCompleted: true };
    setPrefs(next);
    savePreferences(next);
    setShowOnboarding(false);
  };

  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [id, ...prev];
      saveFavorites(next);
      showToast(exists ? '已取消收藏' : '已收藏到你的静室');
      return next;
    });
  };

  const handleToggleWishlist = (id: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      saveWishlist(next);
      showToast(exists ? '已从心愿单移除' : '已加入心愿单（演示）');
      return next;
    });
  };

  const handleToggleRsvp = (id: string) => {
    setRsvps((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      saveRsvps(next);
      showToast(exists ? '已取消意向候补' : '已登记意向候补席位（演示）');
      return next;
    });
  };

  const handleAddNote = (text: string, moodLabel: string) => {
    const next: CoPresenceNote[] = [
      {
        id: `note-${Date.now().toString(36)}`,
        text,
        city: '本地体验',
        timeLabel: '刚刚',
        moodLabel,
      },
      ...notes,
    ];
    setNotes(next);
    saveNotes(next);
    showToast('你的微光已留在墙上（本地演示）');
  };

  const handleSaveFeedback = (entry: FeedbackEntry) => {
    const next = [entry, ...feedbacks];
    setFeedbacks(next);
    saveFeedbacks(next);
  };

  const handleToggleSimulatedPlus = () => {
    const next = { ...prefs, simulatedPlus: !prefs.simulatedPlus };
    setPrefs(next);
    savePreferences(next);
    showToast(next.simulatedPlus ? '已开启 Plus 演示体验' : '已切回留白免费版');
  };

  const handleClearAllData = () => {
    clearAllLocalData();
    setPrefs(DEFAULT_PREFS);
    setVoiceConsent(DEFAULT_VOICE_CONSENT);
    setFavorites([]);
    setHistory([]);
    setWishlist([]);
    setRsvps([]);
    setNotes(INITIAL_COPRESENCE_NOTES);
    setFeedbacks([]);
    setCustomSessions([]);
    showToast('已清空所有本地浏览器数据');
  };

  return (
    <div className="min-h-dvh bg-[#F7F4EE] text-[#1F2421]">
      <Navigation
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenFeedback={() => setShowFeedback(true)}
        simulatedPlus={prefs.simulatedPlus}
      />

      {/* Main content area */}
      <main className="lg:pl-64 pb-32 lg:pb-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 pt-6 sm:pt-9">
          {activeTab === 'today' && (
            <TodayView
              selectedMood={prefs.lastMood}
              favorites={favorites}
              notes={notes}
              onSelectMood={handleSelectMood}
              onPlaySession={handlePlaySession}
              onToggleFavorite={handleToggleFavorite}
              onJumpToStudio={(m) => {
                setStudioMood(m);
                setActiveTab('studio');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onJumpToLibrary={() => {
                setActiveTab('library');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onJumpToCulture={() => {
                setActiveTab('culture');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenFeedback={() => setShowFeedback(true)}
            />
          )}

          {activeTab === 'studio' && (
            <StudioView
              initialMood={studioMood ?? prefs.lastMood}
              initialDuration={prefs.preferredDuration}
              initialSoundscape={prefs.preferredSoundscape}
              voiceConsent={voiceConsent}
              favorites={favorites}
              onPlaySession={handlePlaySession}
              onSaveGeneratedSession={(s) =>
                setCustomSessions((prev) => {
                  const next = [s, ...prev.filter((item) => item.id !== s.id)].slice(0, 8);
                  saveSavedRituals(next);
                  return next;
                })
              }
              onToggleFavorite={handleToggleFavorite}
              onUpdateVoiceConsent={(record) => {
                setVoiceConsent(record);
                saveVoiceConsent(record);
              }}
              onRevokeVoiceConsent={() => {
                setVoiceConsent(revokeVoiceConsent());
              }}
            />
          )}

          {activeTab === 'library' && (
            <LibraryView
              customSessions={customSessions}
              favorites={favorites}
              history={history}
              simulatedPlus={prefs.simulatedPlus}
              onPlaySession={handlePlaySession}
              onToggleFavorite={handleToggleFavorite}
              onOpenMembership={() => {
                setActiveTab('profile');
                showToast('此内容为 Plus 精选，可在下方「免费模拟开启 Plus 体验」解锁');
                window.setTimeout(() => {
                  document
                    .getElementById('membership-section')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 80);
              }}
            />
          )}

          {activeTab === 'culture' && (
            <CultureView
              wishlist={wishlist}
              rsvps={rsvps}
              notes={notes}
              onToggleWishlist={handleToggleWishlist}
              onToggleRsvp={handleToggleRsvp}
              onAddNote={handleAddNote}
              onPlaySession={handlePlaySession}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              prefs={prefs}
              favoritesCount={favorites.length}
              history={history}
              wishlistCount={wishlist.length}
              feedbackCount={feedbacks.length}
              onToggleSimulatedPlus={handleToggleSimulatedPlus}
              onReopenOnboarding={() => setShowOnboarding(true)}
              onOpenFeedback={() => setShowFeedback(true)}
              onClearAllData={handleClearAllData}
            />
          )}
        </div>
      </main>

      {/* Mini Player */}
      {currentSession && !isPlayerOpen && (
        <MiniPlayerBar
          session={currentSession}
          isPlaying={isPlaying}
          elapsedSeconds={elapsedSeconds}
          onExpand={() => setIsPlayerOpen(true)}
          onTogglePlay={handleTogglePlay}
          onClose={handleStopAndCloseMini}
        />
      )}

      {/* Full-Screen Immersive Player */}
      {currentSession && (
        <AudioPlayerModal
          session={currentSession}
          isOpen={isPlayerOpen}
          isPlaying={isPlaying}
          elapsedSeconds={elapsedSeconds}
          ambientPreset={ambientPreset}
          ambientVolume={ambientVolume}
          bowlVolume={bowlVolume}
          voiceEnabled={voiceEnabled}
          isFavorite={favorites.includes(currentSession.id)}
          isCompleted={isCompleted}
          onClose={() => setIsPlayerOpen(false)}
          onTogglePlay={handleTogglePlay}
          onSeek={(sec) => {
            setElapsedSeconds(sec);
            setIsCompleted(false);
            lastSpokenCueRef.current = -1;
          }}
          onChangePreset={handleChangePreset}
          onChangeAmbientVolume={(v) => {
            setAmbientVolume(v);
            soundscapeEngine.setAmbientVolume(v);
          }}
          onChangeBowlVolume={(v) => {
            setBowlVolume(v);
            soundscapeEngine.setBowlVolume(v);
          }}
          onToggleVoice={() => {
            setVoiceEnabled((v) => {
              const next = !v;
              if (!next) stopSpeaking();
              return next;
            });
          }}
          onToggleFavorite={() => handleToggleFavorite(currentSession.id)}
          onRestart={() => {
            setElapsedSeconds(0);
            setIsCompleted(false);
            setIsPlaying(true);
            lastSpokenCueRef.current = -1;
            soundscapeEngine.start(ambientPreset);
            soundscapeEngine.playChime(0.45, 432);
          }}
        />
      )}

      {/* Onboarding */}
      <OnboardingModal
        isOpen={showOnboarding}
        initialPrefs={prefs}
        onComplete={handleCompleteOnboarding}
        onSkip={handleSkipOnboarding}
      />

      {/* Friend Feedback */}
      <FeedbackModal
        isOpen={showFeedback}
        previousFeedbacks={feedbacks}
        onClose={() => setShowFeedback(false)}
        onSubmit={handleSaveFeedback}
      />

      {/* Gentle Toast */}
      {toast && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[60] px-4 py-2 rounded-full bg-[#161C1B]/92 text-[#F1EDE4] text-xs shadow-lg backdrop-blur-sm animate-fade-up">
          {toast}
        </div>
      )}
    </div>
  );
}
