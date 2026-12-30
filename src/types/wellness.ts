export type NavTab = 'today' | 'studio' | 'library' | 'culture' | 'profile';

export type MoodKey =
  | 'anxious'
  | 'tired'
  | 'scattered'
  | 'calm'
  | 'nostalgic'
  | 'sleepless';

export type WellnessCategory =
  | '正念冥想'
  | '深度助眠'
  | '呼吸解压'
  | '自然声景'
  | '东方文化'
  | '个人成长';

export type GuidanceStyle = '诗意东方' | '温和正念' | '极简留白' | '身体扫描';

export type SoundscapePreset =
  | 'bamboo-rain'
  | 'cedar-incense'
  | 'twilight-tide'
  | 'singing-bowl'
  | 'silent';

export interface ScriptCue {
  /** Offset in seconds from session start */
  atSeconds: number;
  label: string;
  text: string;
}

export interface RitualSession {
  id: string;
  title: string;
  subtitle: string;
  category: WellnessCategory;
  durationMinutes: number;
  durationSeconds: number;
  soundscape: SoundscapePreset;
  image: string;
  isPremium: boolean;
  isAIGenerated: boolean;
  aiDisclosureLabel?: string;
  tags: string[];
  guideName: string;
  closingQuote: string;
  scriptCues: ScriptCue[];
  recommendedMoods: MoodKey[];
}

export interface GeneratedRitualRequest {
  mood: MoodKey;
  scene: string;
  durationMinutes: 3 | 5 | 10;
  style: GuidanceStyle;
  soundscape: SoundscapePreset;
  intention?: string;
  usePersonalVoice?: boolean;
}

export interface CulturalEssay {
  id: string;
  title: string;
  subtitle: string;
  solarTerm: string;
  readMinutes: number;
  image: string;
  excerpt: string;
  paragraphs: string[];
  pairedSessionId: string;
}

export interface CulturalObject {
  id: string;
  name: string;
  category: string;
  priceYuan: number;
  spec: string;
  story: string;
  notes: string;
  image: string;
  statusLabel: string;
}

export interface SalonEvent {
  id: string;
  title: string;
  city: string;
  dateLabel: string;
  venue: string;
  spotsLabel: string;
  feeLabel: string;
  description: string;
  image: string;
}

export interface CoPresenceNote {
  id: string;
  text: string;
  city: string;
  timeLabel: string;
  moodLabel: string;
}

export interface VoiceConsentRecord {
  consentedSelfOnly: boolean;
  consentedBiometricProcessing: boolean;
  consentedNoThirdParty: boolean;
  consentedRevocable: boolean;
  recordedAt?: string;
  mode: 'none' | 'real-mic' | 'demo-sample';
  durationSec?: number;
  status: 'idle' | 'ready' | 'calibrated';
  displayName?: string;
}

export interface UserPreferences {
  onboardingCompleted: boolean;
  primaryGoals: string[];
  preferredDuration: 3 | 5 | 10;
  preferredStyle: GuidanceStyle;
  preferredSoundscape: SoundscapePreset;
  enableVoiceGuide: boolean;
  lastMood?: MoodKey;
  lastMoodDate?: string;
  simulatedPlus: boolean;
}

export interface ListeningRecord {
  sessionId: string;
  title: string;
  category: WellnessCategory;
  durationMinutes: number;
  completedAt: string;
  isAIGenerated: boolean;
}

export interface FeedbackEntry {
  id: string;
  submittedAt: string;
  firstImpression: number;
  visualDesign: number;
  navigationEase: number;
  mostInteresting: string;
  leastUseful: string;
  repeatUsage: string;
  willingnessToPay: string;
  changeSuggestion: string;
  wishList: string;
}

export const MOOD_OPTIONS: {
  key: MoodKey;
  label: string;
  poetic: string;
  color: string;
}[] = [
  { key: 'anxious', label: '思绪绷紧', poetic: '松一松肩头', color: '#B37D5B' },
  { key: 'tired', label: '有些疲惫', poetic: '歇一盏茶时', color: '#8A7E6B' },
  { key: 'scattered', label: '注意力散', poetic: '收拢到呼吸', color: '#6E7F72' },
  { key: 'calm', label: '安静澄明', poetic: '守住此刻微光', color: '#3E5C4E' },
  { key: 'nostalgic', label: '微有怅惘', poetic: '允许情绪流经', color: '#7D7482' },
  { key: 'sleepless', label: '难以入眠', poetic: '沉入夜色深湖', color: '#4A5D6A' },
];

export const SOUNDSCAPE_LABELS: Record<
  SoundscapePreset,
  { name: string; desc: string }
> = {
  'bamboo-rain': { name: '竹窗疏雨', desc: '柔化粉噪雨声 · 微风摇叶' },
  'cedar-incense': { name: '雪松燃香', desc: '低频木质嗡鸣 · 远处微磬' },
  'twilight-tide': { name: '暮色潮汐', desc: '缓慢呼吸海浪 · 四拍起伏' },
  'singing-bowl': { name: '铜钵泛音', desc: '216/432Hz 和声共鸣' },
  silent: { name: '纯粹留白', desc: '仅保留起止磬声' },
};

export const AI_DISCLOSURE_LABEL = 'AI 编排内容 · 演示原型（GB 45438-2025 显式标识）';
export const NON_MEDICAL_NOTICE =
  '本内容仅供日常正念放松与生活美学参考，不构成医疗建议或心理疾病诊断。如持续感到严重困扰，请寻求专业医疗或心理援助。';
