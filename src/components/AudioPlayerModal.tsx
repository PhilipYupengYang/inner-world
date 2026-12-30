import { useEffect, useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  Copy,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  Check,
} from 'lucide-react';
import {
  SOUNDSCAPE_LABELS,
  type RitualSession,
  type SoundscapePreset,
} from '../types/wellness';
import { soundscapeEngine } from '../audio/soundscapeEngine';
import { isSpeechSupported } from '../audio/voiceGuide';
import { copyTextReliably } from '../utils/clipboard';

interface AudioPlayerModalProps {
  session: RitualSession;
  isOpen: boolean;
  isPlaying: boolean;
  elapsedSeconds: number;
  ambientPreset: SoundscapePreset;
  ambientVolume: number;
  bowlVolume: number;
  voiceEnabled: boolean;
  isFavorite: boolean;
  isCompleted: boolean;
  onClose: () => void;
  onTogglePlay: () => void;
  onSeek: (seconds: number) => void;
  onChangePreset: (preset: SoundscapePreset) => void;
  onChangeAmbientVolume: (v: number) => void;
  onChangeBowlVolume: (v: number) => void;
  onToggleVoice: () => void;
  onToggleFavorite: () => void;
  onRestart: () => void;
}

function formatTime(sec: number): string {
  const clamped = Math.max(0, Math.floor(sec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function AudioPlayerModal({
  session,
  isOpen,
  isPlaying,
  elapsedSeconds,
  ambientPreset,
  ambientVolume,
  bowlVolume,
  voiceEnabled,
  isFavorite,
  isCompleted,
  onClose,
  onTogglePlay,
  onSeek,
  onChangePreset,
  onChangeAmbientVolume,
  onChangeBowlVolume,
  onToggleVoice,
  onToggleFavorite,
  onRestart,
}: AudioPlayerModalProps) {
  const [showMixer, setShowMixer] = useState(false);
  const [copiedQuote, setCopiedQuote] = useState(false);
  const speechOk = isSpeechSupported();

  // Reset quote feedback state when switching sessions
  useEffect(() => {
    setCopiedQuote(false);
  }, [session.id]);

  // Escape key closes modal
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeCueIdx = session.scriptCues.reduce((best, cue, idx) => {
    return elapsedSeconds >= cue.atSeconds ? idx : best;
  }, 0);
  const activeCue = session.scriptCues[activeCueIdx];

  const handleCopyQuote = async () => {
    const text = `「${session.closingQuote}」—— 心境 · Inner World《${session.title}》`;
    const ok = await copyTextReliably(text);
    if (ok) {
      setCopiedQuote(true);
      window.setTimeout(() => setCopiedQuote(false), 2000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#161C1B] text-[#F1EDE4] flex flex-col overflow-y-auto animate-fade-up"
      role="dialog"
      aria-modal="true"
      aria-label={`播放器：${session.title}`}
    >
      {/* Subtle atmospheric background */}
      <img
        src={session.image}
        alt=""
        className="fixed inset-0 w-full h-full object-cover opacity-20 blur-2xl scale-110 pointer-events-none"
      />
      <div className="fixed inset-0 bg-gradient-to-b from-[#161C1B]/80 via-[#161C1B]/88 to-[#121716] pointer-events-none" />

      <div className="relative flex-1 flex flex-col justify-between max-w-xl w-full mx-auto px-6 py-6 safe-pt safe-pb">
        {/* Top Bar */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            aria-label="收起播放器"
            className="w-10 h-10 rounded-full bg-[#F1EDE4]/8 hover:bg-[#F1EDE4]/16 flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronDown className="w-5 h-5" />
          </button>

          <div className="text-center px-2 min-w-0">
            <div className="text-[10px] tracking-[0.18em] text-[#9EA69E] uppercase">
              {session.isAIGenerated ? 'AI 定制原型' : session.category}
            </div>
            <div className="font-serif-editorial text-sm truncate mt-0.5">{session.title}</div>
          </div>

          <button
            type="button"
            aria-label="收藏仪式"
            onClick={onToggleFavorite}
            className="w-10 h-10 rounded-full bg-[#F1EDE4]/8 hover:bg-[#F1EDE4]/16 flex items-center justify-center transition-colors cursor-pointer"
          >
            <Bookmark
              className="w-4 h-4"
              fill={isFavorite ? '#F1EDE4' : 'none'}
              strokeWidth={1.6}
            />
          </button>
        </div>

        {/* Center Stage */}
        {isCompleted ? (
          <div className="my-auto py-8 text-center space-y-6 animate-fade-up">
            <div className="text-[11px] tracking-[0.22em] text-[#9EA69E]">
              今日心境签
            </div>
            <div className="p-7 rounded-[28px] bg-[#1F2726]/85 border border-[#F1EDE4]/12 space-y-4">
              <p className="font-serif-editorial text-2xl leading-relaxed text-[#F1EDE4]">
                “{session.closingQuote}”
              </p>
              <div className="text-xs text-[#9EA69E]">
                已完成 {session.durationMinutes} 分钟 · {SOUNDSCAPE_LABELS[ambientPreset].name}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleCopyQuote}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F1EDE4] text-[#161C1B] text-xs font-medium cursor-pointer"
              >
                {copiedQuote ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedQuote ? '已复制心境签' : '复制心境签分享给朋友'}
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#F1EDE4]/20 text-[#F1EDE4] text-xs cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                再听一遍
              </button>
            </div>
          </div>
        ) : (
          <div className="my-auto py-8 flex flex-col items-center text-center">
            {session.isAIGenerated && session.aiDisclosureLabel && (
              <span className="mb-6 px-3 py-1 rounded-full text-[10px] bg-[#F1EDE4]/10 border border-[#F1EDE4]/16 text-[#CFC9BC]">
                {session.aiDisclosureLabel}
              </span>
            )}

            {/* Pulsing Calm Orb */}
            <div className="relative w-44 h-44 sm:w-52 sm:h-52 flex items-center justify-center mb-8">
              <div
                className={`absolute inset-0 rounded-full bg-[#3E5C4E]/35 blur-2xl ${
                  isPlaying ? 'animate-orb-breathe' : 'opacity-40'
                }`}
              />
              <div
                className={`relative w-36 h-36 sm:w-44 sm:h-44 rounded-full overflow-hidden border border-[#F1EDE4]/18 shadow-2xl transition-transform duration-700 ${
                  isPlaying ? 'scale-100' : 'scale-95 opacity-80'
                }`}
              >
                <img
                  src={session.image}
                  alt={session.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-[#161C1B]/25" />
              </div>
            </div>

            {/* Active Poetic Cue */}
            {activeCue && (
              <div className="max-w-md space-y-2.5 min-h-[108px] px-2">
                <div className="text-[11px] tracking-[0.2em] text-[#8DA89A]">
                  {activeCue.label}
                </div>
                <p
                  key={activeCueIdx}
                  className="font-serif-editorial text-lg sm:text-xl leading-relaxed text-[#F1EDE4] animate-fade-up"
                >
                  {activeCue.text}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Controls & Mixer */}
        <div className="space-y-5">
          {/* Progress */}
          <div className="space-y-1.5">
            <input
              type="range"
              min={0}
              max={session.durationSeconds}
              value={Math.min(elapsedSeconds, session.durationSeconds)}
              onChange={(e) => onSeek(Number(e.target.value))}
              aria-label="播放进度"
              className="w-full inner-slider"
            />
            <div className="flex justify-between text-[11px] text-[#9EA69E] tabular-nums">
              <span>{formatTime(elapsedSeconds)}</span>
              <span>{formatTime(session.durationSeconds)}</span>
            </div>
          </div>

          {/* Primary buttons */}
          <div className="flex items-center justify-center gap-6">
            <button
              type="button"
              onClick={() => onSeek(Math.max(0, elapsedSeconds - 15))}
              aria-label="后退15秒"
              className="w-11 h-11 rounded-full hover:bg-[#F1EDE4]/10 flex items-center justify-center text-[#CFC9BC] cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? '暂停' : '播放'}
              className="w-16 h-16 rounded-full bg-[#F1EDE4] hover:bg-white text-[#161C1B] flex items-center justify-center shadow-lg transition-transform active:scale-95 cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="w-6 h-6 fill-current" />
              ) : (
                <Play className="w-6 h-6 fill-current ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onSeek(Math.min(session.durationSeconds, elapsedSeconds + 15))}
              aria-label="前进15秒"
              className="w-11 h-11 rounded-full hover:bg-[#F1EDE4]/10 flex items-center justify-center text-[#CFC9BC] cursor-pointer"
            >
              <RotateCw className="w-5 h-5" strokeWidth={1.5} />
            </button>
          </div>

          {/* Utility bar */}
          <div className="flex items-center justify-between pt-2 border-t border-[#F1EDE4]/10 text-[11px] text-[#9EA69E]">
            <button
              type="button"
              onClick={() => setShowMixer((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full cursor-pointer transition-colors ${
                showMixer ? 'bg-[#F1EDE4]/15 text-[#F1EDE4]' : 'hover:text-[#F1EDE4]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              声景混音 · {SOUNDSCAPE_LABELS[ambientPreset].name}
            </button>

            <button
              type="button"
              disabled={!speechOk}
              onClick={onToggleVoice}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full cursor-pointer transition-colors disabled:opacity-40 ${
                voiceEnabled ? 'bg-[#3E5C4E]/60 text-[#F1EDE4]' : 'hover:text-[#F1EDE4]'
              }`}
            >
              {voiceEnabled ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              {voiceEnabled ? '语音朗读已开' : '轻声朗读'}
            </button>
          </div>

          {/* Soundscape Mixer Drawer */}
          {showMixer && (
            <div className="p-4 rounded-2xl bg-[#1F2726] border border-[#F1EDE4]/10 space-y-4 animate-fade-up">
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(SOUNDSCAPE_LABELS) as SoundscapePreset[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onChangePreset(key)}
                    className={`px-3 py-1 rounded-full text-[11px] cursor-pointer transition-colors ${
                      ambientPreset === key
                        ? 'bg-[#3E5C4E] text-[#F1EDE4]'
                        : 'bg-[#F1EDE4]/8 text-[#9EA69E] hover:text-[#F1EDE4]'
                    }`}
                  >
                    {SOUNDSCAPE_LABELS[key].name}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[11px]">
                <label className="space-y-1.5">
                  <div className="flex justify-between text-[#CFC9BC]">
                    <span>自然底噪</span>
                    <span>{Math.round(ambientVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    aria-label="自然底噪音量"
                    value={ambientVolume}
                    onChange={(e) => onChangeAmbientVolume(Number(e.target.value))}
                    className="w-full inner-slider"
                  />
                </label>

                <label className="space-y-1.5">
                  <div className="flex justify-between text-[#CFC9BC]">
                    <span>铜钵提示音</span>
                    <span>{Math.round(bowlVolume * 100)}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      aria-label="铜钵提示音音量"
                      value={bowlVolume}
                      onChange={(e) => onChangeBowlVolume(Number(e.target.value))}
                      className="flex-1 inner-slider"
                    />
                    <button
                      type="button"
                      onClick={() => soundscapeEngine.playChime(0.6, 432)}
                      className="text-[10px] px-2 py-0.5 rounded-full bg-[#F1EDE4]/12 text-[#F1EDE4] cursor-pointer"
                    >
                      试敲
                    </button>
                  </div>
                </label>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
