import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Coins,
  Crosshair,
  Flame,
  Hand,
  Heart,
  Magnet,
  Music,
  Pause,
  Play,
  Shield,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import {
  ChannelConfig,
  FloatingPopupEvent,
  POWER_UP_META,
  PowerUpBannerEvent,
  PowerUpType,
  RunStats,
} from '../types/game';
import { ChannelLogo } from './ChannelLogo';

interface GameHUDProps {
  stats: RunStats;
  isPaused: boolean;
  isMuted: boolean;
  isMusicMuted: boolean;
  channelConfig: ChannelConfig;
  banner: PowerUpBannerEvent | null;
  floatingPopups: FloatingPopupEvent[];
  showTutorial: boolean;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onJump: () => void;
  onSlideStart: () => void;
  onSlideEnd: () => void;
}

function PowerUpIcon({ type }: { type: PowerUpType }) {
  switch (type) {
    case 'turbo':
      return <Zap className="w-4 h-4 shrink-0" />;
    case 'magnet':
      return <Magnet className="w-4 h-4 shrink-0" />;
    case 'shield':
      return <Shield className="w-4 h-4 shrink-0" />;
    case 'multiplier':
      return <Sparkles className="w-4 h-4 shrink-0" />;
  }
}

export function GameHUD({
  stats,
  isPaused,
  isMuted,
  isMusicMuted,
  channelConfig,
  banner,
  floatingPopups,
  showTutorial,
  onTogglePause,
  onToggleMute,
  onToggleMusic,
  onMoveLeft,
  onMoveRight,
  onJump,
  onSlideStart,
  onSlideEnd,
}: GameHUDProps) {
  const rushIntensity = stats.rushIntensity ?? 0;
  const speedVignetteOpacity =
    rushIntensity > 0.35 ? Math.min(0.62, ((rushIntensity - 0.35) / 0.65) * 0.62) : 0;

  return (
    <>
      {/* Dynamic Speed / Boost Peripheral Vignette */}
      {speedVignetteOpacity > 0.02 && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-10 transition-opacity duration-150"
          style={{
            opacity: speedVignetteOpacity,
            background: stats.chase?.active
              ? 'radial-gradient(ellipse at center, transparent 58%, rgba(225, 29, 72, 0.36) 100%)'
              : (stats.smashModeRemaining ?? 0) > 0
                ? 'radial-gradient(ellipse at center, transparent 56%, rgba(249, 115, 22, 0.42) 100%)'
                : 'radial-gradient(ellipse at center, transparent 60%, rgba(14, 165, 233, 0.34) 100%)',
          }}
        />
      )}

      {/* 3D->2D Floating Score & Action Popups */}
      {floatingPopups.length > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-25 overflow-hidden"
        >
          {floatingPopups.map((popup) => {
            const toneStyle =
              popup.tone === 'gold'
                ? 'bg-amber-400 text-slate-950 border-amber-200'
                : popup.tone === 'emerald'
                  ? 'bg-emerald-500 text-white border-emerald-300'
                  : popup.tone === 'coral'
                    ? 'bg-orange-500 text-white border-orange-300'
                    : popup.tone === 'rose'
                      ? 'bg-rose-600 text-white border-rose-300'
                      : 'bg-sky-500 text-white border-sky-300';
            return (
              <div
                key={popup.id}
                style={{ left: `${popup.xPct}%`, top: `${popup.yPct}%` }}
                className="absolute animate-[floatScoreUp_900ms_cubic-bezier(0.16,1,0.3,1)_forwards]"
              >
                <div
                  className={`rounded-xl border px-2.5 py-1 shadow-lg text-center whitespace-nowrap ${toneStyle}`}
                >
                  <div className="font-display font-extrabold text-xs sm:text-sm leading-none">
                    {popup.text}
                  </div>
                  {popup.subtext && (
                    <div className="text-[10px] font-bold opacity-90 leading-tight mt-0.5">
                      {popup.subtext}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between px-3 sm:px-5 safe-pt safe-pb">
      {/* Top Bar HUD */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-3">
          {/* Score, Lives & Metrics Strip */}
          <div className="pointer-events-auto flex items-center gap-3 sm:gap-5 rounded-2xl bg-white/95 px-3.5 sm:px-4 py-2 shadow-md border border-white">
            {/* 3 Lives / Fouls Meter (Non-hue-only: icons + numeric count) */}
            <div className="flex flex-col">
              <div className="flex items-center justify-between gap-1.5 text-[11px] font-medium text-slate-500">
                <span>חיים</span>
                <span className="font-mono-num text-slate-700 font-bold">
                  {stats.lives}/{stats.maxLives}
                </span>
              </div>
              <div className="mt-0.5 flex items-center gap-1" aria-label={`נותרו ${stats.lives} מתוך ${stats.maxLives} חיים`}>
                {Array.from({ length: stats.maxLives }).map((_, idx) => {
                  const active = idx < stats.lives;
                  return (
                    <Heart
                      key={idx}
                      className={`w-4 h-4 sm:w-4.5 sm:h-4.5 transition-transform duration-150 ${
                        active ? 'text-rose-500 fill-rose-500 scale-100' : 'text-slate-300 scale-90'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            <div className="h-7 w-px bg-slate-200" aria-hidden="true" />

            <div>
              <div className="text-[11px] font-medium text-slate-500">ניקוד</div>
              <div className="font-mono-num text-lg sm:text-xl font-bold text-slate-900 leading-tight">
                {stats.score.toLocaleString('he-IL')}
              </div>
            </div>

            <div className="h-7 w-px bg-slate-200" aria-hidden="true" />

            <div>
              <div className="text-[11px] font-medium text-slate-500">שלב</div>
              <div className="font-mono-num text-base sm:text-lg font-bold text-indigo-600 leading-tight">
                {stats.stage}
              </div>
            </div>

            <div className="h-7 w-px bg-slate-200" aria-hidden="true" />

            <div>
              <div className="text-[11px] font-medium text-slate-500">מרחק</div>
              <div className="font-mono-num text-base sm:text-lg font-bold text-sky-700 leading-tight">
                {stats.distance.toLocaleString('he-IL')} מ׳
              </div>
            </div>

            <div className="hidden sm:block h-7 w-px bg-slate-200" aria-hidden="true" />

            <div className="hidden sm:block">
              <div className="text-[11px] font-medium text-slate-500">תכנים</div>
              <div className="font-mono-num text-base sm:text-lg font-bold text-amber-600 leading-tight">
                {stats.tokensCollected.toLocaleString('he-IL')}
              </div>
            </div>

            <div className="hidden md:block h-7 w-px bg-slate-200" aria-hidden="true" />

            <div className="hidden md:block">
              <div className="text-[11px] font-medium text-slate-500">מהירות</div>
              <div
                className={`font-mono-num text-base sm:text-lg font-bold leading-tight ${
                  stats.speedMultiplier >= 1.6 ? 'text-orange-600' : 'text-emerald-600'
                }`}
              >
                ×{stats.speedMultiplier.toFixed(1)}
              </div>
            </div>

            {stats.combo >= 2 && (
              <>
                <div className="h-7 w-px bg-slate-200" aria-hidden="true" />
                <div>
                  <div className="text-[11px] font-medium text-orange-600">קומבו</div>
                  <div className="font-mono-num text-base sm:text-lg font-bold text-orange-600 leading-tight">
                    ×{stats.combo}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Action Controls */}
          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleMusic}
              aria-label={isMusicMuted ? 'הפעל מוזיקת רקע' : 'השתק מוזיקת רקע'}
              title={isMusicMuted ? 'הפעל מוזיקה' : 'השתק מוזיקה'}
              className={`glossy-btn relative flex items-center justify-center w-11 h-11 rounded-2xl shadow-md border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 ${
                isMusicMuted || isMuted
                  ? 'bg-slate-200/95 text-slate-400 border-white'
                  : 'bg-white/95 text-sky-600 hover:bg-white border-white'
              }`}
            >
              <Music className="w-5 h-5" />
              {(isMusicMuted || isMuted) && (
                <span
                  aria-hidden="true"
                  className="absolute w-7 h-0.5 bg-rose-500 rotate-45 rounded-full"
                />
              )}
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? 'בטל השתקת צלילים' : 'השתק צלילים'}
              title={isMuted ? 'הפעל צלילים' : 'השתק צלילים'}
              className="glossy-btn flex items-center justify-center w-11 h-11 rounded-2xl bg-white/95 text-slate-700 hover:bg-white shadow-md border border-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
            >
              {isMuted ? <VolumeX className="w-5 h-5 text-rose-500" /> : <Volume2 className="w-5 h-5" />}
            </button>

            <button
              type="button"
              onClick={onTogglePause}
              aria-label={isPaused ? 'המשך משחק' : 'השהה משחק'}
              className="glossy-btn flex items-center justify-center w-11 h-11 rounded-2xl bg-white/95 text-slate-700 hover:bg-white shadow-md border border-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
            >
              {isPaused ? <Play className="w-5 h-5 fill-current" /> : <Pause className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Active Chase Meter / Smash Blitz / Coin Rush Indicator */}
        {(stats.chase?.active || (stats.smashModeRemaining ?? 0) > 0 || (stats.coinRushRemaining ?? 0) > 0) && (
          <div className="flex flex-wrap items-center justify-center gap-2">
            {(stats.smashModeRemaining ?? 0) > 0 && (
              <div className="w-full max-w-md rounded-2xl bg-gradient-to-l from-orange-600/95 to-amber-500/95 px-4 py-2 text-white shadow-lg border border-amber-200 animate-[fadeIn_160ms_ease-out]">
                <div className="flex items-center justify-between gap-3 text-xs font-bold">
                  <div className="flex items-center gap-1.5">
                    <Flame className="w-4 h-4 shrink-0" />
                    <span>מצב ניפוץ! התנגשו במחסומים — רק זה נותן ניקוד!</span>
                  </div>
                  <div className="flex items-center gap-2 font-mono-num text-[11px]">
                    <span>נופצו {stats.smashCount ?? 0}</span>
                    <span aria-hidden="true">·</span>
                    <span>{stats.smashModeRemaining?.toFixed(1)}s</span>
                  </div>
                </div>
                <div className="mt-1.5 h-2 w-full rounded-full bg-black/25 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-white transition-[width] duration-75"
                    style={{ width: `${Math.max(4, Math.min(100, ((stats.smashModeRemaining ?? 0) / 12) * 100))}%` }}
                  />
                </div>
              </div>
            )}

            {stats.chase?.active && (
              <div className="w-full max-w-md rounded-2xl bg-slate-950/90 px-4 py-2 text-white shadow-lg border border-rose-500/45 animate-[fadeIn_160ms_ease-out]">
                <div className="flex items-center justify-between gap-3 text-xs font-bold">
                  <div className="flex items-center gap-1.5 text-rose-400">
                    <Crosshair className="w-4 h-4 shrink-0" />
                    <span>
                      {stats.chase.locked
                        ? 'נעילת לייזר מלפנים! זוזו הצידה או קפצו!'
                        : stats.chase.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 font-mono-num text-[11px] text-slate-200">
                    <span>שליטה {stats.chase.gap}%</span>
                    <span aria-hidden="true">·</span>
                    <span>{stats.chase.remaining.toFixed(1)}s</span>
                  </div>
                </div>
                <div className="mt-1.5 h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-[width] duration-75 ${
                      stats.chase.gap >= 70
                        ? 'bg-emerald-400'
                        : stats.chase.gap <= 30
                          ? 'bg-rose-500'
                          : 'bg-amber-400'
                    }`}
                    style={{ width: `${Math.max(4, Math.min(100, stats.chase.gap))}%` }}
                  />
                </div>
                <div className="mt-1 text-[11px] text-slate-300">
                  דרכו על חיצי הבוסט הירוקים להבסת הבוס והתחמקו מהלייזר
                </div>
              </div>
            )}

            {(stats.coinRushRemaining ?? 0) > 0 && (
              <div className="rounded-2xl bg-amber-500/95 px-4 py-1.5 text-slate-950 shadow-lg border border-amber-200 flex items-center gap-2 text-xs font-bold animate-[fadeIn_160ms_ease-out]">
                <Coins className="w-4 h-4 shrink-0" />
                <span>מבול אסימונים!</span>
                <span className="font-mono-num">{stats.coinRushRemaining?.toFixed(1)}s</span>
              </div>
            )}
          </div>
        )}

        {/* Active Power-Up Meters & Non-Obstructive Corner Notification */}
        <div className="flex flex-wrap items-start justify-between gap-2">
          {stats.activePowerUps.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              {stats.activePowerUps.map((pu) => {
                const meta = POWER_UP_META[pu.type];
                const pct = Math.max(0, Math.min(100, (pu.remaining / pu.duration) * 100));
                return (
                  <div
                    key={pu.type}
                    className="flex items-center gap-2.5 rounded-xl bg-slate-900/92 px-3 py-1.5 text-white shadow-md"
                  >
                    <span style={{ color: meta.color }}>
                      <PowerUpIcon type={pu.type} />
                    </span>
                    <div className="min-w-[88px]">
                      <div className="flex items-center justify-between gap-2 text-xs font-medium">
                        <span className="whitespace-nowrap">{meta.title}</span>
                        <span className="font-mono-num text-[11px] text-slate-300">
                          {pu.remaining.toFixed(1)}s
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 w-full rounded-full bg-slate-700 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-[width] duration-75"
                          style={{ width: `${pct}%`, backgroundColor: meta.color }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div />
          )}

          {banner && (
            <div
              key={banner.id}
              className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2 shadow-lg border animate-[fadeIn_160ms_ease-out] max-w-xs sm:max-w-sm ${
                banner.kind === 'foul' || banner.kind === 'chase'
                  ? 'bg-rose-600 text-white border-rose-400'
                  : banner.kind === 'escape'
                    ? 'bg-emerald-600 text-white border-emerald-400'
                    : banner.kind === 'smash'
                      ? 'bg-gradient-to-l from-orange-600 to-amber-500 text-white border-amber-300'
                      : banner.kind === 'achievement'
                        ? 'bg-gradient-to-l from-amber-500 to-yellow-500 text-slate-950 border-amber-200'
                        : banner.kind === 'milestone'
                          ? 'bg-gradient-to-l from-amber-500 to-orange-500 text-white border-amber-300'
                          : 'bg-white/95 text-slate-900 border-white'
              }`}
            >
              {banner.kind === 'foul' || banner.kind === 'chase' ? (
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/20 shrink-0">
                  {banner.kind === 'chase' ? (
                    <Crosshair className="w-4 h-4 text-white" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-white" />
                  )}
                </div>
              ) : banner.kind === 'milestone' || banner.kind === 'escape' || banner.kind === 'smash' || banner.kind === 'achievement' ? (
                <div
                  className={`flex items-center justify-center w-8 h-8 rounded-lg shrink-0 ${
                    banner.kind === 'achievement' ? 'bg-slate-950/15' : 'bg-white/20'
                  }`}
                >
                  {banner.kind === 'escape' ? (
                    <Zap className="w-4 h-4 text-white" />
                  ) : banner.kind === 'smash' ? (
                    <Flame className="w-4 h-4 text-white" />
                  ) : (
                    <Trophy className={`w-4 h-4 ${banner.kind === 'achievement' ? 'text-slate-950' : 'text-white'}`} />
                  )}
                </div>
              ) : (
                <ChannelLogo
                  customLogoDataUrl={channelConfig.customLogoDataUrl}
                  channelName={channelConfig.name}
                  size={32}
                />
              )}
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-bold leading-snug">
                  {banner.kind === 'powerup' ? `${channelConfig.name} · ${banner.title}` : banner.title}
                </div>
                <div
                  className={`text-[11px] leading-snug ${
                    banner.kind === 'foul' || banner.kind === 'chase'
                      ? 'text-rose-100'
                      : banner.kind === 'escape'
                        ? 'text-emerald-100'
                        : banner.kind === 'achievement'
                          ? 'text-slate-900 font-semibold'
                          : banner.kind === 'milestone' || banner.kind === 'smash'
                            ? 'text-amber-50'
                            : 'text-slate-600'
                  }`}
                >
                  {banner.subtitle}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* First-Run Interactive Gesture Tutorial */}
      <div className="flex flex-col gap-2">
        {showTutorial && !isPaused && (
          <div className="mx-auto max-w-md rounded-2xl bg-slate-950/88 text-white px-4 py-2.5 shadow-xl border border-white/15 animate-[fadeIn_180ms_ease-out]">
            <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-display font-bold text-amber-300">
              <Hand className="w-4 h-4 shrink-0" />
              <span>החליקו על המסך או השתמשו בחצים</span>
            </div>
            <div className="mt-1 text-[11px] text-slate-200 text-center">
              שמאל / ימין למעבר נתיב · למעלה לקפיצה · למטה להחלקה מתחת לגשרים
            </div>
          </div>
        )}

        {/* Mobile / Touch 3D Controls Dock (explicit LTR layout for spatial Left/Right lanes) */}
        <div dir="ltr" className="flex items-end justify-between gap-3 lg:hidden pb-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="זוז שמאלה"
              onPointerDown={(e) => {
                e.preventDefault();
                onMoveLeft();
              }}
              className="pointer-events-auto glossy-btn flex items-center justify-center w-14 h-14 rounded-2xl bg-slate-900/88 text-white shadow-lg border border-white/25 select-none"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>

            <button
              type="button"
              aria-label="זוז ימינה"
              onPointerDown={(e) => {
                e.preventDefault();
                onMoveRight();
              }}
              className="pointer-events-auto glossy-btn flex items-center justify-center w-14 h-14 rounded-2xl bg-slate-900/88 text-white shadow-lg border border-white/25 select-none"
            >
              <ArrowRight className="w-6 h-6" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="החלקה"
              onPointerDown={(e) => {
                e.preventDefault();
                onSlideStart();
              }}
              onPointerUp={onSlideEnd}
              onPointerLeave={onSlideEnd}
              onPointerCancel={onSlideEnd}
              className="pointer-events-auto glossy-btn flex items-center justify-center w-14 h-14 rounded-2xl bg-slate-900/88 text-white shadow-lg border border-white/25 select-none"
            >
              <ArrowDown className="w-6 h-6" />
            </button>

            <button
              type="button"
              aria-label="קפיצה"
              onPointerDown={(e) => {
                e.preventDefault();
                onJump();
              }}
              className="pointer-events-auto glossy-btn flex items-center justify-center gap-1.5 min-h-[56px] px-5 rounded-2xl bg-orange-500 text-white font-display font-bold text-base shadow-lg border-b-4 border-orange-700 select-none whitespace-nowrap shrink-0"
            >
              <ArrowUp className="w-5 h-5" />
              <span>קפיצה</span>
            </button>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
