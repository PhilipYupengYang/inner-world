import { useState } from 'react';
import { Bookmark, Loader2, Play, Sparkles } from 'lucide-react';
import {
  MOOD_OPTIONS,
  NON_MEDICAL_NOTICE,
  SOUNDSCAPE_LABELS,
  type GuidanceStyle,
  type MoodKey,
  type RitualSession,
  type SoundscapePreset,
  type VoiceConsentRecord,
} from '../types/wellness';
import { generatePersonalizedRitual } from '../services/ritualGenerator';
import { VoiceStudio } from './VoiceStudio';

interface StudioViewProps {
  initialMood?: MoodKey;
  initialDuration?: 3 | 5 | 10;
  initialSoundscape?: SoundscapePreset;
  voiceConsent: VoiceConsentRecord;
  favorites: string[];
  onPlaySession: (session: RitualSession) => void;
  onSaveGeneratedSession: (session: RitualSession) => void;
  onToggleFavorite: (id: string) => void;
  onUpdateVoiceConsent: (record: VoiceConsentRecord) => void;
  onRevokeVoiceConsent: () => void;
}

const SCENES = ['睡前床头', '工位午休', '通勤归途', '清晨独处', '图书馆片刻', '雨天茶席'];
const STYLES: GuidanceStyle[] = ['诗意东方', '温和正念', '极简留白', '身体扫描'];

