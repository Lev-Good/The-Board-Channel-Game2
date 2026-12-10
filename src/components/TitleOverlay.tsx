import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  Coins,
  ExternalLink,
  Gift,
  Lock,
  LogOut,
  Music,
  Play,
  RefreshCw,
  Settings,
  Sparkles,
  Trophy,
  Video,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ACHIEVEMENTS_LIST, ChannelConfig, GAME_STAGES, HighScores, PlayerProgression } from '../types/game';
import {
  HALUACH_CHANNEL_URL,
  HaluachUserProfile,
  VIDEO_BONUS_COINS,
  VIDEOS_PER_BONUS,
} from '../utils/haluachApi';
import { ChannelLogo } from './ChannelLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleOverlayProps {
  channelConfig: ChannelConfig;
  highScores: HighScores;
  progression: PlayerProgression;
  haluachUser: HaluachUserProfile | null;
  isClaimingBonus: boolean;
  isRefreshingUser: boolean;
  bonusNotice: string | null;
  isMuted: boolean;
  isMusicMuted: boolean;
  onStartGame: () => void;
  onOpenShop: () => void;
  onOpenAchievements: () => void;
  onSelectStartStage: (stageId: number) => void;
  onOpenSettings: () => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onClaimVideoBonus: () => void;
  onRefreshHaluachUser: () => void;
  onLogoutHaluachUser: () => void;
}

