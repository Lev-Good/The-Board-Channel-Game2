import {
  AlertOctagon,
  Check,
  Coins,
  ExternalLink,
  Home,
  RotateCcw,
  Settings,
  Share2,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { AchievementMeta, ChannelConfig, GAME_STAGES, HighScores, RunStats } from '../types/game';
import { sanitizeExternalUrl } from '../utils/storage';
import { ChannelLogo } from './ChannelLogo';

interface GameOverOverlayProps {
  stats: RunStats;
  highScores: HighScores;
  walletCoins: number;
  runAchievements: AchievementMeta[];
  channelConfig: ChannelConfig;
  onPlayAgain: () => void;
  onOpenShop: () => void;
  onOpenAchievements: () => void;
  onGoHome: () => void;
  onOpenSettings: () => void;
}

export function GameOverOverlay({
  stats,
  highScores,
  walletCoins,
  runAchievements,
  channelConfig,
  onPlayAgain,
  onOpenShop,
  onOpenAchievements,
  onGoHome,
  onOpenSettings,
}: GameOverOverlayProps) {
  const [copied, setCopied] = useState(false);
  const [displayScore, setDisplayScore] = useState(0);
  const [displayDistance, setDisplayDistance] = useState(0);
  const [displayCoins, setDisplayCoins] = useState(0);

  const validJoinUrl = sanitizeExternalUrl(channelConfig.joinUrl);

  // Smooth animated count-up for Score, Distance, and Coins Earned
  useEffect(() => {
    let rafId = 0;
    const duration = 850;
    const start = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayScore(Math.round(stats.score * eased));
      setDisplayDistance(Math.round(stats.distance * eased));
      setDisplayCoins(Math.round(stats.coinsEarned * eased));
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [stats.score, stats.distance, stats.coinsEarned]);

  const nextStage = GAME_STAGES.find((s) => s.id === stats.stage + 1);
  const metersToNextStage = nextStage ? Math.max(0, nextStage.unlockDistance - stats.distance) : 0;

  const handleShare = async () => {
    const shareText = `הגעתי לשלב ${stats.stage} עם ${stats.score.toLocaleString('he-IL')} נקודות במרוץ ${channelConfig.name}!${
      validJoinUrl ? ` הצטרפו לערוץ: ${validJoinUrl}` : ''
    }`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: `מרוץ ${channelConfig.name}`,
          text: shareText,
          url: validJoinUrl || window.location.href,
        });
        return;
      }
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      try {
        await navigator.clipboard.writeText(shareText);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      } catch {
        // Ignore clipboard errors
      }
    }
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center px-4 safe-pt safe-pb bg-slate-950/55 overflow-y-auto">
      <div className="w-full max-w-lg rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-white my-auto animate-[cardPopIn_420ms_cubic-bezier(0.16,1,0.3,1)]">
        {/* Expressive Game Over Header */}
        <div className="text-center">
          <div className="mx-auto mb-2.5 flex items-center justify-center">
            {stats.isNewRecord ? (
              <div className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-l from-amber-500 to-orange-500 px-4 py-1.5 text-white font-display font-bold text-sm shadow-md animate-[statRise_360ms_ease-out]">
                <Trophy className="w-4 h-4 shrink-0" />
                <span>שיא אישי חדש!</span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-1.5 rounded-2xl bg-rose-50 border border-rose-200 px-3.5 py-1 text-rose-600 font-display font-bold text-xs sm:text-sm">
                <AlertOctagon className="w-4 h-4 shrink-0" />
                <span>שלב {stats.stage}: {stats.stageName}</span>
              </div>
            )}
          </div>

          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            {stats.isNewRecord ? 'תוצאה אדירה!' : 'נגמר המשחק!'}
          </h2>

          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            {stats.isNewRecord
              ? `שברתם את השיא הקודם בשלב ${stats.stage}`
              : nextStage && metersToNextStage > 0
                ? `שיא אישי: ${highScores.bestScore.toLocaleString('he-IL')} · עוד ${metersToNextStage.toLocaleString('he-IL')} מ׳ לשלב ${nextStage.id}`
                : `שיא אישי: ${highScores.bestScore.toLocaleString('he-IL')} · הגעתם לשלב ${stats.stage}`}
          </p>
        </div>

        {/* Staggered Animated Score / Distance / Coins Breakdown */}
        <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
          <div
            className="rounded-2xl bg-slate-50 border border-slate-100 p-3 animate-[statRise_380ms_ease-out_both]"
            style={{ animationDelay: '60ms' }}
          >
            <div className="text-xs text-slate-500">ניקוד סופי</div>
            <div className="font-mono-num text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
              {displayScore.toLocaleString('he-IL')}
            </div>
          </div>

          <div
            className="rounded-2xl bg-sky-50/70 border border-sky-100 p-3 animate-[statRise_380ms_ease-out_both]"
            style={{ animationDelay: '140ms' }}
          >
            <div className="text-xs text-slate-500">מרחק</div>
            <div className="font-mono-num text-xl sm:text-2xl font-extrabold text-sky-600 mt-0.5">
              {displayDistance.toLocaleString('he-IL')} מ׳
            </div>
          </div>

          <div
            className="rounded-2xl bg-amber-50/80 border border-amber-100 p-3 animate-[statRise_380ms_ease-out_both]"
            style={{ animationDelay: '220ms' }}
          >
            <div className="text-xs text-slate-500">מטבעות שנוספו</div>
            <div className="font-mono-num text-xl sm:text-2xl font-extrabold text-amber-600 mt-0.5">
              +{displayCoins.toLocaleString('he-IL')}
            </div>
          </div>
        </div>

        {/* Newly Unlocked Run Achievements Summary */}
        {runAchievements.length > 0 && (
          <div
            className="mt-4 rounded-2xl bg-amber-50 border border-amber-200 p-3.5 animate-[statRise_400ms_ease-out_both]"
            style={{ animationDelay: '250ms' }}
          >
            <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-display font-bold text-amber-900">
              <div className="flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-600 shrink-0" />
                <span>נפתחו {runAchievements.length} הישגים חדשים בריצה זו!</span>
              </div>
              <span className="font-mono-num text-amber-700">
                +{runAchievements.reduce((s, a) => s + a.rewardCoins, 0).toLocaleString('he-IL')} מטבעות
              </span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {runAchievements.map((ach) => (
                <div
                  key={ach.id}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white px-2.5 py-1 text-xs font-medium text-slate-800 border border-amber-200 shadow-xs"
                >
                  <span>{ach.title}</span>
                  <span className="font-mono-num font-bold text-amber-600">+{ach.rewardCoins}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Channel Promotional Call-To-Action Block */}
        <div
          className="mt-4 rounded-2xl bg-sky-50/90 border border-sky-100 p-4 sm:p-5 animate-[statRise_420ms_ease-out_both]"
          style={{ animationDelay: '280ms' }}
        >
          <div className="flex items-start gap-3.5">
            <ChannelLogo
              customLogoDataUrl={channelConfig.customLogoDataUrl}
              channelName={channelConfig.name}
              size={54}
            />
            <div className="flex-1 min-w-0">
              <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
                {channelConfig.name}
              </h3>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {channelConfig.tagline} — הצטרפו עכשיו כדי לא לפספס את הסרטונים והעדכונים החמים.
              </p>
            </div>
          </div>

          <div className="mt-4">
            {validJoinUrl ? (
              <a
                href={validJoinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="glossy-btn w-full flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-display font-bold text-base shadow-md border-b-4 border-orange-700 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
              >
                <span>{channelConfig.ctaLabel || `הצטרפו ל${channelConfig.name}`}</span>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>
            ) : (
              <button
                type="button"
                onClick={onOpenSettings}
                className="glossy-btn w-full flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-display font-bold text-base shadow-md border-b-4 border-orange-700 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
              >
                <span>{channelConfig.ctaLabel || `הצטרפו ל${channelConfig.name}`}</span>
                <Settings className="w-4 h-4 shrink-0" />
              </button>
            )}

            {!validJoinUrl && (
              <p className="mt-2 text-center text-[11px] text-slate-500">
                בעל הערוץ? לחץ על הכפתור כדי להזין את הקישור האמיתי שלך לטלגרם, יוטיוב או וואטסאפ.
              </p>
            )}
          </div>
        </div>

        {/* Bottom Replay, Upgrades Shop & Share Actions */}
        <div
          className="mt-4 flex flex-wrap items-center gap-2.5 animate-[statRise_420ms_ease-out_both]"
          style={{ animationDelay: '340ms' }}
        >
          <button
            type="button"
            onClick={onPlayAgain}
            className="glossy-btn flex-1 min-w-[130px] flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-display font-semibold text-sm sm:text-base whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span>שחק שוב</span>
          </button>

          <button
            type="button"
            onClick={onOpenShop}
            className="glossy-btn flex items-center justify-center gap-1.5 min-h-[46px] px-3.5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-display font-semibold text-sm whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>שדרוגים</span>
            <span className="inline-flex items-center gap-0.5 rounded-md bg-white/20 px-1.5 py-0.5 font-mono-num text-xs">
              <Coins className="w-3 h-3" />
              {walletCoins}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenAchievements}
            aria-label="הישגים"
            className="glossy-btn flex items-center justify-center gap-1.5 min-h-[46px] px-3.5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-display font-semibold text-sm whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
          >
            <Trophy className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">הישגים</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            aria-label="שתף תוצאה"
            className="glossy-btn flex items-center justify-center gap-1.5 min-h-[46px] px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium text-sm whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
            <span className="hidden sm:inline">{copied ? 'הועתק!' : 'שתף'}</span>
          </button>

          <button
            type="button"
            onClick={onGoHome}
            aria-label="חזרה לתפריט הראשי"
            className="glossy-btn flex items-center justify-center w-11 min-h-[46px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400"
          >
            <Home className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
