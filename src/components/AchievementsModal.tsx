import { Award, Check, Coins, Flame, Footprints, Lock, Sparkles, Trophy, X } from 'lucide-react';
import { useState } from 'react';
import {
  ACHIEVEMENTS_LIST,
  AchievementCategory,
  HighScores,
  PlayerProgression,
} from '../types/game';
import { getAchievementCurrentValue } from '../utils/achievements';

interface AchievementsModalProps {
  progression: PlayerProgression;
  highScores: HighScores;
  onClose: () => void;
}

function CategoryIcon({ category, unlocked }: { category: AchievementCategory; unlocked: boolean }) {
  const colorClass = unlocked ? 'text-amber-600' : 'text-slate-500';
  switch (category) {
    case 'distance':
      return <Footprints className={`w-5 h-5 ${colorClass}`} />;
    case 'tokens':
      return <Sparkles className={`w-5 h-5 ${colorClass}`} />;
    case 'skill':
      return <Flame className={`w-5 h-5 ${colorClass}`} />;
  }
}

export function AchievementsModal({ progression, highScores, onClose }: AchievementsModalProps) {
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  const unlockedSet = new Set(progression.unlockedAchievements);
  const unlockedCount = progression.unlockedAchievements.length;
  const totalCount = ACHIEVEMENTS_LIST.length;
  const overallPct = Math.round((unlockedCount / totalCount) * 100);

  const earnedBonusCoins = ACHIEVEMENTS_LIST.reduce(
    (sum, ach) => (unlockedSet.has(ach.id) ? sum + ach.rewardCoins : sum),
    0
  );

  const filtered = ACHIEVEMENTS_LIST.filter((ach) => {
    const isUnlocked = unlockedSet.has(ach.id);
    if (filter === 'unlocked') return isUnlocked;
    if (filter === 'locked') return !isUnlocked;
    return true;
  });

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/65 overflow-y-auto">
      <div className="w-full max-w-xl rounded-3xl bg-white p-5 sm:p-7 shadow-2xl border border-white my-auto animate-[cardPopIn_260ms_cubic-bezier(0.16,1,0.3,1)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-11 h-11 rounded-2xl bg-amber-100 text-amber-600 border border-amber-200 shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
                הישגים ופרסי מטבעות
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                השלימו יעדי ריצה, איסוף ומיומנות כדי לזכות בבונוס מטבעות
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200 px-3 py-1.5 text-amber-700">
              <Coins className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="font-mono-num text-sm sm:text-base font-bold">
                {progression.walletCoins.toLocaleString('he-IL')}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="סגור חלון הישגים"
              className="flex items-center justify-center w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Summary Progress Strip */}
        <div className="mt-4 rounded-2xl bg-gradient-to-l from-amber-50 to-orange-50/70 border border-amber-200/80 p-3.5">
          <div className="flex items-center justify-between gap-3 text-xs sm:text-sm font-bold text-slate-800">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                נפתחו{' '}
                <span className="font-mono-num text-amber-700">
                  {unlockedCount}/{totalCount}
                </span>{' '}
                הישגים ({overallPct}%)
              </span>
            </div>
            <div className="flex items-center gap-1 text-amber-700">
              <span>סה״כ בונוס:</span>
              <span className="font-mono-num">+{earnedBonusCoins.toLocaleString('he-IL')}</span>
              <Coins className="w-3.5 h-3.5 text-amber-500" />
            </div>
          </div>
          <div className="mt-2 h-2 w-full rounded-lg bg-white/90 border border-amber-200/60 overflow-hidden">
            <div
              className="h-full bg-gradient-to-l from-orange-500 to-amber-400 transition-[width] duration-300"
              style={{ width: `${Math.max(unlockedCount > 0 ? 4 : 0, overallPct)}%` }}
            />
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="mt-3.5 grid grid-cols-3 gap-1.5 rounded-2xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`rounded-xl py-2 text-xs sm:text-sm font-display font-bold transition-colors ${
              filter === 'all'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            הכל ({totalCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('unlocked')}
            className={`rounded-xl py-2 text-xs sm:text-sm font-display font-bold transition-colors ${
              filter === 'unlocked'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            נפתחו ({unlockedCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('locked')}
            className={`rounded-xl py-2 text-xs sm:text-sm font-display font-bold transition-colors ${
              filter === 'locked'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            בתהליך ({totalCount - unlockedCount})
          </button>
        </div>

        {/* Achievements List */}
        <div className="mt-3.5 max-h-[52vh] overflow-y-auto space-y-2.5 pl-1">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
              {filter === 'unlocked'
                ? 'עדיין לא נפתחו הישגים — צאו לריצה הראשונה כדי לפתוח פרסים!'
                : 'כל הכבוד! פתחתם את כל ההישגים במשחק!'}
            </div>
          ) : (
            filtered.map((ach) => {
              const isUnlocked = unlockedSet.has(ach.id);
              const rawCurrent = getAchievementCurrentValue(ach.id, {
                progression,
                highScores,
              });
              const current = isUnlocked ? ach.target : Math.min(ach.target, Math.floor(rawCurrent));
              const pct = Math.min(100, Math.round((current / ach.target) * 100));

              return (
                <div
                  key={ach.id}
                  className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition-colors ${
                    isUnlocked
                      ? 'border-amber-200 bg-amber-50/60'
                      : 'border-slate-200 bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div
                      className={`flex items-center justify-center w-10 h-10 rounded-xl border shrink-0 ${
                        isUnlocked
                          ? 'bg-amber-100 border-amber-300'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <CategoryIcon category={ach.category} unlocked={isUnlocked} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 truncate">
                          {ach.title}
                        </h3>
                        {!isUnlocked && <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5 leading-snug">{ach.description}</p>

                      <div className="mt-2 flex items-center gap-2.5">
                        <div className="flex-1 h-1.5 rounded-md bg-slate-200/80 overflow-hidden">
                          <div
                            className={`h-full transition-[width] duration-300 ${
                              isUnlocked ? 'bg-emerald-500' : 'bg-sky-500'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="font-mono-num text-[11px] font-semibold text-slate-500 shrink-0">
                          {current.toLocaleString('he-IL')}/{ach.target.toLocaleString('he-IL')} {ach.unit}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Coin Reward Badge */}
                  <div
                    className={`flex items-center gap-1 rounded-xl px-3 py-2 text-xs sm:text-sm font-display font-bold shrink-0 border ${
                      isUnlocked
                        ? 'bg-emerald-100/90 text-emerald-800 border-emerald-200'
                        : 'bg-white text-amber-700 border-amber-200 shadow-xs'
                    }`}
                  >
                    {isUnlocked ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="font-mono-num">+{ach.rewardCoins}</span>
                      </>
                    ) : (
                      <>
                        <Coins className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span className="font-mono-num">+{ach.rewardCoins}</span>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