export function TitleOverlay({
  channelConfig,
  highScores,
  progression,
  haluachUser,
  isClaimingBonus,
  isRefreshingUser,
  bonusNotice,
  isMuted,
  isMusicMuted,
  onStartGame,
  onOpenShop,
  onOpenAchievements,
  onSelectStartStage,
  onOpenSettings,
  onToggleMute,
  onToggleMusic,
  onClaimVideoBonus,
  onRefreshHaluachUser,
  onLogoutHaluachUser,
}: TitleOverlayProps) {
  const videosWatched = haluachUser?.videos_watched ?? 0;
  const availableBonuses = haluachUser?.available_video_bonuses ?? 0;
  const videosInCurrentTier = videosWatched % VIDEOS_PER_BONUS;
  const videosProgressPct =
    availableBonuses > 0 ? 100 : Math.round((videosInCurrentTier / VIDEOS_PER_BONUS) * 100);
  return (
    <div className="fixed inset-0 z-30 flex flex-col justify-between px-4 sm:px-8 safe-pt safe-pb bg-slate-950/20 overflow-y-auto">
      {/* Top Minimal Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 max-w-5xl w-full mx-auto">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onOpenSettings}
            className="glossy-btn flex items-center gap-2 min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl bg-white/95 hover:bg-white text-slate-800 text-xs sm:text-sm font-medium shadow-md whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
          >
            <Settings className="w-4 h-4 text-slate-600" />
            <span>התאמת ערוץ ולוגו</span>
          </button>

          <PWAInstallButton />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-white/95 text-amber-700 text-sm font-bold shadow-md">
            <Coins className="w-4 h-4 text-amber-500" />
            <span className="font-mono-num">{progression.walletCoins.toLocaleString('he-IL')}</span>
          </div>

          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={isMusicMuted ? 'הפעל מוזיקת רקע' : 'השתק מוזיקת רקע'}
            title={isMusicMuted ? 'הפעל מוזיקה' : 'השתק מוזיקה'}
            className={`glossy-btn relative flex items-center justify-center w-11 h-11 rounded-xl shadow-md shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 ${
              isMusicMuted || isMuted
                ? 'bg-slate-200/95 text-slate-400'
                : 'bg-white/95 hover:bg-white text-sky-600'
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
            className="glossy-btn flex items-center justify-center w-11 h-11 rounded-xl bg-white/95 hover:bg-white text-slate-800 shadow-md shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
          >
            {isMuted ? <VolumeX className="w-5 h-5 text-rose-500" /> : <Volume2 className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Main Hero Card */}
      <div className="my-auto mx-auto w-full max-w-lg rounded-3xl bg-white/96 p-5 sm:p-7 shadow-2xl border border-white animate-[cardPopIn_380ms_cubic-bezier(0.16,1,0.3,1)]">
        <div className="flex flex-col items-center text-center">
          <ChannelLogo
            customLogoDataUrl={channelConfig.customLogoDataUrl}
            channelName={channelConfig.name}
            size={72}
            className="mb-3"
          />

          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight [text-wrap:balance]">
            מרוץ {channelConfig.name} 3D
          </h1>

          <p className="mt-1.5 text-sm sm:text-base text-slate-600 max-w-md leading-relaxed">
            {channelConfig.tagline}
          </p>

          {/* Connected Haluach Member & 5-Video Free Bonus Card */}
          {haluachUser && (
            <div className="mt-3.5 w-full rounded-2xl border border-sky-200 bg-gradient-to-l from-sky-50 via-white to-amber-50 p-3 text-right shadow-sm">
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-slate-800 truncate">
                  <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  <span className="truncate">שלום, {haluachUser.display_name}</span>
                  <span className="text-slate-400">·</span>
                  <span className="inline-flex items-center gap-1 text-sky-700 shrink-0">
                    <Video className="w-3.5 h-3.5" />
                    <span className="font-mono-num">{videosWatched}</span> סרטונים
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={onRefreshHaluachUser}
                    disabled={isRefreshingUser}
                    title="רענן נתוני צפייה מערוץ הלוח"
                    className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingUser ? 'animate-spin' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={onLogoutHaluachUser}
                    title="החלף משתמש"
                    className="p-1.5 rounded-lg bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-600 border border-slate-200"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {availableBonuses > 0 ? (
                <button
                  type="button"
                  onClick={onClaimVideoBonus}
                  disabled={isClaimingBonus}
                  className="mt-2.5 glossy-btn w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-emerald-500 to-amber-500 hover:from-emerald-600 hover:to-amber-600 disabled:opacity-60 text-white font-display font-bold text-xs sm:text-sm px-3 py-2 shadow-md border-b-2 border-emerald-700"
                >
                  <Gift className="w-4 h-4 shrink-0" />
                  <span>
                    {isClaimingBonus
                      ? 'מעדכן בונוס...'
                      : `קבל +${VIDEO_BONUS_COINS} מטבעות בונוס חינם! (${availableBonuses} זמין)`}
                  </span>
                </button>
              ) : (
                <div className="mt-2">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 mb-1">
                    <span>
                      בונוס חינם (+{VIDEO_BONUS_COINS} מטבעות) כל {VIDEOS_PER_BONUS} סרטונים
                    </span>
                    <span className="font-mono-num text-sky-700">
                      {videosInCurrentTier}/{VIDEOS_PER_BONUS}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-l from-sky-500 to-amber-500 transition-all duration-300"
                      style={{ width: `${videosProgressPct}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                    <span>עוד {haluachUser.videos_for_next_bonus} סרטונים לבונוס הבא</span>
                    <a
                      href={HALUACH_CHANNEL_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-sky-600 hover:text-sky-700"
                    >
                      <span>לצפייה בערוץ</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              )}

              {bonusNotice && (
                <div className="mt-2 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-xs font-bold text-emerald-700 text-center">
                  {bonusNotice}
                </div>
              )}
            </div>
          )}

          {highScores.bestScore > 0 && (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-slate-500">
              <span>
                שיא אישי:{' '}
                <strong className="font-mono-num text-slate-900">
                  {highScores.bestScore.toLocaleString('he-IL')}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                מרחק שיא:{' '}
                <strong className="font-mono-num text-slate-900">
                  {highScores.bestDistance.toLocaleString('he-IL')} מ׳
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                משחקים:{' '}
                <strong className="font-mono-num text-slate-900">
                  {highScores.totalRuns.toLocaleString('he-IL')}
                </strong>
              </span>
            </div>
          )}

          {/* Stage Selector Strip */}
          <div className="mt-4 w-full text-right">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-1.5">
              <span>בחירת שלב פתיחה</span>
              <span>
                נפתחו {progression.unlockedStage}/{GAME_STAGES.length} שלבים
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {GAME_STAGES.map((stage) => {
                const isUnlocked = stage.id <= progression.unlockedStage;
                const isSelected = progression.selectedStartStage === stage.id;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => onSelectStartStage(stage.id)}
                    className={`flex flex-col items-center justify-center rounded-xl px-2 py-2 border text-center transition-all ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                        : isUnlocked
                          ? 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                          : 'bg-slate-100/70 text-slate-400 border-slate-200 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center gap-1 font-display text-xs font-bold">
                      {!isUnlocked && <Lock className="w-3 h-3 shrink-0" />}
                      <span>שלב {stage.id}</span>
                    </div>
                    <span className="text-[10px] leading-tight mt-0.5 truncate max-w-full">
                      {isUnlocked ? stage.name.split(' ')[0] : `${stage.unlockDistance} מ׳`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Actions */}
          <div className="mt-4 w-full space-y-2.5">
            <button
              type="button"
              onClick={onStartGame}
              className="glossy-btn w-full flex items-center justify-center gap-2 min-h-[52px] px-5 py-3 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-display font-bold text-lg shadow-lg border-b-4 border-orange-700 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>התחל שלב {progression.selectedStartStage}</span>
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onOpenShop}
                className="glossy-btn flex items-center justify-center gap-1.5 min-h-[46px] px-3 py-2.5 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-display font-bold text-xs sm:text-sm shadow-md border-b-4 border-sky-800 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>דמויות ושדרוגים</span>
              </button>

              <button
                type="button"
                onClick={onOpenAchievements}
                className="glossy-btn flex items-center justify-center gap-1.5 min-h-[46px] px-3 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-display font-bold text-xs sm:text-sm shadow-md border-b-4 border-amber-700 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
              >
                <Trophy className="w-4 h-4 shrink-0" />
                <span>הישגים</span>
                <span className="font-mono-num text-[11px] rounded-md bg-black/15 px-1.5 py-0.5">
                  {progression.unlockedAchievements.length}/{ACHIEVEMENTS_LIST.length}
                </span>
              </button>
            </div>
          </div>

          {/* 3D Controls Guide */}
          <div className="mt-5 pt-4 border-t border-slate-100 w-full grid grid-cols-3 gap-3 text-center">
            <div className="flex flex-col items-center gap-1">
              <span className="flex items-center justify-center w-8 h-8 rounded-xl bg-sky-50 text-sky-600">
                <ArrowLeftRight className="w-4 h-4" />
              </span>
              <span className="text-xs font-medium text-slate-700">מעבר נתיבים</span>
              <span className="text-[11px] text-slate-400">חצים ימין / שמאל</span>
            </div>

            <div className="flex flex-col items-center gap-1">
              <span className="flex items-center justify-center w-8 h-8 rounded-xl bg-sky-50 text-sky-600">
                <ArrowUp className="w-4 h-4" />
              </span>
              <span className="text-xs font-medium text-slate-700">קפיצה וסלטה</span>
              <span className="text-[11px] text-slate-400">רווח / חץ מעלה</span>
            </div>

            <div className="flex flex-col items-center gap-1">
              <span className="flex items-center justify-center w-8 h-8 rounded-xl bg-orange-50 text-orange-600">
                <ArrowDown className="w-4 h-4" />
              </span>
              <span className="text-xs font-medium text-slate-700">החלקה מתחת לגשר</span>
              <span className="text-[11px] text-slate-400">חץ מטה / גרירה</span>
            </div>
          </div>
        </div>
      </div>

      <div className="h-2" aria-hidden="true" />
    </div>
  );
}
