import { useState } from 'react';
import {
  Calendar,
  Check,
  Heart,
  MapPin,
  Play,
  Send,
  ShoppingBag,
  Users,
  X,
} from 'lucide-react';
import {
  CULTURAL_ESSAYS,
  CULTURAL_OBJECTS,
  CURATED_SESSIONS,
  SALON_EVENTS,
} from '../data/contentLibrary';
import type { CoPresenceNote, CulturalEssay, RitualSession } from '../types/wellness';

interface CultureViewProps {
  wishlist: string[];
  rsvps: string[];
  notes: CoPresenceNote[];
  onToggleWishlist: (id: string) => void;
  onToggleRsvp: (id: string) => void;
  onAddNote: (text: string, moodLabel: string) => void;
  onPlaySession: (session: RitualSession) => void;
}

export function CultureView({
  wishlist,
  rsvps,
  notes,
  onToggleWishlist,
  onToggleRsvp,
  onAddNote,
  onPlaySession,
}: CultureViewProps) {
  const [subTab, setSubTab] = useState<'essays' | 'objects' | 'community'>('essays');
  const [activeEssay, setActiveEssay] = useState<CulturalEssay | null>(null);
  const [draftNote, setDraftNote] = useState('');
  const [draftMood, setDraftMood] = useState('安静澄明');

  const handleSubmitNote = () => {
    const clean = draftNote.trim();
    if (!clean) return;
    onAddNote(clean.slice(0, 80), draftMood);
    setDraftNote('');
  };

  const playPairedSession = (sessionId: string) => {
    const target = CURATED_SESSIONS.find((s) => s.id === sessionId);
    if (target) {
      setActiveEssay(null);
      onPlaySession(target);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <header>
        <div className="text-[11px] tracking-[0.14em] text-[#8B9189] mb-1.5">
          文化生活 · 器物与真实连接
        </div>
        <h1 className="font-serif-editorial text-[28px] sm:text-[32px] font-normal text-[#1F2421]">
          东方雅集
        </h1>
        <p className="text-xs sm:text-sm text-[#5C635D] mt-1">
          在数字世界之外，探索香道、茶席、器物与克制的线下同频相遇。
        </p>
      </header>

      {/* Sub-tabs */}
      <div className="inline-grid grid-cols-3 p-1 rounded-full bg-[#EFEAE0] border border-[rgba(31,36,33,0.06)]">
        {[
          { key: 'essays' as const, label: '东方美学' },
          { key: 'objects' as const, label: '器物志' },
          { key: 'community' as const, label: '同频雅集' },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setSubTab(t.key)}
            className={`px-4 sm:px-5 py-2 rounded-full text-xs transition-all cursor-pointer ${
              subTab === t.key
                ? 'bg-[#FDFBF7] text-[#1F2421] font-medium shadow-xs'
                : 'text-[#5C635D]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Essays */}
      {subTab === 'essays' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {CULTURAL_ESSAYS.map((essay) => (
            <article
              key={essay.id}
              onClick={() => setActiveEssay(essay)}
              className="editorial-card overflow-hidden cursor-pointer group flex flex-col hover:shadow-md transition-all"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#EFEAE0]">
                <img
                  src={essay.image}
                  alt={essay.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-[10px] tracking-wider text-[#3E5C4E] font-medium mb-1.5">
                    {essay.solarTerm} · 阅读 {essay.readMinutes} 分钟
                  </div>
                  <h2 className="font-serif-editorial text-lg text-[#1F2421] leading-snug">
                    {essay.title}
                  </h2>
                  <p className="text-xs text-[#8B9189] mt-2 leading-relaxed">
                    {essay.excerpt}
                  </p>
                </div>
                <span className="text-xs text-[#3E5C4E] font-medium mt-4 pt-3 border-t border-[rgba(31,36,33,0.06)] inline-block">
                  展开阅读 →
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Objects (Future Commerce Preview) */}
      {subTab === 'objects' && (
        <div className="space-y-4">
          <div className="editorial-card-soft px-4 py-3 flex items-center gap-2 text-xs text-[#5C635D]">
            <ShoppingBag className="w-4 h-4 text-[#3E5C4E] shrink-0" />
            <span>
              <strong>未来器物志概念预览：</strong>用于验证物理生活方式产品兴趣，当前不开放真实下单与支付。
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {CULTURAL_OBJECTS.map((item) => {
              const saved = wishlist.includes(item.id);
              return (
                <article key={item.id} className="editorial-card overflow-hidden flex flex-col">
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#EFEAE0]">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] bg-[#FDFBF7]/92 text-[#5C635D] backdrop-blur-sm">
                      {item.statusLabel}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[10px] text-[#8B9189]">{item.category}</div>
                          <h3 className="font-serif-editorial text-lg text-[#1F2421] mt-0.5">
                            {item.name}
                          </h3>
                        </div>
                        <span className="font-serif-editorial text-base text-[#3E5C4E] shrink-0">
                          ¥{item.priceYuan}
                        </span>
                      </div>
                      <p className="text-xs text-[#5C635D] mt-2 leading-relaxed">{item.story}</p>
                      <p className="text-[11px] text-[#8B9189] mt-2">{item.spec}</p>
                      <p className="text-[10px] text-[#8B9189] mt-1">{item.notes}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleWishlist(item.id)}
                      className={`mt-4 w-full py-2.5 rounded-full text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer border ${
                        saved
                          ? 'bg-[#E4ECE7] border-[#3E5C4E]/35 text-[#3E5C4E]'
                          : 'bg-[#FDFBF7] border-[rgba(31,36,33,0.12)] text-[#1F2421] hover:bg-[#EFEAE0]'
                      }`}
                    >
                      <Heart className="w-3.5 h-3.5" fill={saved ? 'currentColor' : 'none'} />
                      {saved ? '已加入心愿单（演示）' : '加入心愿单 · 上新提醒'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Quiet Community & Offline Salons */}
      {subTab === 'community' && (
        <div className="space-y-6">
          {/* Calm Reflections Wall */}
          <section className="editorial-card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="font-serif-editorial text-xl text-[#1F2421]">微光墙 · 同频一言</h2>
                <p className="text-xs text-[#8B9189] mt-0.5">
                  无点赞、无粉丝数、无争论。只留下一句温和的真实感受（本地演示存储）。
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] text-[#3E5C4E] bg-[#E4ECE7] px-2.5 py-1 rounded-full">
                <Users className="w-3.5 h-3.5" />
                128 人同频
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 mb-5">
              <select
                value={draftMood}
                onChange={(e) => setDraftMood(e.target.value)}
                aria-label="选择心境标签"
                className="px-3 py-2.5 rounded-2xl bg-[#F7F4EE] border border-[rgba(31,36,33,0.08)] text-xs text-[#1F2421] focus:outline-none"
              >
                <option value="安静澄明">安静澄明</option>
                <option value="有些疲惫">有些疲惫</option>
                <option value="思绪绷紧">思绪绷紧</option>
                <option value="难以入眠">难以入眠</option>
              </select>
              <input
                type="text"
                maxLength={80}
                value={draftNote}
                onChange={(e) => setDraftNote(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSubmitNote();
                }}
                placeholder="写下今天让你觉得安慰的一件小事..."
                className="flex-1 px-4 py-2.5 rounded-2xl bg-[#F7F4EE] border border-[rgba(31,36,33,0.08)] text-xs text-[#1F2421] placeholder:text-[#8B9189] focus:outline-none focus:border-[#3E5C4E]"
              />
              <button
                type="button"
                onClick={handleSubmitNote}
                className="px-4 py-2.5 rounded-full bg-[#3E5C4E] hover:bg-[#334C40] text-[#F7F4EE] text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                留下微光
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {notes.slice(0, 6).map((note) => (
                <div
                  key={note.id}
                  className="p-4 rounded-2xl bg-[#F7F4EE] border border-[rgba(31,36,33,0.05)]"
                >
                  <p className="text-xs text-[#1F2421] leading-relaxed">“{note.text}”</p>
                  <div className="flex items-center justify-between text-[10px] text-[#8B9189] mt-2.5">
                    <span>
                      {note.city} · {note.moodLabel}
                    </span>
                    <span>{note.timeLabel}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Offline Salons */}
          <section className="space-y-3">
            <h2 className="font-serif-editorial text-xl text-[#1F2421]">线下茶席与颂钵雅集</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {SALON_EVENTS.map((ev) => {
                const reserved = rsvps.includes(ev.id);
                return (
                  <article key={ev.id} className="editorial-card overflow-hidden flex flex-col">
                    <div className="aspect-[4/3] overflow-hidden bg-[#EFEAE0]">
                      <img
                        src={ev.image}
                        alt={ev.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-serif-editorial text-base text-[#1F2421]">
                          {ev.title}
                        </h3>
                        <div className="space-y-1 mt-2 text-[11px] text-[#5C635D]">
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-3 h-3 text-[#3E5C4E]" />
                            {ev.city}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3 h-3 text-[#3E5C4E]" />
                            {ev.dateLabel}
                          </div>
                        </div>
                        <p className="text-xs text-[#8B9189] mt-2 leading-relaxed">
                          {ev.description}
                        </p>
                        <div className="text-[11px] text-[#3E5C4E] font-medium mt-2">
                          {ev.feeLabel}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleRsvp(ev.id)}
                        className={`mt-4 w-full py-2 rounded-full text-xs font-medium inline-flex items-center justify-center gap-1.5 border cursor-pointer transition-colors ${
                          reserved
                            ? 'bg-[#E4ECE7] border-[#3E5C4E]/35 text-[#3E5C4E]'
                            : 'bg-[#3E5C4E] border-[#3E5C4E] text-[#F7F4EE]'
                        }`}
                      >
                        {reserved && <Check className="w-3.5 h-3.5" />}
                        {reserved ? '已登记意向候补（演示）' : '登记意向候补席位'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* Essay Reader Modal */}
      {activeEssay && (
        <div className="fixed inset-0 z-50 bg-[#161C1B]/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg max-h-[86vh] overflow-y-auto bg-[#F7F4EE] rounded-[28px] border border-[rgba(31,36,33,0.1)] shadow-2xl animate-fade-up">
            <div className="relative h-52 overflow-hidden">
              <img
                src={activeEssay.image}
                alt={activeEssay.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                aria-label="关闭阅读"
                onClick={() => setActiveEssay(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#161C1B]/45 text-[#F7F4EE] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="text-[11px] text-[#3E5C4E] font-medium">
                {activeEssay.solarTerm} · 约 {activeEssay.readMinutes} 分钟
              </div>
              <h2 className="font-serif-editorial text-2xl text-[#1F2421] leading-snug">
                {activeEssay.title}
              </h2>
              <p className="text-xs text-[#8B9189]">{activeEssay.subtitle}</p>
              <div className="space-y-3 text-sm text-[#1F2421]/85 leading-8 pt-2">
                {activeEssay.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
              <div className="pt-4 border-t border-[rgba(31,36,33,0.08)]">
                <button
                  type="button"
                  onClick={() => playPairedSession(activeEssay.pairedSessionId)}
                  className="w-full py-3 rounded-full bg-[#3E5C4E] hover:bg-[#334C40] text-[#F7F4EE] text-xs font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  配着这篇随笔，听一段静心音频
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
