import { useEffect, useState } from 'react';
import { Check, Copy, History, MessageSquareHeart, X } from 'lucide-react';
import type { FeedbackEntry } from '../types/wellness';
import { copyTextReliably } from '../utils/clipboard';

interface FeedbackModalProps {
  isOpen: boolean;
  previousFeedbacks?: FeedbackEntry[];
  onClose: () => void;
  onSubmit: (entry: FeedbackEntry) => void;
}

const FEATURES = [
  '首页与呼吸练习',
  'AI 定制静心脚本',
  '我的声音实验室',
  '静心音库与声景',
  '东方雅集与器物志',
  '透明会员定价',
];

function formatFeedbackMarkdown(entry: FeedbackEntry): string {
  return [
    `# 心境 · Inner World 内测反馈`,
    `- 提交时间：${entry.submittedAt}`,
    `- 第一印象：${entry.firstImpression}/5`,
    `- 视觉审美：${entry.visualDesign}/5`,
    `- 导航清晰度：${entry.navigationEase}/5`,
    `- 最吸引我的功能：${entry.mostInteresting}`,
    `- 最不需要/最弱的功能：${entry.leastUseful}`,
    `- 是否愿意反复打开：${entry.repeatUsage}`,
    `- 付费意愿：${entry.willingnessToPay}`,
    `- 最想改的地方：${entry.changeSuggestion || '（未填）'}`,
    `- 希望它未来还能做什么：${entry.wishList || '（未填）'}`,
  ].join('\n');
}

