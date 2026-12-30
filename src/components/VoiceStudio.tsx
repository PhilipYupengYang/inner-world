import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Mic,
  Play,
  ShieldAlert,
  Sparkles,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import type { VoiceConsentRecord } from '../types/wellness';
import { soundscapeEngine } from '../audio/soundscapeEngine';

interface VoiceStudioProps {
  consent: VoiceConsentRecord;
  onUpdateConsent: (next: VoiceConsentRecord) => void;
  onRevoke: () => void;
}

const SAMPLE_READ_TEXT =
  '“缓缓吸气，听见窗外微风穿过竹叶。今天不必急着赶路，此刻已经足够安稳。”';

export function VoiceStudio({ consent, onUpdateConsent, onRevoke }: VoiceStudioProps) {
  const [checks, setChecks] = useState({
    selfOnly: consent.consentedSelfOnly,
    biometric: consent.consentedBiometricProcessing,
    noThirdParty: consent.consentedNoThirdParty,
    revocable: consent.consentedRevocable,
  });

  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [micMessage, setMicMessage] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<'authentic' | 'synthetic'>('authentic');
  const [calibrating, setCalibrating] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const recordSecondsRef = useRef<number>(0);

  const allChecked =
    checks.selfOnly && checks.biometric && checks.noThirdParty && checks.revocable;

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const stopRecordingInternal = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setRecording(false);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach((t) => t.stop());
    }
  };

  const handleStartMic = async () => {
    setMicMessage(null);
    if (!allChecked) return;

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setMicMessage('当前浏览器不支持麦克风录制，已为你提供“演示声样”体验完整流程。');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const nextUrl = URL.createObjectURL(blob);
        setAudioUrl((old) => {
          if (old) URL.revokeObjectURL(old);
          return nextUrl;
        });
        setCalibrating(true);
        window.setTimeout(() => {
          setCalibrating(false);
          onUpdateConsent({
            consentedSelfOnly: true,
            consentedBiometricProcessing: true,
            consentedNoThirdParty: true,
            consentedRevocable: true,
            recordedAt: new Date().toLocaleTimeString('zh-CN', {
              hour: '2-digit',
              minute: '2-digit',
            }),
            mode: 'real-mic',
            durationSec: Math.max(1, recordSecondsRef.current),
            status: 'calibrated',
            displayName: '我的本地原声',
          });
        }, 1200);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setRecordSeconds(0);
      recordSecondsRef.current = 0;
      timerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => {
          const next = s + 1;
          recordSecondsRef.current = next;
          if (s >= 9) {
            stopRecordingInternal();
            recordSecondsRef.current = 10;
            return 10;
          }
          return next;
        });
      }, 1000);
    } catch {
      setMicMessage('未获取到麦克风权限，可点击下方「使用演示声样体验」预览合规流程。');
    }
  };

  const handleUseDemoSample = () => {
    if (!allChecked) return;
    setCalibrating(true);
    setMicMessage(null);
    soundscapeEngine.playChime(0.35, 396);
    window.setTimeout(() => {
      setCalibrating(false);
      onUpdateConsent({
        consentedSelfOnly: true,
        consentedBiometricProcessing: true,
        consentedNoThirdParty: true,
        consentedRevocable: true,
        recordedAt: new Date().toLocaleTimeString('zh-CN', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        mode: 'demo-sample',
        durationSec: 8,
        status: 'calibrated',
        displayName: '演示授权声样',
      });
    }, 1000);
  };

  const handleRevoke = () => {
    stopRecordingInternal();
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    setChecks({
      selfOnly: false,
      biometric: false,
      noThirdParty: false,
      revocable: false,
    });
    setMicMessage('已撤销授权并立即销毁本地声样与状态记录。');
    onRevoke();
  };

  const handlePlayAuthentic = () => {
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      void audio.play().catch(() => {});
    } else {
      soundscapeEngine.playChime(0.45, 324);
    }
  };

  const handlePlaySyntheticDemo = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(
          '这是一个 AI 合成引导示范。在正式版中，经你单独授权后，可以使用接近你本人的声线朗读定制静心脚本。'
        );
        u.lang = 'zh-CN';
        u.rate = 0.85;
        window.speechSynthesis.speak(u);
      } catch {
        soundscapeEngine.playChime(0.45, 432);
      }
    } else {
      soundscapeEngine.playChime(0.45, 432);
    }
  };

  return (
    <div className="space-y-5">
      <div className="editorial-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="font-serif-editorial text-xl text-[#1F2421]">我的声音实验室</h2>
            <p className="text-xs text-[#8B9189] mt-0.5">
              用自己最熟悉、最安心的声音，陪自己度过睡前与紧绷时刻
            </p>
          </div>
          <span className="text-[10px] px-2.5 py-1 rounded-full bg-[#F3EEE2] text-[#7D6336] border border-[#A68A56]/25">
            概念原型 · 声纹仅留本地
          </span>
        </div>

        {/* PIPL Consent Gate */}
        <div className="mt-4 p-4 rounded-2xl bg-[#F7F4EE] border border-[rgba(31,36,33,0.08)]">
          <div className="flex items-center gap-2 text-xs font-medium text-[#1F2421] mb-3">
            <ShieldAlert className="w-4 h-4 text-[#3E5C4E]" strokeWidth={1.6} />
            声纹生物识别单独同意书（依《个人信息保护法》设计）
          </div>

          <div className="space-y-2.5 text-xs text-[#5C635D]">
            {[
              { key: 'selfOnly' as const, text: '我确认录制的是本人声音，仅用于本人静心引导体验。' },
              {
                key: 'biometric' as const,
                text: '我单独同意处理此段声纹信息（本原型仅在浏览器内存演示，不上传服务器）。',
              },
              {
                key: 'noThirdParty' as const,
                text: '我承诺绝不录制、复刻明星或任何未获授权的第三方声音。',
              },
              {
                key: 'revocable' as const,
                text: '我知晓所有合成音频均将带有显式 AI 标识，且我可随时一键撤回并销毁声纹。',
              },
            ].map((item) => (
              <label key={item.key} className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checks[item.key]}
                  onChange={(e) =>
                    setChecks((prev) => ({ ...prev, [item.key]: e.target.checked }))
                  }
                  className="mt-0.5 accent-[#3E5C4E] w-4 h-4 rounded cursor-pointer"
                />
                <span className="leading-relaxed">{item.text}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Reading Prompt */}
        <div className="mt-5 p-4 rounded-2xl bg-[#FDFBF7] border border-dashed border-[#3E5C4E]/30 text-center">
          <div className="text-[10px] tracking-widest text-[#8B9189] mb-1.5">
            建议朗读 · 约 5–10 秒
          </div>
          <p className="font-serif-editorial text-[15px] text-[#1F2421] leading-relaxed">
            {SAMPLE_READ_TEXT}
          </p>
        </div>

        {/* Recording Controls */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {!recording ? (
            <button
              type="button"
              disabled={!allChecked || calibrating}
              onClick={() => void handleStartMic()}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#3E5C4E] hover:bg-[#334C40] disabled:bg-[#8B9189]/40 text-[#F7F4EE] text-xs font-medium transition-colors ${
                !allChecked || calibrating ? 'cursor-not-allowed' : 'cursor-pointer'
              }`}
            >
              <Mic className="w-4 h-4" />
              {allChecked ? '开始录制本人原声' : '请先勾选上方四项单独同意'}
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRecordingInternal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#B37D5B] text-[#F7F4EE] text-xs font-medium cursor-pointer"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              停止录制（{recordSeconds}s / 10s）
            </button>
          )}

          <button
            type="button"
            disabled={!allChecked || recording || calibrating}
            onClick={handleUseDemoSample}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#EFEAE0] hover:bg-[#E5DFD2] disabled:opacity-45 text-[#1F2421] text-xs transition-colors ${
              !allChecked || recording || calibrating ? 'cursor-not-allowed' : 'cursor-pointer'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#3E5C4E]" />
            使用演示声样体验
          </button>
        </div>

        {recording && (
          <div className="mt-4 flex items-center gap-1.5 h-6 px-2">
            {Array.from({ length: 16 }).map((_, i) => (
              <span
                key={i}
                className="w-1 bg-[#B37D5B] rounded-full animate-wave-bar"
                style={{
                  height: `${12 + (i % 4) * 4}px`,
                  animationDelay: `${i * 0.08}s`,
                }}
              />
            ))}
            <span className="text-[11px] text-[#B37D5B] ml-2">正在采集本地原声...</span>
          </div>
        )}

        {calibrating && (
          <div className="mt-4 text-xs text-[#3E5C4E] flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#3E5C4E] animate-ping" />
            正在本地模拟声样校准（未上传任何音频）...
          </div>
        )}

        {micMessage && (
          <div className="mt-4 text-xs text-[#B37D5B] bg-[#F3E9E2] px-3.5 py-2.5 rounded-xl">
            {micMessage}
          </div>
        )}
      </div>

      {/* Calibrated State + Authentic vs Synthetic Distinction */}
      {consent.status === 'calibrated' && (
        <div className="editorial-card p-5 sm:p-6 animate-fade-up">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-[#3E5C4E] shrink-0" strokeWidth={1.7} />
              <div>
                <div className="text-sm font-medium text-[#1F2421]">
                  {consent.displayName ?? '授权声样已就绪'}
                </div>
                <div className="text-[11px] text-[#8B9189]">
                  {consent.mode === 'real-mic' ? '来源：本地麦克风真实录制' : '来源：前端演示声样'} ·{' '}
                  {consent.durationSec ?? 8}s · {consent.recordedAt}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRevoke}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] text-[#B37D5B] hover:bg-[#F3E9E2] border border-[#B37D5B]/25 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              撤回并销毁
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-5 p-1 rounded-full bg-[#F7F4EE] border border-[rgba(31,36,33,0.06)]">
            <button
              type="button"
              onClick={() => setPreviewMode('authentic')}
              className={`py-2 rounded-full text-xs transition-all cursor-pointer ${
                previewMode === 'authentic'
                  ? 'bg-[#FDFBF7] text-[#1F2421] font-medium shadow-xs'
                  : 'text-[#8B9189]'
              }`}
            >
              本人原声片段
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('synthetic')}
              className={`py-2 rounded-full text-xs transition-all cursor-pointer ${
                previewMode === 'synthetic'
                  ? 'bg-[#FDFBF7] text-[#1F2421] font-medium shadow-xs'
                  : 'text-[#8B9189]'
              }`}
            >
              AI 合成示范（显式标识）
            </button>
          </div>

          <div className="mt-4 p-4 rounded-2xl bg-[#F7F4EE] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-[#3E5C4E]" />
                <span className="text-xs font-medium text-[#1F2421]">
                  {previewMode === 'authentic'
                    ? '真实原声 · 未经 AI 合成'
                    : 'AI 合成音频示范 · GB 45438-2025 显式标识'}
                </span>
              </div>
              <p className="text-[11px] text-[#8B9189] mt-1">
                {previewMode === 'authentic'
                  ? '正式版将支持保存原声备忘录，无需声音克隆也能听见自己的鼓励。'
                  : '正式版可接入火山引擎 Seed TTS / MiniMax 语音合成（需通过备案与实名核验）。'}
              </p>
            </div>
            <button
              type="button"
              onClick={previewMode === 'authentic' ? handlePlayAuthentic : handlePlaySyntheticDemo}
              className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#3E5C4E] text-[#F7F4EE] text-xs font-medium cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              试听
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
