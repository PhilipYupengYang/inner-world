import {
  Check,
  MessageSquareHeart,
  RefreshCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  NON_MEDICAL_NOTICE,
  type ListeningRecord,
  type UserPreferences,
} from '../types/wellness';

interface ProfileViewProps {
  prefs: UserPreferences;
  favoritesCount: number;
  history: ListeningRecord[];
  wishlistCount: number;
  feedbackCount: number;
  onToggleSimulatedPlus: () => void;
  onReopenOnboarding: () => void;
  onOpenFeedback: () => void;
  onClearAllData: () => void;
}

const PLANS = [
  {
    key: 'free',
    name: '留白免费版',
    price: '¥0',
    period: '永久免费',
    highlight: '基础静心与声景不设陷阱',
    perks: ['全部基础自然声景无限听', '每日片刻吐纳呼吸练习', '核心晨起与睡前冥想', '微光墙同频阅读与留言'],
  },
  {
    key: 'monthly',
    name: '心境 Plus · 月度',
    price: '¥28',
    period: '/ 月（无默认自动续费）',
    highlight: '灵活轻尝鲜 · 随时停止',
    perks: ['解锁全部东方美学与助眠长课', 'AI 个性化脚本不限次数编排', '个人原声备忘与声音实验优先体验', '线下城市雅集早鸟资格'],
  },
  {
    key: 'annual',
    name: '心境 Plus · 年度礼遇',
    price: '¥198',
    period: '/ 年（折合 ¥16.5/月）',
    highlight: '最受欢迎 · 含实体香礼概念',
    perks: ['包含月度会员全部权益', '赠「山涧雪松线香」体验装（概念）', '年度情绪天气与安静时长手账', '新器物志首批内测与专属礼遇'],
  },
];

