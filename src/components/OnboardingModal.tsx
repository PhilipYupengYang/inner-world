import { useEffect, useState } from 'react';
import { ArrowRight, Check, Leaf, ShieldCheck, X } from 'lucide-react';
import {
  NON_MEDICAL_NOTICE,
  SOUNDSCAPE_LABELS,
  type SoundscapePreset,
  type UserPreferences,
} from '../types/wellness';

interface OnboardingModalProps {
  isOpen: boolean;
  initialPrefs: UserPreferences;
  onComplete: (prefs: UserPreferences) => void;
  onSkip: () => void;
}

const GOAL_OPTIONS = [
  '睡前更安静',
  '缓解日常紧绷',
  '专注与喘息',
  '东方生活仪式',
  '声音与自我陪伴',
  '温和自我觉察',
];

export function OnboardingModal({
  isOpen,
  initialPrefs,
  onComplete,
  onSkip,
}: OnboardingModalProps) {
  const [step, setStep] = useState(0);
  const [goals, setGoals] = useState<string[]>(initialPrefs.primaryGoals);
  const [duration, setDuration] = useState<3 | 5 | 10>(initialPrefs.preferredDuration);
  const [soundscape, setSoundscape] = useState<SoundscapePreset>(
    initialPrefs.preferredSoundscape
  );

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSkip();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onSkip]);

  if (!isOpen) return null;

  const toggleGoal = (goal: string) => {
    setGoals((prev) =>
      prev.includes(goal)
        ? prev.length > 1
          ? prev.filter((g) => g !== goal)
          : prev
        : [...prev, goal]
    );
  };

  const handleFinish = () => {
    onComplete({
      ...initialPrefs,
      onboardingCompleted: true,
      primaryGoals: goals,
      preferredDuration: duration,
      preferredSoundscape: soundscape,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#161C1B]/45 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="欢迎引导"
    >
      <div className="w-full max-w-md bg-[#F7F4EE] rounded-[28px] border border-[rgba(31,36,33,0.1)] shadow-2xl overflow-hidden animate-fade-up">
        <div className="flex items-center justify-between px-6 pt-5 pb-2">
          <div className="flex items-center gap-2 text-[#3E5C4E]">
            <Leaf className="w-4 h-4" strokeWidth={1.6} />
            <span className="font-serif-editorial text-sm tracking-widest">
              心境 · INNER WORLD
            </span>
          </div>
          <button
            type="button"
            onClick={onSkip}
            className="text-xs text-[#8B9189] hover:text-[#1F2421] flex items-center gap-1 cursor-pointer"
          >
            先逛逛
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Step progress dots */}
        <div className="flex items-center gap-1.5 px-6 pb-4">
          {[0, 1, 2].map((idx) => (
            <span
              key={idx}
              className={`h-1 rounded-full transition-all duration-300 ${
                idx === step ? 'w-7 bg-[#3E5C4E]' : idx < step ? 'w-3 bg-[#3E5C4E]/45' : 'w-3 bg-[#1F2421]/12'
              }`}
            />
          ))}
        </div>

        <div className="px-6 pb-6 min-h-[280px] flex flex-col justify-between">
          {step === 0 && (
            <div>
              <h2 className="font-serif-editorial text-2xl text-[#1F2421] leading-snug">
                你好，欢迎推开这扇安静的窗。
              </h2>
              <p className="text-sm text-[#5C635D] mt-2 leading-relaxed">
                在信息过剩的时代，你最希望「心境」陪伴你照顾哪一部分感受？
              </p>
              <div className="grid grid-cols-2 gap-2.5 mt-5">
                {GOAL_OPTIONS.map((goal) => {
                  const selected = goals.includes(goal);
                  return (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => toggleGoal(goal)}
                      className={`px-3.5 py-3 rounded-2xl text-xs text-left transition-all cursor-pointer border flex items-center justify-between ${
                        selected
                          ? 'bg-[#E4ECE7] border-[#3E5C4E]/35 text-[#1F2421] font-medium'
                          : 'bg-[#FDFBF7] border-[rgba(31,36,33,0.08)] text-[#5C635D] hover:border-[#3E5C4E]/25'
                      }`}
                    >
                      <span>{goal}</span>
                      {selected && <Check className="w-3.5 h-3.5 text-[#3E5C4E]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 className="font-serif-editorial text-2xl text-[#1F2421] leading-snug">
                挑选你偏爱的节奏与底噪
              </h2>
              <p className="text-sm text-[#5C635D] mt-2 leading-relaxed">
                每次只需几分钟，随时都可以在播放器里自由调节。
              </p>

              <div className="mt-5">
                <div className="text-xs text-[#8B9189] mb-2">日常仪式时长</div>
                <div className="grid grid-cols-3 gap-2.5">
                  {([3, 5, 10] as const).map((min) => (
                    <button
                      key={min}
                      type="button"
                      onClick={() => setDuration(min)}
                      className={`py-3 rounded-2xl border text-sm transition-all cursor-pointer ${
                        duration === min
                          ? 'bg-[#3E5C4E] border-[#3E5C4E] text-[#F7F4EE]'
                          : 'bg-[#FDFBF7] border-[rgba(31,36,33,0.08)] text-[#5C635D]'
                      }`}
                    >
                      {min} 分钟
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5">
                <div className="text-xs text-[#8B9189] mb-2">喜欢的自然声景</div>
                <div className="grid grid-cols-2 gap-2">
                  {(['bamboo-rain', 'cedar-incense', 'twilight-tide', 'singing-bowl'] as SoundscapePreset[]).map(
                    (preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setSoundscape(preset)}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                          soundscape === preset
                            ? 'bg-[#E4ECE7] border-[#3E5C4E]/40 text-[#1F2421]'
                            : 'bg-[#FDFBF7] border-[rgba(31,36,33,0.08)] text-[#5C635D]'
                        }`}
                      >
                        <div className="text-xs font-medium">{SOUNDSCAPE_LABELS[preset].name}</div>
                        <div className="text-[10px] text-[#8B9189] mt-0.5">
                          {SOUNDSCAPE_LABELS[preset].desc}
                        </div>
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <div className="w-10 h-10 rounded-full bg-[#E4ECE7] text-[#3E5C4E] flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" strokeWidth={1.6} />
              </div>
              <h2 className="font-serif-editorial text-2xl text-[#1F2421] leading-snug">
                透明、克制，没有套路
              </h2>
              <div className="mt-4 space-y-2.5 text-xs text-[#5C635D] leading-relaxed bg-[#FDFBF7] p-4 rounded-2xl border border-[rgba(31,36,33,0.08)]">
                <p>• <strong className="text-[#1F2421]">原型说明：</strong>本页面是可公开分享的内测原型。自然声景为实时合成音频；AI 定制脚本、声音复刻及会员订阅为前端模拟演示。</p>
                <p>• <strong className="text-[#1F2421]">隐私承诺：</strong>所有偏好与收藏仅保存在你的浏览器本地，不上传云端。</p>
                <p>• <strong className="text-[#1F2421]">安全边界：</strong>{NON_MEDICAL_NOTICE}</p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-6 mt-4 border-t border-[rgba(31,36,33,0.08)]">
            {step > 0 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="text-xs text-[#5C635D] hover:text-[#1F2421] cursor-pointer px-2 py-2"
              >
                返回上一步
              </button>
            ) : (
              <span className="text-[11px] text-[#8B9189]">全程无需注册或绑定支付</span>
            )}

            {step < 2 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#3E5C4E] hover:bg-[#334C40] text-[#F7F4EE] text-xs font-medium cursor-pointer transition-colors"
              >
                继续
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className="flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#3E5C4E] hover:bg-[#334C40] text-[#F7F4EE] text-xs font-medium cursor-pointer transition-colors"
              >
                进入今日心境
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
