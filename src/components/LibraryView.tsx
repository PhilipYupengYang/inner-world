import { useMemo, useState } from 'react';
import { Bookmark, Clock, History, Lock, Play } from 'lucide-react';
import {
  SOUNDSCAPE_LABELS,
  type ListeningRecord,
  type RitualSession,
  type WellnessCategory,
} from '../types/wellness';
import { CURATED_SESSIONS } from '../data/contentLibrary';

interface LibraryViewProps {
  customSessions: RitualSession[];
  favorites: string[];
  history: ListeningRecord[];
  simulatedPlus: boolean;
  onPlaySession: (session: RitualSession) => void;
  onToggleFavorite: (id: string) => void;
  onOpenMembership: () => void;
}

type FilterKey = '全部' | WellnessCategory | '收藏与足迹';

const FILTER_TABS: FilterKey[] = [
  '全部',
  '正念冥想',
  '深度助眠',
  '呼吸解压',
  '自然声景',
  '东方文化',
  '个人成长',
  '收藏与足迹',
];

export function LibraryView({
  customSessions,
  favorites,
  history,
  simulatedPlus,
  onPlaySession,
  onToggleFavorite,
  onOpenMembership,
}: LibraryViewProps) {
  const [filter, setFilter] = useState<FilterKey>('全部');

  const allSessions = useMemo(
    () => [...customSessions, ...CURATED_SESSIONS],
    [customSessions]
  );

  const filteredSessions = useMemo(() => {
    if (filter === '全部') return allSessions;
    if (filter === '收藏与足迹') {
      return allSessions.filter((s) => favorites.includes(s.id));
    }
    return allSessions.filter((s) => s.category === filter);
  }, [allSessions, filter, favorites]);

  const handleCardClick = (session: RitualSession) => {
    if (session.isPremium && !simulatedPlus) {
      onOpenMembership();
      return;
    }
    onPlaySession(session);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <header>
        <div className="text-[11px] tracking-[0.14em] text-[#8B9189] mb-1.5">
          原创策划 · 实时自然声景
        </div>
        <h1 className="font-serif-editorial text-[28px] sm:text-[32px] font-normal text-[#1F2421]">
          静心音库
        </h1>
        <p className="text-xs sm:text-sm text-[#5C635D] mt-1">
          每一段都保留了温和的留白与呼吸节奏，无盗版素材，无强迫消费弹窗。
        </p>
      </header>

      {/* Filter pills */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
        {FILTER_TABS.map((tab) => {
          const active = filter === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`shrink-0 px-3.5 py-2 rounded-full text-xs transition-all cursor-pointer border ${
                active
                  ? 'bg-[#3E5C4E] border-[#3E5C4E] text-[#F7F4EE] font-medium'
                  : 'bg-[#FDFBF7] border-[rgba(31,36,33,0.08)] text-[#5C635D] hover:bg-[#EFEAE0]'
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Main grid */}
      {filteredSessions.length === 0 ? (
        <div className="editorial-card-soft p-10 text-center">
          <p className="font-serif-editorial text-lg text-[#1F2421]">这里还很安静</p>
          <p className="text-xs text-[#8B9189] mt-2">
            {filter === '收藏与足迹'
              ? '轻点任意卡片右上角的书签，即可收藏到你的个人静室。'
              : '该分类下暂无内容，试试切换到“全部”。'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSessions.map((session) => {
            const isLocked = session.isPremium && !simulatedPlus;
            const isFav = favorites.includes(session.id);

            return (
              <article
                key={session.id}
                className="editorial-card overflow-hidden flex flex-col group transition-all hover:shadow-md"
              >
                <div
                  onClick={() => handleCardClick(session)}
                  className="relative aspect-[4/3] overflow-hidden cursor-pointer bg-[#EFEAE0]"
                >
                  <img
                    src={session.image}
                    alt={session.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#161C1B]/35 to-transparent" />

                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-[#FDFBF7]/92 text-[#1F2421] backdrop-blur-sm">
                      {session.isAIGenerated ? 'AI 定制' : session.category}
                    </span>
                    {session.isPremium && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] backdrop-blur-sm ${
                          simulatedPlus
                            ? 'bg-[#E4ECE7] text-[#3E5C4E]'
                            : 'bg-[#161C1B]/70 text-[#F1EDE4]'
                        }`}
                      >
                        {simulatedPlus ? 'Plus 已解锁' : 'Plus'}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    aria-label={isFav ? '取消收藏' : '收藏'}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(session.id);
                    }}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#FDFBF7]/88 flex items-center justify-center text-[#1F2421] hover:bg-white cursor-pointer"
                  >
                    <Bookmark
                      className="w-3.5 h-3.5"
                      fill={isFav ? '#3E5C4E' : 'none'}
                      stroke={isFav ? '#3E5C4E' : 'currentColor'}
                    />
                  </button>

                  <span className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-[#FDFBF7]/94 flex items-center justify-center text-[#1F2421] shadow-sm group-hover:bg-[#3E5C4E] group-hover:text-[#F7F4EE] transition-colors">
                    {isLocked ? (
                      <Lock className="w-3.5 h-3.5" />
                    ) : (
                      <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                    )}
                  </span>
                </div>

                <div
                  onClick={() => handleCardClick(session)}
                  className="p-4 flex-1 flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    <h3 className="font-serif-editorial text-base text-[#1F2421] leading-snug">
                      {session.title}
                    </h3>
                    <p className="text-xs text-[#8B9189] mt-1 line-clamp-2 leading-relaxed">
                      {session.subtitle}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#5C635D] mt-4 pt-3 border-t border-[rgba(31,36,33,0.06)]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#8B9189]" />
                      {session.durationMinutes} 分钟
                    </span>
                    <span className="text-[#8B9189]">
                      {SOUNDSCAPE_LABELS[session.soundscape].name}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* History section when on Favorites/History tab */}
      {filter === '收藏与足迹' && (
        <section className="editorial-card p-5 sm:p-6">
          <div className="flex items-center gap-2 text-sm font-medium text-[#1F2421] mb-4">
            <History className="w-4 h-4 text-[#3E5C4E]" />
            最近聆听足迹
          </div>
          {history.length === 0 ? (
            <p className="text-xs text-[#8B9189]">
              完成一次静心仪式后，你的记录会安静地保存在这里（仅存本地）。
            </p>
          ) : (
            <div className="divide-y divide-[rgba(31,36,33,0.06)]">
              {history.slice(0, 10).map((item, idx) => (
                <div
                  key={`${item.sessionId}-${idx}`}
                  className="py-3 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="text-[#1F2421] font-medium">{item.title}</div>
                    <div className="text-[11px] text-[#8B9189] mt-0.5">
                      {item.category} · {item.durationMinutes} 分钟
                      {item.isAIGenerated ? ' · AI 定制原型' : ''}
                    </div>
                  </div>
                  <span className="text-[11px] text-[#8B9189]">{item.completedAt}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