export function ProfileView({
  prefs,
  favoritesCount,
  history,
  wishlistCount,
  feedbackCount,
  onToggleSimulatedPlus,
  onReopenOnboarding,
  onOpenFeedback,
  onClearAllData,
}: ProfileViewProps) {
  const totalMinutes = history.reduce((acc, r) => acc + r.durationMinutes, 0);

  return (
    <div className="space-y-6 animate-fade-up">
      <header>
        <div className="text-[11px] tracking-[0.14em] text-[#8B9189] mb-1.5">
          个人静室 · 透明定价与合规
        </div>
        <h1 className="font-serif-editorial text-[28px] sm:text-[32px] font-normal text-[#1F2421]">
          我的空间
        </h1>
      </header>

      {/* Calm stats — no stressful streak counters */}
      <section className="grid grid-cols-3 gap-3">
        <div className="editorial-card p-4 text-center">
          <div className="font-serif-editorial text-2xl text-[#1F2421]">{totalMinutes}</div>
          <div className="text-[11px] text-[#8B9189] mt-1">累计静心分钟</div>
        </div>
        <div className="editorial-card p-4 text-center">
          <div className="font-serif-editorial text-2xl text-[#1F2421]">{favoritesCount}</div>
          <div className="text-[11px] text-[#8B9189] mt-1">收藏的仪式</div>
        </div>
        <div className="editorial-card p-4 text-center">
          <div className="font-serif-editorial text-2xl text-[#1F2421]">{wishlistCount}</div>
          <div className="text-[11px] text-[#8B9189] mt-1">器物心愿单</div>
        </div>
      </section>

      {/* Transparent Membership Preview */}
      <section id="membership-section" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-serif-editorial text-2xl text-[#1F2421]">
              心境 Plus · 反套路透明定价
            </h2>
            <p className="text-xs text-[#5C635D] mt-1">
              拒绝隐蔽自动续费与基础功能锁死。下方为商业模式概念预览，不产生任何真实扣费。
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleSimulatedPlus}
            className={`shrink-0 px-4 py-2 rounded-full text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              prefs.simulatedPlus
                ? 'bg-[#E4ECE7] text-[#3E5C4E] border border-[#3E5C4E]/35'
                : 'bg-[#3E5C4E] text-[#F7F4EE]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {prefs.simulatedPlus ? 'Plus 体验已开启（点此切回免费版）' : '免费模拟开启 Plus 体验'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PLANS.map((plan) => {
            const isAnnual = plan.key === 'annual';
            return (
              <div
                key={plan.key}
                className={`editorial-card p-5 flex flex-col justify-between ${
                  isAnnual ? 'ring-1 ring-[#3E5C4E]/40 bg-[#FDFBF7]' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-serif-editorial text-lg text-[#1F2421]">{plan.name}</h3>
                    {isAnnual && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#E4ECE7] text-[#3E5C4E]">
                        推荐
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="font-serif-editorial text-2xl text-[#1F2421]">
                      {plan.price}
                    </span>
                    <span className="text-[11px] text-[#8B9189]">{plan.period}</span>
                  </div>
                  <p className="text-[11px] text-[#3E5C4E] mt-1">{plan.highlight}</p>

                  <ul className="mt-4 space-y-2 text-xs text-[#5C635D]">
                    {plan.perks.map((perk) => (
                      <li key={perk} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[#3E5C4E] shrink-0 mt-0.5" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 pt-3 border-t border-[rgba(31,36,33,0.06)] text-[10px] text-[#8B9189] text-center">
                  概念预览 · 暂未接入微信/支付宝真实扣款
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Friend Feedback Card */}
      <section className="editorial-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#E4ECE7]/55">
        <div>
          <h3 className="font-serif-editorial text-lg text-[#1F2421]">
            邀请你成为首批体验官
          </h3>
          <p className="text-xs text-[#5C635D] mt-1 leading-relaxed">
            你的 60 秒真实感受（无论好坏），将直接决定「心境」下一轮的产品取舍。
            {feedbackCount > 0 ? `（你已记录 ${feedbackCount} 份反馈）` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenFeedback}
          className="shrink-0 px-5 py-2.5 rounded-full bg-[#3E5C4E] hover:bg-[#334C40] text-[#F7F4EE] text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <MessageSquareHeart className="w-4 h-4" />
          填写内测反馈表
        </button>
      </section>

      {/* Compliance & Transparency Center */}
      <section className="editorial-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-medium text-[#1F2421]">
          <ShieldCheck className="w-4 h-4 text-[#3E5C4E]" strokeWidth={1.7} />
          合规、隐私与原型透明说明
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-[#5C635D] leading-relaxed">
          <div className="p-3.5 rounded-2xl bg-[#F7F4EE]">
            <div className="font-medium text-[#1F2421] mb-1">真实运行的功能</div>
            <p>
              Web Audio API 立体声自然声景合成（竹雨/潮汐/雪松/铜钵）、呼吸节律练习、浏览器本地收藏/足迹/反馈存储、本地麦克风原声试录。
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#F7F4EE]">
            <div className="font-medium text-[#1F2421] mb-1">前端模拟演示的功能</div>
            <p>
              AI 定制冥想脚本（组合引擎演示）、声音复刻校准流程、会员订阅切换、器物志心愿单、线下雅集预约与在线同频人数。
            </p>
          </div>
        </div>

        <p className="text-[11px] text-[#8B9189] leading-relaxed">
          • <strong>AI 标识：</strong>依《人工智能生成合成内容标识办法》（GB 45438-2025），所有 AI 编排或合成示例均带有显式标识。<br />
          • <strong>医疗边界：</strong>{NON_MEDICAL_NOTICE}
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[rgba(31,36,33,0.06)]">
          <button
            type="button"
            onClick={onReopenOnboarding}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#EFEAE0] hover:bg-[#E5DFD2] text-xs text-[#1F2421] cursor-pointer"
          >
            <RefreshCcw className="w-3.5 h-3.5" />
            重新查看欢迎引导
          </button>
          <button
            type="button"
            onClick={onClearAllData}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FDFBF7] border border-[#B37D5B]/30 text-xs text-[#B37D5B] hover:bg-[#F3E9E2] cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            清空所有本地数据
          </button>
        </div>
      </section>
    </div>
  );
}
