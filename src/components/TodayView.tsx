import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Clock,
  Headphones,
  MessageSquareHeart,
  Pause,
  Play,
  Sparkles,
  Users,
  Wind,
} from 'lucide-react';
import {
  MOOD_OPTIONS,
  SOUNDSCAPE_LABELS,
  type CoPresenceNote,
  type MoodKey,
  type RitualSession,
} from '../types/wellness';
import { CURATED_SESSIONS, SOLAR_TERM_WHISPER } from '../data/contentLibrary';
import { soundscapeEngine } from '../audio/soundscapeEngine';

interface TodayViewProps {
  selectedMood: MoodKey | undefined;
  favorites: string[];
  notes: CoPresenceNote[];
  onSelectMood: (mood: MoodKey | undefined) => void;
  onPlaySession: (session: RitualSession) => void;
  onToggleFavorite: (id: string) => void;
  onJumpToStudio: (mood?: MoodKey) => void;
  onJumpToLibrary: () => void;
  onJumpToCulture: () => void;
  onOpenFeedback: () => void;
}

const BREATH_MODES = {
  calm: {
    label: '4-4-6 舒缓',
    phases: [
      { label: '缓吸', seconds: 4, scale: 1.18 },
      { label: '轻停', seconds: 4, scale: 1.18 },
      { label: '慢呼', seconds: 6, scale: 0.88 },
    ],
  },
  sleep: {
    label: '4-7-8 助眠',
    phases: [
      { label: '吸气', seconds: 4, scale: 1.18 },
      { label: '屏息', seconds: 7, scale: 1.18 },
      { label: '长呼', seconds: 8, scale: 0.88 },
    ],
  },
} as const;

