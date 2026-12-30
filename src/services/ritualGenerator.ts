import {
  AI_DISCLOSURE_LABEL,
  type GeneratedRitualRequest,
  type GuidanceStyle,
  type MoodKey,
  type RitualSession,
  type ScriptCue,
} from '../types/wellness';
import { IMG_PATHS } from '../data/contentLibrary';

const MOOD_TITLES: Record<MoodKey, string[]> = {
  anxious: ['松开紧绷的一刻', '给焦躁留半步距离'],
  tired: ['歇一盏茶的力气', '晚风里的轻度修复'],
  scattered: ['收拢飘散的注意力', '重新回到当下坐标'],
  calm: ['守住此刻微光', '静夜里的清澈呼吸'],
  nostalgic: ['允许情绪如云流经', '雨窗边的温柔独处'],
  sleepless: ['沉入松林夜色', '放下一整天的未完待续'],
};

const MOOD_OPENINGS: Record<MoodKey, string> = {
  anxious: '你现在感到的紧绷，只是身体在替你提醒“需要停一停”。',
  tired: '这一整天的消耗已经够多了，此刻不需要再勉强自己振作。',
  scattered: '信息太多的时候，思绪飘散是很自然的事，我们慢慢把它唤回来。',
  calm: '难得拥有这样安静的片刻，不妨好好珍惜眼前这份清澈。',
  nostalgic: '有些情绪不必急着寻找答案，像听窗外的风一样听着它就好。',
  sleepless: '闭上眼后不必命令自己立刻睡着，只是安心躺进柔软的夜色里。',
};

const STYLE_VOICE: Record<
  GuidanceStyle,
  {
    breath: string;
    anchor: string;
    closing: string;
  }
> = {
  诗意东方: {
    breath: '吸气如饮清露，呼气似看薄雾缓缓漫过竹篱，不急不徐。',
    anchor: '想象案头一缕极淡的雪松烟丝，随心神安静下来，慢慢笔直升起。',
    closing: '愿这几分钟的留白，为你今日留下一寸温润的余韵。',
  },
  温和正念: {
    breath: '轻轻留意空气进出鼻翼的微凉温度，以及呼气时肩膀自然下沉的感觉。',
    anchor: '当念头再次飘来，只需在心里温和地标注“念头”，然后回到呼吸。',
    closing: '做得很好。带着这份对自己更宽松的态度，继续此刻的时光。',
  },
  极简留白: {
    breath: '吸气。停顿片刻。慢慢吐气。',
    anchor: '只需听着背景里的自然声响，什么也不必去抓紧。',
    closing: '安静结束。祝你此刻安好。',
  },
  身体扫描: {
    breath: '随着每一次呼气，让紧锁的眉心、下颚与肩胛骨一层层松开。',
    anchor: '把温热的注意力移向掌心与双脚，感受身体被地面或床榻稳稳托住。',
    closing: '谢谢你愿意花时间倾听身体的信号。此刻你很安全。',
  },
};

const MOOD_IMAGES: Record<MoodKey, string> = {
  anxious: IMG_PATHS.teaIncense,
  tired: IMG_PATHS.morningMist,
  scattered: IMG_PATHS.morningMist,
  calm: IMG_PATHS.lifestyleObjects,
  nostalgic: IMG_PATHS.teaIncense,
  sleepless: IMG_PATHS.moonWater,
};

const CLOSING_QUOTES: Record<MoodKey, string> = {
  anxious: '风暴不在呼吸里，回到一吸一呼，心就落回了地面。',
  tired: '休息不是偷懒，而是为了不弄丢自己。',
  scattered: '一次只做好眼前的这一口呼吸，便已足够。',
  calm: '越是安静的时刻，越能听见内心真正的声音。',
  nostalgic: '允许一切发生，也允许自己慢慢释怀。',
  sleepless: '把今天交给昨天，把安心留给今晚。',
};

/**
 * Pure client-side simulation of the AI personalization layer.
 * In production, this module swaps cleanly to a domestic CAC-filed LLM API
 * while preserving the exact RitualSession contract and explicit GB 45438-2025 disclosure label.
 */
export function generatePersonalizedRitual(
  req: GeneratedRitualRequest
): RitualSession {
  const durationSeconds = req.durationMinutes * 60;
  const titleChoices = MOOD_TITLES[req.mood];
  const sceneShort = req.scene.trim() || '安静独处';
  const title = `${sceneShort} · ${titleChoices[req.durationMinutes % titleChoices.length]}`;
  const styleVoice = STYLE_VOICE[req.style];
  const moodOpening = MOOD_OPENINGS[req.mood];

  const trimmedIntention = req.intention?.trim();
  const intentionLine = trimmedIntention
    ? `关于你此刻记下的「${trimmedIntention.slice(0, 48)}」，现在先轻轻把它放在手边，不必急着评判或解决。`
    : '你不需要此刻就找到所有答案，只需把这几分钟留给自己。';

  const baseCues: { ratio: number; label: string; text: string }[] = [
    {
      ratio: 0,
      label: '入静',
      text: `${moodOpening} ${req.usePersonalVoice ? '（演示：此处将在正式版中使用你授权的本人声音播报）' : ''}`,
    },
    {
      ratio: 0.2,
      label: '安放',
      text: intentionLine,
    },
    {
      ratio: 0.44,
      label: '吐纳',
      text: styleVoice.breath,
    },
    {
      ratio: 0.72,
      label: '锚定',
      text: styleVoice.anchor,
    },
  ];

  if (req.durationMinutes >= 10) {
    baseCues.splice(3, 0, {
      ratio: 0.58,
      label: '松弛',
      text: '放慢一点。留意周围最细微的声响，再把注意力收回到胸口温柔起伏的节奏。',
    });
  }

  baseCues.push({
    ratio: 0.92,
    label: '收束',
    text: styleVoice.closing,
  });

  const scriptCues: ScriptCue[] = baseCues.map((cue) => ({
    atSeconds: Math.round(cue.ratio * durationSeconds),
    label: cue.label,
    text: cue.text,
  }));

  const id = `ai-${req.mood}-${req.durationMinutes}-${Date.now().toString(36)}`;

  return {
    id,
    title,
    subtitle: `为你此刻在「${sceneShort}」的 ${req.durationMinutes} 分钟定制仪式 · ${req.style}`,
    category: req.mood === 'sleepless' ? '深度助眠' : '正念冥想',
    durationMinutes: req.durationMinutes,
    durationSeconds,
    soundscape: req.soundscape,
    image: MOOD_IMAGES[req.mood],
    isPremium: false,
    isAIGenerated: true,
    aiDisclosureLabel: AI_DISCLOSURE_LABEL,
    tags: ['AI 定制原型', req.style, `${req.durationMinutes} 分钟`],
    guideName: req.usePersonalVoice ? '本人声音（演示模式）' : '心境 AI 编排原型',
    closingQuote: CLOSING_QUOTES[req.mood],
    recommendedMoods: [req.mood],
    scriptCues,
  };
}
