import { Pause, Play, X } from 'lucide-react';
import type { RitualSession } from '../types/wellness';

interface MiniPlayerBarProps {
  session: RitualSession;
  isPlaying: boolean;
  elapsedSeconds: number;
  onExpand: () => void;
  onTogglePlay: () => void;
  onClose: () => void;
}

export function MiniPlayerBar({
  session,
  isPlaying,
  elapsedSeconds,
  onExpand,
  onTogglePlay,
  onClose,
}: MiniPlayerBarProps) {
  const pct = Math.min(100, Math.round((elapsedSeconds / session.durationSeconds) * 100));

  return (
    <div className="fixed bottom-[78px] lg:bottom-5 inset-x-3 lg:left-[280px] lg:right-6 z-25 pointer-events-none">
      <div className="max-w-xl mx-auto pointer-events-auto bg-[#161C1B]/95 backdrop-blur-md text-[#F1EDE4] rounded-2xl border border-[#F1EDE4]/12 shadow-xl overflow-hidden">
        <div className="h-[2px] bg-[#F1EDE4]/12">
          <div
            className="h-full bg-[#8DA89A] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="px-3.5 py-2.5 flex items-center gap-3">
          <img
            src={session.image}
            alt={session.title}
            onClick={onExpand}
            className="w-10 h-10 rounded-xl object-cover cursor-pointer shrink-0"
          />
          <button
            type="button"
            onClick={onExpand}
            className="flex-1 text-left min-w-0 cursor-pointer"
          >
            <div className="font-serif-editorial text-sm truncate">{session.title}</div>
            <div className="text-[10px] text-[#9EA69E] truncate">
              轻点展开沉浸播放器 · {isPlaying ? '正在播放' : '已暂停'}
            </div>
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? '暂停' : '播放'}
            className="w-9 h-9 rounded-full bg-[#F1EDE4] text-[#161C1B] flex items-center justify-center shrink-0 cursor-pointer"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="关闭播放器"
            className="w-7 h-7 rounded-full text-[#9EA69E] hover:text-[#F1EDE4] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