export function TodayView({
  selectedMood,
  favorites,
  notes,
  onSelectMood,
  onPlaySession,
  onToggleFavorite,
  onJumpToStudio,
  onJumpToLibrary,
  onJumpToCulture,
  onOpenFeedback,
}: TodayViewProps) {
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathMode, setBreathMode] = useState<'calm' | 'sleep'>('calm');
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [phaseRemaining, setPhaseRemaining] = useState<number>(
    BREATH_MODES.calm.phases[0].seconds
  );
  const [noteIdx, setNoteIdx] = useState(0);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 11) return '早安，愿今日步履从容';
    if (hour < 14) return '午安，歇一盏茶的工夫';
    if (hour < 18) return '下午好，先松一松肩头';
    if (hour < 22) return '晚上好，把喧嚣留在门外';
    return '夜深了，安放好今天的疲惫';
  }, []);

  const heroSession = useMemo(() => {
    if (!selectedMood) return CURATED_SESSIONS[0];
    return (
      CURATED_SESSIONS.find((s) => s.recommendedMoods.includes(selectedMood)) ??
      CURATED_SESSIONS[0]
    );
  }, [selectedMood]);

  const curatedPicks = useMemo(
    () => CURATED_SESSIONS.filter((s) => s.id !== heroSession.id).slice(0, 4),
    [heroSession.id]
  );

  // Rotate gentle co-presence whisper every 8 seconds
  useEffect(() => {
    if (notes.length <= 1) return;
    const id = window.setInterval(() => {
      setNoteIdx((i) => (i + 1) % notes.length);
    }, 8000);
    return () => window.clearInterval(id);
  }, [notes.length]);

  // Breathing timer logic
  useEffect(() => {
    if (!breathingActive) return;
    const phases = BREATH_MODES[breathMode].phases;
    const tick = window.setInterval(() => {
      setPhaseRemaining((prev) => {
        if (prev <= 1) {
          const nextIdx = (phaseIdx + 1) % phases.length;
          setPhaseIdx(nextIdx);
          if (nextIdx === 0) {
            soundscapeEngine.playChime(0.28, 396);
          }
          return phases[nextIdx].seconds;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(tick);
  }, [breathingActive, breathMode, phaseIdx]);

  const toggleBreathing = () => {
    const next = !breathingActive;
    setBreathingActive(next);
    if (next) {
      soundscapeEngine.playChime(0.38, 432);
      setPhaseIdx(0);
      setPhaseRemaining(BREATH_MODES[breathMode].phases[0].seconds);
    }
  };

  const switchBreathMode = (mode: 'calm' | 'sleep') => {
    setBreathMode(mode);
    setPhaseIdx(0);
    setPhaseRemaining(BREATH_MODES[mode].phases[0].seconds);
  };

  const currentPhase = BREATH_MODES[breathMode].phases[phaseIdx];
  const activeNote = notes[noteIdx % notes.length];

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Header */}
      <header className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[11px] tracking-[0.14em] text-[#8B9189] mb-2">
            <span>{SOLAR_TERM_WHISPER.term}</span>
            <span>·</span>
            <span>{SOLAR_TERM_WHISPER.note}</span>
            <span className="lg:hidden inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EAE4D9] text-[#5C635D] tracking-normal text-[10px]">
              原型版
            </span>
          </div>
          <h1 className="font-serif-editorial text-[28px] sm:text-[32px] font-normal text-[#1F2421] leading-tight">
            {greeting}
          </h1>
        </div>
        <button
          type="button"
          onClick={onOpenFeedback}
          className="lg:hidden shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FDFBF7] border border-[rgba(31,36,33,0.1)] text-[11px] text-[#3E5C4E] font-medium shadow-xs cursor-pointer"
        >
          <MessageSquareHeart className="w-3.5 h-3.5" strokeWidth={1.7} />
          反馈
        </button>
      </header>

      {/* Optional Daily Emotional Weather Check-in */}
      <section aria-label="今日心境" className="editorial-card p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div>
            <h2 className="text-sm font-medium text-[#1F2421]">此刻心境 · 可选</h2>
            <p className="text-xs text-[#8B9189] mt-0.5">
              轻轻点选一个词，为你匹配今天的静心仪式
            </p>
          </div>
          <button
            type="button"
            onClick={() => onJumpToStudio(selectedMood)}
            className="text-xs text-[#3E5C4E] hover:text-[#334C40] font-medium inline-flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" strokeWidth={1.6} />
            AI 定制
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
          {MOOD_OPTIONS.map((m) => {
            const active = selectedMood === m.key;
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => onSelectMood(active ? undefined : m.key)}
                className={`shrink-0 px-3.5 py-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-[#E4ECE7] border-[#3E5C4E]/40 text-[#1F2421] shadow-xs'
                    : 'bg-[#F7F4EE] border-[rgba(31,36,33,0.06)] text-[#5C635D] hover:bg-[#EFEAE0]'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-medium">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: m.color }}
                  />
                  {m.label}
                </div>
                <div className="text-[10px] text-[#8B9189] mt-0.5">{m.poetic}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Editorial Hero Ritual Card + Inline Breathing Ring */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Hero Card */}
        <article className="md:col-span-7 relative rounded-[24px] overflow-hidden border border-[rgba(31,36,33,0.08)] shadow-sm group min-h-[280px] flex flex-col justify-end">
          <img
            src={heroSession.image}
            alt={heroSession.title}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#161C1B]/84 via-[#161C1B]/34 to-[#161C1B]/34" />

          <div className="relative p-6 text-[#F7F4EE] flex flex-col justify-between h-full">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[10px] tracking-wider uppercase px-2.5 py-1 rounded-full bg-[#F7F4EE]/18 backdrop-blur-sm border border-[#F7F4EE]/20">
                {selectedMood ? '为你匹配' : '今日推荐'}
              </span>
              <button
                type="button"
                aria-label="收藏仪式"
                onClick={() => onToggleFavorite(heroSession.id)}
                className="w-8 h-8 rounded-full bg-[#161C1B]/30 backdrop-blur-sm flex items-center justify-center text-[#F7F4EE] hover:bg-[#161C1B]/50 transition-colors cursor-pointer"
              >
                <Bookmark
                  className="w-4 h-4"
                  fill={favorites.includes(heroSession.id) ? 'currentColor' : 'none'}
                  strokeWidth={1.6}
                />
              </button>
            </div>

            <div className="mt-16">
              <div className="flex items-center gap-3 text-[11px] text-[#F1EDE4]/80 mb-2">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {heroSession.durationMinutes} 分钟
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Headphones className="w-3.5 h-3.5" />
                  {SOUNDSCAPE_LABELS[heroSession.soundscape].name}
                </span>
              </div>
              <h2 className="font-serif-editorial text-2xl sm:text-[26px] font-normal leading-snug">
                {heroSession.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#F1EDE4]/82 mt-1.5 leading-relaxed max-w-md">
                {heroSession.subtitle}
              </p>

              <div className="flex items-center gap-3 mt-5">
                <button
                  type="button"
                  onClick={() => onPlaySession(heroSession)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F7F4EE] hover:bg-white text-[#1F2421] text-xs font-medium transition-colors cursor-pointer shadow-sm"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  开始静心
                </button>
                <button
                  type="button"
                  onClick={() => onJumpToStudio(selectedMood)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#F7F4EE]/15 hover:bg-[#F7F4EE]/25 backdrop-blur-sm border border-[#F7F4EE]/25 text-[#F7F4EE] text-xs transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  生成专属脚本
                </button>
              </div>
            </div>
          </div>
        </article>

        {/* Interactive Breathing Ring Card */}
        <div className="md:col-span-5 editorial-card p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-sm font-medium text-[#1F2421]">
              <Wind className="w-4 h-4 text-[#3E5C4E]" strokeWidth={1.6} />
              片刻吐纳
            </div>
            <div className="flex items-center gap-1 bg-[#F7F4EE] p-0.5 rounded-full border border-[rgba(31,36,33,0.06)]">
              {(['calm', 'sleep'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => switchBreathMode(m)}
                  className={`px-2.5 py-1 rounded-full text-[10px] transition-colors cursor-pointer ${
                    breathMode === m
                      ? 'bg-[#FDFBF7] text-[#1F2421] font-medium shadow-xs'
                      : 'text-[#8B9189]'
                  }`}
                >
                  {BREATH_MODES[m].label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center justify-center py-6">
            <button
              type="button"
              onClick={toggleBreathing}
              className="relative w-32 h-32 rounded-full flex items-center justify-center cursor-pointer group"
              aria-label={breathingActive ? '暂停呼吸练习' : '开始呼吸练习'}
            >
              <span
                className="absolute inset-0 rounded-full bg-[#E4ECE7] transition-transform duration-[3800ms] ease-in-out"
                style={{
                  transform: `scale(${breathingActive ? currentPhase.scale : 1})`,
                }}
              />
              <span
                className="absolute inset-3 rounded-full bg-[#3E5C4E]/15 transition-transform duration-[3800ms] ease-in-out"
                style={{
                  transform: `scale(${breathingActive ? currentPhase.scale * 0.96 : 0.95})`,
                }}
              />
              <div className="relative flex flex-col items-center text-center">
                {breathingActive ? (
                  <>
                    <span className="font-serif-editorial text-xl text-[#1F2421]">
                      {currentPhase.label}
                    </span>
                    <span className="text-xs text-[#3E5C4E] mt-0.5 tabular-nums">
                      {phaseRemaining}s
                    </span>
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5 text-[#3E5C4E] fill-[#3E5C4E]/20 mb-1" strokeWidth={1.6} />
                    <span className="text-[11px] text-[#5C635D]">轻点开始</span>
                  </>
                )}
              </div>
            </button>
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#8B9189]">
            <span>{breathingActive ? '跟随圆环起伏，轻声换气' : '切换至吸呼节律，附铜钵提示'}</span>
            {breathingActive && (
              <button
                type="button"
                onClick={toggleBreathing}
                className="inline-flex items-center gap-1 text-[#3E5C4E] font-medium cursor-pointer"
              >
                <Pause className="w-3 h-3" />
                停下
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Quiet Co-Presence Strip */}
      {activeNote && (
        <section
          onClick={onJumpToCulture}
          className="editorial-card-soft px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:bg-[#EAE4D9] transition-colors"
        >
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#FDFBF7] flex items-center justify-center shrink-0 text-[#3E5C4E] border border-[rgba(31,36,33,0.06)]">
              <Users className="w-4 h-4" strokeWidth={1.6} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] text-[#3E5C4E] font-medium">
                <span>此刻有 128 位同频者正在静坐</span>
                <span className="text-[#8B9189] font-normal">· 演示数据</span>
              </div>
              <p className="text-xs text-[#5C635D] mt-0.5 truncate">
                “{activeNote.text}” — {activeNote.city} · {activeNote.timeLabel}
              </p>
            </div>
          </div>
          <span className="text-xs text-[#3E5C4E] shrink-0 font-medium">进入雅集 →</span>
        </section>
      )}

      {/* Curated Rituals */}
      <section>
        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="font-serif-editorial text-xl text-[#1F2421]">精选静心与声景</h2>
            <p className="text-xs text-[#8B9189] mt-0.5">无广告、无连播焦虑，点击即听实时自然声景</p>
          </div>
          <button
            type="button"
            onClick={onJumpToLibrary}
            className="text-xs text-[#3E5C4E] hover:text-[#334C40] font-medium cursor-pointer"
          >
            全部音库 →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {curatedPicks.map((session) => (
            <button
              key={session.id}
              type="button"
              onClick={() => onPlaySession(session)}
              className="editorial-card overflow-hidden text-left group cursor-pointer hover:shadow-md transition-all flex flex-col"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#EFEAE0]">
                <img
                  src={session.image}
                  alt={session.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[10px] bg-[#FDFBF7]/90 text-[#1F2421] backdrop-blur-sm">
                  {session.isPremium ? 'Plus 精选' : session.category}
                </span>
                <span className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-[#FDFBF7]/92 flex items-center justify-center text-[#1F2421] shadow-sm group-hover:bg-[#3E5C4E] group-hover:text-[#F7F4EE] transition-colors">
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-serif-editorial text-[15px] text-[#1F2421] leading-snug">
                    {session.title}
                  </h3>
                  <p className="text-[11px] text-[#8B9189] mt-1 line-clamp-2 leading-relaxed">
                    {session.subtitle}
                  </p>
                </div>
                <div className="flex items-center justify-between text-[10px] text-[#5C635D] mt-3 pt-2.5 border-t border-[rgba(31,36,33,0.06)]">
                  <span>{session.durationMinutes} 分钟</span>
                  <span>{SOUNDSCAPE_LABELS[session.soundscape].name}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