export function FeedbackModal({
  isOpen,
  previousFeedbacks = [],
  onClose,
  onSubmit,
}: FeedbackModalProps) {
  const [firstImpression, setFirstImpression] = useState(0);
  const [visualDesign, setVisualDesign] = useState(0);
  const [navigationEase, setNavigationEase] = useState(0);
  const [mostInteresting, setMostInteresting] = useState('');
  const [leastUseful, setLeastUseful] = useState('暂无明显无用模块');
  const [repeatUsage, setRepeatUsage] = useState('');
  const [willingnessToPay, setWillingnessToPay] = useState('');
  const [changeSuggestion, setChangeSuggestion] = useState('');
  const [wishList, setWishList] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const [submittedMarkdown, setSubmittedMarkdown] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  const handleResetAndClose = () => {
    setSubmittedMarkdown(null);
    setCopyStatus('idle');
    setValidationError(null);
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleResetAndClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!isOpen) return null;

  const isComplete =
    firstImpression > 0 &&
    visualDesign > 0 &&
    navigationEase > 0 &&
    mostInteresting !== '' &&
    repeatUsage !== '' &&
    willingnessToPay !== '';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isComplete) {
      setValidationError('请先完成上方三项评分及必填下拉选择，以确保数据真实有效。');
      return;
    }

    setValidationError(null);
    const entry: FeedbackEntry = {
      id: `fb-${Date.now().toString(36)}`,
      submittedAt: new Date().toLocaleString('zh-CN'),
      firstImpression,
      visualDesign,
      navigationEase,
      mostInteresting,
      leastUseful,
      repeatUsage,
      willingnessToPay,
      changeSuggestion: changeSuggestion.trim(),
      wishList: wishList.trim(),
    };
    onSubmit(entry);
    setSubmittedMarkdown(formatFeedbackMarkdown(entry));
    setCopyStatus('idle');
  };

  const handleCopy = async () => {
    if (!submittedMarkdown) return;
    const ok = await copyTextReliably(submittedMarkdown);
    setCopyStatus(ok ? 'copied' : 'failed');
    if (ok) {
      window.setTimeout(() => setCopyStatus('idle'), 2400);
    }
  };

  const handleViewPrevious = () => {
    const latest = previousFeedbacks[0];
    if (!latest) return;
    setSubmittedMarkdown(formatFeedbackMarkdown(latest));
    setCopyStatus('idle');
    setValidationError(null);
  };

  const ScoreRow = ({
    label,
    value,
    onChange,
  }: {
    label: string;
    value: number;
    onChange: (n: number) => void;
  }) => (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs text-[#1F2421]">
        {label}
        {value === 0 && <span className="text-[#B37D5B] ml-1">*</span>}
      </span>
      <div className="flex items-center gap-1.5" role="group" aria-label={label}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`${label} ${n} 分`}
            aria-pressed={value === n}
            onClick={() => onChange(n)}
            className={`w-7 h-7 rounded-full text-xs transition-all cursor-pointer ${
              value >= n
                ? 'bg-[#3E5C4E] text-[#F7F4EE]'
                : 'bg-[#EFEAE0] text-[#8B9189] hover:bg-[#E4DFD4]'
            }`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-[#161C1B]/50 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
    >
      <div className="w-full max-w-lg max-h-[88vh] overflow-y-auto bg-[#F7F4EE] rounded-[28px] border border-[rgba(31,36,33,0.1)] shadow-2xl animate-fade-up">
        <div className="sticky top-0 z-10 bg-[#F7F4EE]/95 backdrop-blur-sm px-6 pt-5 pb-3 border-b border-[rgba(31,36,33,0.06)] flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-[#3E5C4E] text-xs font-medium mb-1">
              <MessageSquareHeart className="w-4 h-4" />
              好友内测 · 60 秒真实反馈
            </div>
            <h2
              id="feedback-modal-title"
              className="font-serif-editorial text-xl sm:text-2xl text-[#1F2421]"
            >
              请告诉我们最真实的感受
            </h2>
            <p className="text-[11px] text-[#8B9189] mt-0.5">
              批评最有价值；请勿填写任何敏感个人健康或隐私信息。
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="关闭反馈表"
            className="w-8 h-8 rounded-full bg-[#EFEAE0] hover:bg-[#E4DFD4] flex items-center justify-center text-[#5C635D] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-5">
          {submittedMarkdown ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#E4ECE7] text-xs text-[#1F2421] leading-relaxed">
                非常感谢！反馈<strong>仅保存在你的浏览器本地</strong>（当前原型尚无云端后端）。请点击下方按钮复制整理好的文本，直接粘贴发到创始人微信。
              </div>

              {copyStatus === 'failed' ? (
                <div className="space-y-2">
                  <p className="text-[11px] text-[#B37D5B]">
                    当前浏览器限制自动复制，请轻点下方文本框全选并手动复制：
                  </p>
                  <textarea
                    readOnly
                    rows={10}
                    value={submittedMarkdown}
                    onFocus={(e) => e.currentTarget.select()}
                    className="w-full p-3.5 rounded-2xl bg-[#FDFBF7] border border-[#B37D5B]/40 text-[11px] text-[#1F2421] leading-relaxed focus:outline-none"
                  />
                </div>
              ) : (
                <pre className="p-4 rounded-2xl bg-[#FDFBF7] border border-[rgba(31,36,33,0.08)] text-[11px] text-[#5C635D] whitespace-pre-wrap font-sans leading-relaxed select-all">
                  {submittedMarkdown}
                </pre>
              )}

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="flex-1 py-2.5 rounded-full bg-[#3E5C4E] hover:bg-[#334C40] text-[#F7F4EE] text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copyStatus === 'copied' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copyStatus === 'copied' ? '已复制，可粘贴发送' : '一键复制反馈内容'}
                </button>
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="px-5 py-2.5 rounded-full bg-[#EFEAE0] text-[#1F2421] text-xs cursor-pointer"
                >
                  完成
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {previousFeedbacks.length > 0 && (
                <button
                  type="button"
                  onClick={handleViewPrevious}
                  className="w-full py-2 px-3 rounded-xl bg-[#EFEAE0]/80 hover:bg-[#E4DFD4] text-[11px] text-[#3E5C4E] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <History className="w-3.5 h-3.5" />
                  查看我上次提交的反馈并复制（共 {previousFeedbacks.length} 份）
                </button>
              )}

              <div className="p-4 rounded-2xl bg-[#FDFBF7] border border-[rgba(31,36,33,0.08)] space-y-3">
                <ScoreRow label="第一印象分" value={firstImpression} onChange={setFirstImpression} />
                <ScoreRow label="视觉与气质审美" value={visualDesign} onChange={setVisualDesign} />
                <ScoreRow label="页面易用与清晰度" value={navigationEase} onChange={setNavigationEase} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1.5">
                  <span className="text-xs text-[#1F2421] block">
                    最吸引你的功能 <span className="text-[#B37D5B]">*</span>
                  </span>
                  <select
                    value={mostInteresting}
                    onChange={(e) => setMostInteresting(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[rgba(31,36,33,0.1)] text-xs text-[#1F2421]"
                  >
                    <option value="">请选择...</option>
                    {FEATURES.map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1.5">
                  <span className="text-xs text-[#1F2421] block">你觉得最弱/最不需要的</span>
                  <select
                    value={leastUseful}
                    onChange={(e) => setLeastUseful(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[rgba(31,36,33,0.1)] text-xs text-[#1F2421]"
                  >
                    <option value="暂无明显无用模块">暂无明显无用模块</option>
                    {FEATURES.map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1.5">
                  <span className="text-xs text-[#1F2421] block">
                    你会反复打开吗？ <span className="text-[#B37D5B]">*</span>
                  </span>
                  <select
                    value={repeatUsage}
                    onChange={(e) => setRepeatUsage(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[rgba(31,36,33,0.1)] text-xs text-[#1F2421]"
                  >
                    <option value="">请选择...</option>
                    <option value="每天睡前或午休会用">每天睡前或午休会用</option>
                    <option value="一周 2–3 次">一周 2–3 次</option>
                    <option value="偶尔压力大时打开">偶尔压力大时打开</option>
                    <option value="不太会反复打开">不太会反复打开</option>
                  </select>
                </label>

                <label className="space-y-1.5">
                  <span className="text-xs text-[#1F2421] block">
                    你的真实付费意愿 <span className="text-[#B37D5B]">*</span>
                  </span>
                  <select
                    value={willingnessToPay}
                    onChange={(e) => setWillingnessToPay(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[rgba(31,36,33,0.1)] text-xs text-[#1F2421]"
                  >
                    <option value="">请选择...</option>
                    <option value="只用免费版">只用免费版</option>
                    <option value="愿意试试 ¥19–28/月">愿意试试 ¥19–28/月</option>
                    <option value="愿意买 ¥198/年含实体香礼">愿意买 ¥198/年含实体香礼</option>
                    <option value="更愿意单独买香薰/茶器等实物">更愿意单独买香薰/茶器等实物</option>
                  </select>
                </label>
              </div>

              <label className="space-y-1.5 block">
                <span className="text-xs text-[#1F2421] block">如果只能改一处，你会先改什么？</span>
                <textarea
                  rows={2}
                  value={changeSuggestion}
                  onChange={(e) => setChangeSuggestion(e.target.value)}
                  placeholder="例如：希望增加更多真实人声、或把页面做得更简短..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDFBF7] border border-[rgba(31,36,33,0.1)] text-xs text-[#1F2421] placeholder:text-[#8B9189] focus:outline-none focus:border-[#3E5C4E]"
                />
              </label>

              <label className="space-y-1.5 block">
                <span className="text-xs text-[#1F2421] block">你希望它未来还能做到什么？</span>
                <textarea
                  rows={2}
                  value={wishList}
                  onChange={(e) => setWishList(e.target.value)}
                  placeholder="例如：微信小程序直接听、搭配实体香薰定时提醒..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDFBF7] border border-[rgba(31,36,33,0.1)] text-xs text-[#1F2421] placeholder:text-[#8B9189] focus:outline-none focus:border-[#3E5C4E]"
                />
              </label>

              {validationError && (
                <p className="text-xs text-[#B37D5B] bg-[#F3E9E2] px-3.5 py-2 rounded-xl">
                  {validationError}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#3E5C4E] hover:bg-[#334C40] text-[#F7F4EE] text-xs font-medium cursor-pointer transition-colors"
              >
                生成并保存我的反馈
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
