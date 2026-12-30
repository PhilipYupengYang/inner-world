import { Compass, Headphones, Home, MessageSquareHeart, Sparkles, User, Leaf } from 'lucide-react';
import type { NavTab } from '../types/wellness';

interface NavigationProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenFeedback: () => void;
  simulatedPlus: boolean;
}

const NAV_ITEMS: { key: NavTab; label: string; shortLabel: string; icon: typeof Home }[] = [
  { key: 'today', label: '今日心境', shortLabel: '今日', icon: Home },
  { key: 'studio', label: '定制与声音', shortLabel: '定制', icon: Sparkles },
  { key: 'library', label: '静心音库', shortLabel: '聆听', icon: Headphones },
  { key: 'culture', label: '东方雅集', shortLabel: '雅集', icon: Compass },
  { key: 'profile', label: '我的空间', shortLabel: '我的', icon: User },
];

export function Navigation({
  activeTab,
  onSelectTab,
  onOpenFeedback,
  simulatedPlus,
}: NavigationProps) {
  return (
    <>
      {/* Desktop left editorial rail */}
      <aside className="hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:flex-col lg:justify-between bg-[#F3EFE7] border-r border-[rgba(31,36,33,0.08)] px-6 py-8 z-30">
        <div>
          <button
            type="button"
            onClick={() => onSelectTab('today')}
            className="flex items-center gap-3 text-left group cursor-pointer mb-10"
          >
            <div className="w-10 h-10 rounded-full bg-[#3E5C4E] text-[#F7F4EE] flex items-center justify-center shadow-sm transition-transform group-hover:scale-105">
              <Leaf className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <div>
              <div className="font-serif-editorial text-lg font-medium text-[#1F2421] leading-tight">
                心境
              </div>
              <div className="text-[11px] tracking-[0.22em] text-[#8B9189] uppercase mt-0.5">
                Inner World
              </div>
            </div>
          </button>

          <nav className="space-y-1.5" aria-label="主导航">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onSelectTab(item.key)}
                  className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#FDFBF7] text-[#1F2421] font-medium shadow-[0_1px_8px_-3px_rgba(31,36,33,0.1)] border border-[rgba(31,36,33,0.06)]'
                      : 'text-[#5C635D] hover:text-[#1F2421] hover:bg-[#EAE4D9]/60'
                  }`}
                >
                  <Icon
                    className={`w-[18px] h-[18px] ${isActive ? 'text-[#3E5C4E]' : 'text-[#8B9189]'}`}
                    strokeWidth={1.6}
                  />
                  <span>{item.label}</span>
                  {item.key === 'profile' && simulatedPlus && (
                    <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full bg-[#E4ECE7] text-[#3E5C4E]">
                      Plus 演示
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3">
          <div className="p-3.5 rounded-2xl bg-[#EAE4D9]/65 border border-[rgba(31,36,33,0.06)]">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#3E5C4E] mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#3E5C4E]" />
              可分享原型体验版
            </div>
            <p className="text-[11px] leading-relaxed text-[#5C635D]">
              AI 定制、声音复刻与支付为前端演示流程，自然声景为实时合成音频，不收集敏感隐私。
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenFeedback}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#3E5C4E] hover:bg-[#334C40] text-[#F7F4EE] text-xs font-medium tracking-wide transition-colors cursor-pointer shadow-sm"
          >
            <MessageSquareHeart className="w-3.5 h-3.5" strokeWidth={1.8} />
            提交好友内测反馈
          </button>
        </div>
      </aside>

      {/* Mobile bottom tab bar */}
      <nav
        aria-label="移动端主导航"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FDFBF7]/92 backdrop-blur-md border-t border-[rgba(31,36,33,0.08)] safe-pb"
      >
        <div className="grid grid-cols-5 h-14 max-w-md mx-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelectTab(item.key)}
                className="flex flex-col items-center justify-center gap-0.5 cursor-pointer relative"
              >
                {isActive && (
                  <span className="absolute top-0 w-7 h-[2px] rounded-full bg-[#3E5C4E]" />
                )}
                <Icon
                  className={`w-[19px] h-[19px] transition-colors ${
                    isActive ? 'text-[#3E5C4E]' : 'text-[#8B9189]'
                  }`}
                  strokeWidth={isActive ? 2 : 1.5}
                />
                <span
                  className={`text-[10px] tracking-wide transition-colors ${
                    isActive ? 'text-[#1F2421] font-medium' : 'text-[#8B9189]'
                  }`}
                >
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