export function StudioView({
  initialMood,
  initialDuration = 5,
  initialSoundscape = 'bamboo-rain',
  voiceConsent,
  favorites,
  onPlaySession,
  onSaveGeneratedSession,
  onToggleFavorite,
  onUpdateVoiceConsent,
  onRevokeVoiceConsent,
}: StudioViewProps) {
  const [subTab, setSubTab] = useState<'ai' | 'voice'>('ai');
  const [mood, setMood] = useState<MoodKey>(initialMood ?? 'anxious');
  const [scene, setScene] = useState('睡前床头');
  const [duration, setDuration] = useState<3 | 5 | 10>(initialDuration);
  const [style, setStyle] = useState<GuidanceStyle>('诗意东方');
  const [soundscape, setSoundscape] = useState<SoundscapePreset>(initialSoundscape);
  const [intention, setIntention] = useState('');
  const [usePersonalVoice, setUsePersonalVoice] = useState(
    voiceConsent.status === 'calibrated'
  );

  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState<RitualSession | null>(null);

  const handleGenerate = () => {
    setGenerating(true);
    window.setTimeout(() => {
      const session = generatePersonalizedRitual({
        mood,
        scene,
        durationMinutes: duration,
        style,
        soundscape,
        intention,
        usePersonalVoice: usePersonalVoice && voiceConsent.status === 'calibrated',
      });
      setGenerated(session);
      onSaveGeneratedSession(session);
      setGenerating(false);
    }, 650);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <header>
        <div className="text-[11px] tracking-[0.14em] text-[#8B9189] mb-1.5">
          AI 定制原型 · 个人声音实验
        </div>
        <h1 className="font-serif-editorial text-[28px] sm:text-[32px] font-normal text-[#1F2421]">
          定制此刻的静心仪式
        </h1>
        <p className="text-xs sm:text-sm text-[#5C635D] mt-1">
          不必在数百个音频里翻找。告诉我你此刻的状态，即刻编排一段专属引导。
        </p>
      </header>

      {/* Switcher */}
      <div className="inline-grid grid-cols-2 p-1 rounded-full bg-[#EFEAE0] border border-[rgba(31,36,33,0.06)]">
        <button
          type="button"
          onClick={() => setSubTab('ai')}
          className={`px-5 py-2 rounded-full text-xs transition-all cursor-pointer ${
            subTab === 'ai'
              ? 'bg-[#FDFBF7] text-[#1F2421] font-medium shadow-xs'
              : 'text-[#5C635D]'
          }`}
        >
          此刻定制
        </button>
        <button
          type="button"
          onClick={() => setSubTab('voice')}
          className={`px-5 py-2 rounded-full text-xs transition-all cursor-pointer ${
            subTab === 'voice'
              ? 'bg-[#FDFBF7] text-[#1F2421] font-medium shadow-xs'
              : 'text-[#5C635D]'
          }`}
        >
          我的声音
        </button>
      </div>

      {subTab === 'voice' ? (
        <VoiceStudio
          consent={voiceConsent}
          onUpdateConsent={onUpdateVoiceConsent}
          onRevoke={onRevokeVoiceConsent}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Builder form */}
          <div className="lg:col-span-7 editorial-card p-5 sm:p-6 space-y-5">
            <div>
              <label className="text-xs font-medium text-[#1F2421] block mb-2.5">
                1. 你此刻的心境
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {MOOD_OPTIONS.map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setMood(m.key)}
                    className={`px-3 py-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      mood === m.key
                        ? 'bg-[#E4ECE7] border-[#3E5C4E]/40 text-[#1F2421] font-medium'
                        : 'bg-[#F7F4EE] border-[rgba(31,36,33,0.06)] text-[#5C635D]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: m.color }}
                      />
                      {m.label}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[#1F2421] block mb-2.5">
                2. 所在场景
              </label>
              <div className="flex flex-wrap gap-2">
                {SCENES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setScene(s)}
                    className={`px-3.5 py-1.5 rounded-full text-xs border transition-colors cursor-pointer ${
                      scene === s
                        ? 'bg-[#3E5C4E] border-[#3E5C4E] text-[#F7F4EE]'
                        : 'bg-[#FDFBF7] border-[rgba(31,36,33,0.1)] text-[#5C635D]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-[#1F2421] block mb-2">
                  3. 时长
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {([3, 5, 10] as const).map((min) => (
                    <button
                      key={min}
                      type="button"
                      onClick={() => setDuration(min)}
                      className={`py-2 rounded-xl border text-xs cursor-pointer transition-all ${
                        duration === min
                          ? 'bg-[#E4ECE7] border-[#3E5C4E]/40 text-[#1F2421] font-medium'
                          : 'bg-[#F7F4EE] border-[rgba(31,36,33,0.06)] text-[#5C635D]'
                      }`}
                    >
                      {min} 分钟
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#1F2421] block mb-2">
                  4. 引导语气
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {STYLES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStyle(st)}
                      className={`py-2 rounded-xl border text-xs cursor-pointer transition-all ${
                        style === st
                          ? 'bg-[#E4ECE7] border-[#3E5C4E]/40 text-[#1F2421] font-medium'
                          : 'bg-[#F7F4EE] border-[rgba(31,36,33,0.06)] text-[#5C635D]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[#1F2421] block mb-2">
                5. 自然声景底噪
              </label>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(SOUNDSCAPE_LABELS) as SoundscapePreset[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSoundscape(key)}
                    className={`px-3 py-1.5 rounded-full text-xs border cursor-pointer transition-colors ${
                      soundscape === key
                        ? 'bg-[#1F2421] border-[#1F2421] text-[#F7F4EE]'
                        : 'bg-[#FDFBF7] border-[rgba(31,36,33,0.1)] text-[#5C635D]'
                    }`}
                  >
                    {SOUNDSCAPE_LABELS[key].name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="intention-input"
                className="text-xs font-medium text-[#1F2421] block mb-2"
              >
                6. 留下一句心念（可选 · 仅本地编排）
              </label>
              <input
                id="intention-input"
                type="text"
                maxLength={60}
                value={intention}
                onChange={(e) => setIntention(e.target.value)}
                placeholder="例如：明早有重要汇报，想先让心跳慢下来"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#F7F4EE] border border-[rgba(31,36,33,0.1)] text-sm text-[#1F2421] placeholder:text-[#8B9189] focus:outline-none focus:border-[#3E5C4E]"
              />
            </div>

            {voiceConsent.status === 'calibrated' && (
              <label className="flex items-center justify-between p-3 rounded-2xl bg-[#E4ECE7]/60 border border-[#3E5C4E]/20 cursor-pointer">
                <span className="text-xs text-[#1F2421]">
                  标记使用我的授权声样（{voiceConsent.displayName}）
                </span>
                <input
                  type="checkbox"
                  checked={usePersonalVoice}
                  onChange={(e) => setUsePersonalVoice(e.target.checked)}
                  className="accent-[#3E5C4E] w-4 h-4 cursor-pointer"
                />
              </label>
            )}

            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="w-full py-3 rounded-full bg-[#3E5C4E] hover:bg-[#334C40] text-[#F7F4EE] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
            >
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  正在为你编排静心脚本...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" strokeWidth={1.6} />
                  生成我的专属静心仪式
                </>
              )}
            </button>

            <p className="text-[10px] text-[#8B9189] leading-relaxed">
              说明：当前使用浏览器端组合引擎模拟大模型生成流程（正式版接入国内已备案大模型并保留显式标识）。{NON_MEDICAL_NOTICE}
            </p>
          </div>

          {/* Generated Script Preview */}
          <div className="lg:col-span-5">
            {!generated ? (
              <div className="editorial-card-soft p-8 text-center flex flex-col items-center justify-center min-h-[300px]">
                <div className="w-12 h-12 rounded-full bg-[#FDFBF7] flex items-center justify-center text-[#3E5C4E] mb-4 border border-[rgba(31,36,33,0.06)]">
                  <Sparkles className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <h3 className="font-serif-editorial text-lg text-[#1F2421]">
                  留出一张空白宣纸
                </h3>
                <p className="text-xs text-[#8B9189] mt-2 leading-relaxed max-w-xs">
                  选择左侧的心境、场景与声音后，你的专属多阶段静心脚本将在这里缓缓展开。
                </p>
              </div>
            ) : (
              <div className="editorial-card overflow-hidden animate-fade-up">
                <div className="relative h-36 overflow-hidden">
                  <img
                    src={generated.image}
                    alt={generated.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#161C1B]/80 to-transparent" />
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] bg-[#161C1B]/55 backdrop-blur-sm text-[#F1EDE4] border border-[#F1EDE4]/20">
                    {generated.aiDisclosureLabel}
                  </span>
                  <div className="absolute bottom-3 left-4 right-4 text-[#F7F4EE]">
                    <div className="text-[10px] text-[#F1EDE4]/80 mb-1">
                      {generated.durationMinutes} 分钟 · {SOUNDSCAPE_LABELS[generated.soundscape].name}
                    </div>
                    <h3 className="font-serif-editorial text-lg leading-snug">
                      {generated.title}
                    </h3>
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  <div className="space-y-3">
                    {generated.scriptCues.map((cue, idx) => (
                      <div key={idx} className="flex gap-3 text-xs leading-relaxed">
                        <span className="shrink-0 w-10 text-[10px] font-medium text-[#3E5C4E] pt-0.5">
                          {cue.label}
                        </span>
                        <p className="text-[#5C635D]">{cue.text}</p>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-[rgba(31,36,33,0.08)] flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onPlaySession(generated)}
                      className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-full bg-[#3E5C4E] hover:bg-[#334C40] text-[#F7F4EE] text-xs font-medium cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      沉浸播放
                    </button>
                    <button
                      type="button"
                      aria-label="收藏定制仪式"
                      onClick={() => onToggleFavorite(generated.id)}
                      className="w-10 h-10 rounded-full border border-[rgba(31,36,33,0.12)] flex items-center justify-center text-[#3E5C4E] hover:bg-[#E4ECE7] cursor-pointer"
                    >
                      <Bookmark
                        className="w-4 h-4"
                        fill={favorites.includes(generated.id) ? 'currentColor' : 'none'}
                      />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
