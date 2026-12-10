/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AchievementsModal } from './components/AchievementsModal';
import { AvatarShopModal } from './components/AvatarShopModal';
import { ChannelAuthGate } from './components/ChannelAuthGate';
import { ChannelSettingsModal } from './components/ChannelSettingsModal';
import { GameCanvas, GameControllerRef } from './components/GameCanvas';
import { GameHUD } from './components/GameHUD';
import { GameOverOverlay } from './components/GameOverOverlay';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PauseOverlay } from './components/PauseOverlay';
import { TitleOverlay } from './components/TitleOverlay';
import {
  AVATAR_SKINS,
  AchievementId,
  AchievementMeta,
  AvatarSkinId,
  ChannelConfig,
  CharacterId,
  FloatingPopupEvent,
  GAME_STAGES,
  GameState,
  HighScores,
  MAX_LIVES,
  PlayerProgression,
  PowerUpBannerEvent,
  RunStats,
  SPECIAL_CHARACTERS,
  UPGRADE_META_LIST,
  UpgradeId,
} from './types/game';
import { findNewlyUnlockedAchievements } from './utils/achievements';
import { MusicMood, arcadeAudio } from './utils/audio';
import {
  HaluachUserProfile,
  VIDEO_BONUS_COINS,
  claimVideoBonus,
  clearSavedHaluachUid,
  extractUidFromUrl,
  getSavedHaluachUid,
  saveGameScore,
  saveHaluachUid,
  verifyHaluachUser,
} from './utils/haluachApi';
import {
  loadChannelConfig,
  loadHighScores,
  loadMusicMuted,
  loadMuted,
  loadProgression,
  loadTutorialSeen,
  saveChannelConfig,
  saveHighScores,
  saveMusicMuted,
  saveMuted,
  saveProgression,
  saveTutorialSeen,
} from './utils/storage';

const INITIAL_STATS: RunStats = {
  score: 0,
  distance: 0,
  tokensCollected: 0,
  coinsEarned: 0,
  powerUpsUsed: 0,
  combo: 0,
  maxCombo: 0,
  lives: MAX_LIVES,
  maxLives: MAX_LIVES,
  stage: 1,
  stageName: GAME_STAGES[0].name,
  speedMultiplier: 1,
  activePowerUps: [],
};

export default function App() {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [runId, setRunId] = useState(1);
  const [highScores, setHighScores] = useState<HighScores>(() => loadHighScores());
  const [progression, setProgression] = useState<PlayerProgression>(() =>
    loadProgression(loadHighScores())
  );
  const [stats, setStats] = useState<RunStats>(INITIAL_STATS);
  const [channelConfig, setChannelConfig] = useState<ChannelConfig>(() => loadChannelConfig());
  const [isMuted, setIsMuted] = useState<boolean>(() => {
    const m = loadMuted();
    arcadeAudio.setMuted(m);
    return m;
  });
  const [isMusicMuted, setIsMusicMuted] = useState<boolean>(() => {
    const mm = loadMusicMuted();
    arcadeAudio.setMusicMuted(mm);
    return mm;
  });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [achievementsOpen, setAchievementsOpen] = useState(false);
  const [runUnlockedAchievements, setRunUnlockedAchievements] = useState<AchievementMeta[]>([]);
  const [launchToast, setLaunchToast] = useState<{ key: number; stage: number; name: string } | null>(null);
  const [banner, setBanner] = useState<PowerUpBannerEvent | null>(null);
  const [floatingPopups, setFloatingPopups] = useState<FloatingPopupEvent[]>([]);
  const [showTutorial, setShowTutorial] = useState(false);

  // Haluach channel membership & 5-video bonus state
  const [haluachUser, setHaluachUser] = useState<HaluachUserProfile | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isClaimingBonus, setIsClaimingBonus] = useState<boolean>(false);
  const [isRefreshingUser, setIsRefreshingUser] = useState<boolean>(false);
  const [bonusNotice, setBonusNotice] = useState<string | null>(null);
  const haluachUserRef = useRef<HaluachUserProfile | null>(null);
  haluachUserRef.current = haluachUser;

  const controllerRef = useRef<GameControllerRef | null>(null);
  const bannerTimerRef = useRef<number | null>(null);
  const launchTimerRef = useRef<number | null>(null);
  const tutorialTimerRef = useRef<number | null>(null);
  const popupTimersRef = useRef<Map<number, number>>(new Map());
  const achBannerSeqRef = useRef(10000);
  const highScoresRef = useRef<HighScores>(highScores);
  const progressionRef = useRef<PlayerProgression>(progression);
  const unlockedAchRef = useRef<Set<AchievementId>>(new Set(progression.unlockedAchievements));

  highScoresRef.current = highScores;
  progressionRef.current = progression;

  useEffect(() => {
    // Sync retroactive achievements for returning players with existing HighScores
    const retroactive = findNewlyUnlockedAchievements(unlockedAchRef.current, {
      progression: progressionRef.current,
      highScores: highScoresRef.current,
    });
    if (retroactive.length > 0) {
      retroactive.forEach((a) => unlockedAchRef.current.add(a.id));
      const bonus = retroactive.reduce((sum, a) => sum + a.rewardCoins, 0);
      setProgression((prev) => {
        const next: PlayerProgression = {
          ...prev,
          walletCoins: prev.walletCoins + bonus,
          unlockedAchievements: Array.from(
            new Set([...prev.unlockedAchievements, ...retroactive.map((a) => a.id)])
          ),
        };
        saveProgression(next);
        return next;
      });
    }

    const unlockOnce = () => {
      arcadeAudio.unlock();
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });

    const popupTimers = popupTimersRef.current;
    return () => {
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
      if (bannerTimerRef.current !== null) {
        window.clearTimeout(bannerTimerRef.current);
      }
      if (launchTimerRef.current !== null) {
        window.clearTimeout(launchTimerRef.current);
      }
      if (tutorialTimerRef.current !== null) {
        window.clearTimeout(tutorialTimerRef.current);
      }
      popupTimers.forEach((t) => window.clearTimeout(t));
      popupTimers.clear();
    };
  }, []);

  // Auto-verify Haluach channel user from URL ?uid= or saved localStorage
  useEffect(() => {
    let cancelled = false;
    async function initAuth() {
      const candidate = extractUidFromUrl() || getSavedHaluachUid();
      if (!candidate) {
        if (!cancelled) setIsCheckingAuth(false);
        return;
      }
      setIsCheckingAuth(true);
      try {
        const profile = await verifyHaluachUser(candidate);
        if (cancelled) return;
        if (profile) {
          saveHaluachUid(profile.user_id);
          setHaluachUser(profile);
          setAuthError(null);
        } else {
          clearSavedHaluachUid();
          setHaluachUser(null);
        }
      } catch {
        if (!cancelled) {
          setAuthError('שגיאת תקשורת מול שרת ערוץ הלוח. נסה שוב.');
        }
      } finally {
        if (!cancelled) setIsCheckingAuth(false);
      }
    }
    initAuth();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleVerifyIdentifier = useCallback(async (identifier: string) => {
    setIsCheckingAuth(true);
    setAuthError(null);
    try {
      const profile = await verifyHaluachUser(identifier);
      if (profile) {
        saveHaluachUid(profile.user_id);
        setHaluachUser(profile);
        arcadeAudio.playPowerUp();
      } else {
        setAuthError(
          'לא נמצא משתמש רשום בערוץ הלוח עם הפרטים האלו. היכנס קודם לערוץ הלוח כדי להירשם ולהסתנכרן.'
        );
      }
    } catch {
      setAuthError('שגיאת תקשורת מול שרת ערוץ הלוח. נסה שוב בעוד רגע.');
    } finally {
      setIsCheckingAuth(false);
    }
  }, []);

  const handleRefreshHaluachUser = useCallback(async () => {
    const uid = haluachUserRef.current?.user_id;
    if (!uid) return;
    setIsRefreshingUser(true);
    try {
      const profile = await verifyHaluachUser(uid);
      if (profile) {
        setHaluachUser(profile);
      }
    } finally {
      setIsRefreshingUser(false);
    }
  }, []);

  const handleLogoutHaluachUser = useCallback(() => {
    clearSavedHaluachUid();
    setHaluachUser(null);
    setBonusNotice(null);
    setAuthError(null);
    setGameState('TITLE_MENU');
  }, []);

  const handleClaimVideoBonus = useCallback(async () => {
    const user = haluachUserRef.current;
    if (!user || isClaimingBonus) return;
    setIsClaimingBonus(true);
    setBonusNotice(null);
    try {
      const res = await claimVideoBonus(user.user_id);
      if (res.claimed) {
        const added = res.bonus_coins || VIDEO_BONUS_COINS;
        arcadeAudio.playNewRecord();
        setProgression((prev) => {
          const next: PlayerProgression = {
            ...prev,
            walletCoins: prev.walletCoins + added,
          };
          saveProgression(next);
          return next;
        });
        setHaluachUser((prev) =>
          prev
            ? {
                ...prev,
                videos_watched: res.videos_watched ?? prev.videos_watched,
                game_bonus_claimed_count:
                  res.game_bonus_claimed_count ?? prev.game_bonus_claimed_count + 1,
                available_video_bonuses: res.available_video_bonuses ?? 0,
                videos_for_next_bonus: res.videos_for_next_bonus ?? 5,
              }
            : null
        );
        setBonusNotice(`🎉 קיבלת +${added} מטבעות בונוס חינם לארנק!`);
      } else {
        setBonusNotice('צפה ב-5 סרטונים בערוץ הלוח כדי לפתוח בונוס חינם.');
      }
    } catch {
      setBonusNotice('שגיאה בקבלת הבונוס. נסה שוב.');
    } finally {
      setIsClaimingBonus(false);
    }
  }, [isClaimingBonus]);

  // Adaptive music mood synced with game state, boss chases, smash blitz & turbo
  const isBossChase = Boolean(stats.chase?.active);
  const isSmashMode = (stats.smashModeRemaining ?? 0) > 0;
  const isTurboActive = stats.activePowerUps.some((p) => p.type === 'turbo');

  useEffect(() => {
    let mood: MusicMood = 'off';
    if (gameState === 'TITLE_MENU') {
      mood = 'menu';
    } else if (gameState === 'PLAYING') {
      if (isBossChase) {
        mood = 'boss';
      } else if (isSmashMode) {
        mood = 'smash';
      } else if (isTurboActive) {
        mood = 'turbo';
      } else {
        mood = 'normal';
      }
    }
    arcadeAudio.setMusicMood(mood);
  }, [gameState, isBossChase, isSmashMode, isTurboActive]);

  const dismissTutorial = useCallback(() => {
    setShowTutorial(false);
    saveTutorialSeen();
    if (tutorialTimerRef.current !== null) {
      window.clearTimeout(tutorialTimerRef.current);
      tutorialTimerRef.current = null;
    }
  }, []);

  const handleFloatingPopup = useCallback((popup: FloatingPopupEvent) => {
    setFloatingPopups((prev) => [...prev.slice(-7), popup]);
    const timer = window.setTimeout(() => {
      popupTimersRef.current.delete(popup.id);
      setFloatingPopups((prev) => prev.filter((item) => item.id !== popup.id));
    }, 900);
    popupTimersRef.current.set(popup.id, timer);
  }, []);

  const clearBanner = useCallback(() => {
    if (bannerTimerRef.current !== null) {
      window.clearTimeout(bannerTimerRef.current);
      bannerTimerRef.current = null;
    }
    setBanner(null);
  }, []);

  const handleStartGame = useCallback(() => {
    arcadeAudio.unlock();
    arcadeAudio.playClick();
    clearBanner();
    setFloatingPopups([]);
    setRunUnlockedAchievements([]);
    const startStage = progression.selectedStartStage;
    const stageMeta = GAME_STAGES[startStage - 1] || GAME_STAGES[0];
    setStats({
      ...INITIAL_STATS,
      stage: startStage,
      stageName: stageMeta.name,
    });
    setRunId((id) => id + 1);
    setGameState('PLAYING');

    if (!loadTutorialSeen()) {
      setShowTutorial(true);
      if (tutorialTimerRef.current !== null) {
        window.clearTimeout(tutorialTimerRef.current);
      }
      tutorialTimerRef.current = window.setTimeout(() => {
        setShowTutorial(false);
        saveTutorialSeen();
        tutorialTimerRef.current = null;
      }, 4800);
    }

    if (launchTimerRef.current !== null) {
      window.clearTimeout(launchTimerRef.current);
    }
    setLaunchToast({ key: Date.now(), stage: startStage, name: stageMeta.name });
    launchTimerRef.current = window.setTimeout(() => {
      setLaunchToast(null);
      launchTimerRef.current = null;
    }, 1500);
  }, [clearBanner, progression.selectedStartStage]);

  const handleGoHome = useCallback(() => {
    arcadeAudio.playClick();
    clearBanner();
    setFloatingPopups([]);
    setShowTutorial(false);
    setLaunchToast(null);
    setRunId((id) => id + 1);
    setGameState('TITLE_MENU');
  }, [clearBanner]);

  const handleTogglePause = useCallback(() => {
    arcadeAudio.playClick();
    setGameState((prev) => {
      if (prev === 'PLAYING') return 'PAUSED';
      if (prev === 'PAUSED') return 'PLAYING';
      return prev;
    });
  }, []);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      arcadeAudio.setMuted(next);
      saveMuted(next);
      if (!next) {
        arcadeAudio.unlock();
        arcadeAudio.playClick();
      }
      return next;
    });
  }, []);

  const handleToggleMusic = useCallback(() => {
    setIsMusicMuted((prev) => {
      const next = !prev;
      arcadeAudio.setMusicMuted(next);
      saveMusicMuted(next);
      if (!next) {
        arcadeAudio.unlock();
      }
      arcadeAudio.playClick();
      return next;
    });
  }, []);

  const handlePowerUpBanner = useCallback((event: PowerUpBannerEvent) => {
    setBanner(event);
    if (bannerTimerRef.current !== null) {
      window.clearTimeout(bannerTimerRef.current);
    }
    bannerTimerRef.current = window.setTimeout(() => {
      setBanner(null);
      bannerTimerRef.current = null;
    }, 2400);
  }, []);

  const handleStageUnlocked = useCallback((stage: number) => {
    setProgression((prev) => {
      if (stage <= prev.unlockedStage) return prev;
      const next = { ...prev, unlockedStage: Math.min(GAME_STAGES.length, stage) };
      saveProgression(next);
      return next;
    });
  }, []);

  const handleSelectStartStage = useCallback((stageId: number) => {
    arcadeAudio.playClick();
    setProgression((prev) => {
      if (stageId < 1 || stageId > prev.unlockedStage) return prev;
      const next = { ...prev, selectedStartStage: stageId };
      saveProgression(next);
      return next;
    });
  }, []);

  const handleBuyOrEquipCharacter = useCallback((charId: CharacterId) => {
    setProgression((prev) => {
      if (prev.unlockedCharacters.includes(charId)) {
        arcadeAudio.playClick();
        const next: PlayerProgression = { ...prev, selectedCharacter: charId };
        saveProgression(next);
        return next;
      }
      const meta = SPECIAL_CHARACTERS.find((c) => c.id === charId);
      if (!meta || prev.walletCoins < meta.price) return prev;
      arcadeAudio.playPowerUp();
      const next: PlayerProgression = {
        ...prev,
        walletCoins: prev.walletCoins - meta.price,
        unlockedCharacters: [...prev.unlockedCharacters, charId],
        selectedCharacter: charId,
      };
      saveProgression(next);
      return next;
    });
  }, []);

  const handleBuyOrEquipSkin = useCallback((skinId: AvatarSkinId) => {
    setProgression((prev) => {
      if (prev.unlockedSkins.includes(skinId)) {
        arcadeAudio.playClick();
        const next: PlayerProgression = {
          ...prev,
          selectedSkin: skinId,
          selectedCharacter: 'classic_runner',
        };
        saveProgression(next);
        return next;
      }
      const meta = AVATAR_SKINS.find((s) => s.id === skinId);
      if (!meta || prev.walletCoins < meta.price) return prev;
      arcadeAudio.playPowerUp();
      const next: PlayerProgression = {
        ...prev,
        walletCoins: prev.walletCoins - meta.price,
        unlockedSkins: [...prev.unlockedSkins, skinId],
        selectedSkin: skinId,
        selectedCharacter: 'classic_runner',
      };
      saveProgression(next);
      return next;
    });
  }, []);

  const handleUpgradeSkill = useCallback((upgradeId: UpgradeId) => {
    setProgression((prev) => {
      const meta = UPGRADE_META_LIST.find((u) => u.id === upgradeId);
      if (!meta) return prev;
      const level = prev.upgrades[upgradeId];
      if (level >= meta.maxLevel) return prev;
      const cost = meta.baseCost + level * meta.costStep;
      if (prev.walletCoins < cost) return prev;
      arcadeAudio.playPowerUp();
      const next: PlayerProgression = {
        ...prev,
        walletCoins: prev.walletCoins - cost,
        upgrades: {
          ...prev.upgrades,
          [upgradeId]: level + 1,
        },
      };
      saveProgression(next);
      return next;
    });
  }, []);

  const handleStatsUpdate = useCallback(
    (nextStats: RunStats) => {
      setStats(nextStats);
      const newlyUnlocked = findNewlyUnlockedAchievements(unlockedAchRef.current, {
        progression: progressionRef.current,
        highScores: highScoresRef.current,
        activeRunStats: nextStats,
      });
      if (newlyUnlocked.length > 0) {
        newlyUnlocked.forEach((a) => unlockedAchRef.current.add(a.id));
        const bonusCoins = newlyUnlocked.reduce((sum, a) => sum + a.rewardCoins, 0);
        setProgression((prev) => {
          const next: PlayerProgression = {
            ...prev,
            walletCoins: prev.walletCoins + bonusCoins,
            unlockedAchievements: Array.from(
              new Set([...prev.unlockedAchievements, ...newlyUnlocked.map((a) => a.id)])
            ),
          };
          saveProgression(next);
          return next;
        });
        setRunUnlockedAchievements((prev) => [...prev, ...newlyUnlocked]);
        arcadeAudio.playNewRecord();
        handlePowerUpBanner({
          id: achBannerSeqRef.current++,
          kind: 'achievement',
          title:
            newlyUnlocked.length === 1
              ? `הישג נפתח: ${newlyUnlocked[0].title}`
              : `נפתחו ${newlyUnlocked.length} הישגים חדשים!`,
          subtitle: `+${bonusCoins.toLocaleString('he-IL')} מטבעות בונוס נוספו לארנק!`,
        });
      }
    },
    [handlePowerUpBanner]
  );

  const handleEndingStart = useCallback(() => {
    clearBanner();
    setLaunchToast(null);
    setGameState('ENDING');
  }, [clearBanner]);

  const handleGameOver = useCallback(
    (finalStats: RunStats) => {
      clearBanner();
      const prevScores = highScoresRef.current;
      const isNewRecord = finalStats.score > prevScores.bestScore && finalStats.score > 0;
      if (isNewRecord) {
        arcadeAudio.playNewRecord();
      }
      const updatedScores: HighScores = {
        bestScore: Math.max(prevScores.bestScore, finalStats.score),
        bestDistance: Math.max(prevScores.bestDistance, finalStats.distance),
        totalTokens: prevScores.totalTokens + finalStats.tokensCollected,
        totalRuns: prevScores.totalRuns + 1,
      };
      saveHighScores(updatedScores);
      setHighScores(updatedScores);
      setStats({ ...finalStats, isNewRecord });

      if (haluachUserRef.current?.user_id && finalStats.score > 0) {
        saveGameScore(haluachUserRef.current.user_id, finalStats.score);
      }

      setProgression((prev) => {
        const nextBase: PlayerProgression = {
          ...prev,
          walletCoins: prev.walletCoins + Math.max(0, finalStats.coinsEarned),
          unlockedStage: Math.max(prev.unlockedStage, finalStats.stage),
          totalDistance: prev.totalDistance + Math.max(0, finalStats.distance),
          totalSmashes: prev.totalSmashes + Math.max(0, finalStats.totalSmashesInRun ?? 0),
          totalBossesDefeated:
            prev.totalBossesDefeated + Math.max(0, finalStats.bossesDefeatedInRun ?? 0),
          bestCombo: Math.max(prev.bestCombo, finalStats.maxCombo),
        };
        const newlyAtEnd = findNewlyUnlockedAchievements(unlockedAchRef.current, {
          progression: nextBase,
          highScores: updatedScores,
        });
        if (newlyAtEnd.length > 0) {
          newlyAtEnd.forEach((a) => unlockedAchRef.current.add(a.id));
          const bonusCoins = newlyAtEnd.reduce((sum, a) => sum + a.rewardCoins, 0);
          nextBase.walletCoins += bonusCoins;
          nextBase.unlockedAchievements = Array.from(
            new Set([...nextBase.unlockedAchievements, ...newlyAtEnd.map((a) => a.id)])
          );
          setRunUnlockedAchievements((prevRun) => [...prevRun, ...newlyAtEnd]);
        }
        saveProgression(nextBase);
        return nextBase;
      });
      setGameState('GAME_OVER');
    },
    [clearBanner]
  );

  const handleSaveChannelConfig = useCallback((next: ChannelConfig) => {
    arcadeAudio.playClick();
    setChannelConfig(next);
    saveChannelConfig(next);
  }, []);

  return (
    <main className="relative w-full h-[100dvh] overflow-hidden bg-sky-500 select-none">
      {/* Full-viewport 60fps Game World */}
      <GameCanvas
        gameState={gameState}
        runId={runId}
        bestScore={highScores.bestScore}
        selectedSkin={progression.selectedSkin}
        selectedCharacter={progression.selectedCharacter}
        upgrades={progression.upgrades}
        startingStage={progression.selectedStartStage}
        channelConfig={channelConfig}
        controllerRef={controllerRef}
        onStatsUpdate={handleStatsUpdate}
        onPowerUpBanner={handlePowerUpBanner}
        onFloatingPopup={handleFloatingPopup}
        onControlAction={dismissTutorial}
        onStageUnlocked={handleStageUnlocked}
        onEndingStart={handleEndingStart}
        onGameOver={handleGameOver}
        onTogglePause={handleTogglePause}
      />

      {/* Active Play / Pause HUD */}
      {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
        <GameHUD
          stats={stats}
          isPaused={gameState === 'PAUSED'}
          isMuted={isMuted}
          isMusicMuted={isMusicMuted}
          channelConfig={channelConfig}
          banner={banner}
          floatingPopups={floatingPopups}
          showTutorial={showTutorial}
          onTogglePause={handleTogglePause}
          onToggleMute={handleToggleMute}
          onToggleMusic={handleToggleMusic}
          onMoveLeft={() => {
            dismissTutorial();
            controllerRef.current?.moveLeft();
          }}
          onMoveRight={() => {
            dismissTutorial();
            controllerRef.current?.moveRight();
          }}
          onJump={() => {
            dismissTutorial();
            controllerRef.current?.jump();
          }}
          onSlideStart={() => {
            dismissTutorial();
            controllerRef.current?.slideStart();
          }}
          onSlideEnd={() => controllerRef.current?.slideEnd()}
        />
      )}

      {/* Animated Launch Banner on Game Start */}
      {gameState === 'PLAYING' && launchToast && (
        <div
          key={launchToast.key}
          className="pointer-events-none fixed inset-x-0 top-24 z-30 flex justify-center px-4"
        >
          <div className="rounded-3xl bg-slate-900/92 text-white px-7 py-4 shadow-2xl border border-white/20 text-center animate-[launchBannerPop_1500ms_cubic-bezier(0.16,1,0.3,1)_forwards]">
            <div className="text-xs font-bold text-sky-300">שלב {launchToast.stage} · {launchToast.name}</div>
            <div className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight mt-0.5">
              הכן... יוצאים לדרך!
            </div>
          </div>
        </div>
      )}

      {/* Brief Peripheral Red Flash on Non-Fatal Obstacle Collision */}
      {gameState === 'PLAYING' && banner?.kind === 'foul' && (
        <div
          key={`foul-flash-${banner.id}`}
          className="pointer-events-none fixed inset-0 z-20 bg-rose-500/55 animate-[crashFlash_360ms_ease-out_forwards]"
        />
      )}

      {/* Dramatic Crash Flash & Slow-Motion Game Over Transition */}
      {gameState === 'ENDING' && (
        <>
          <div className="pointer-events-none fixed inset-0 z-20 bg-rose-500 animate-[crashFlash_650ms_ease-out_forwards]" />
          <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center px-4">
            <div className="rounded-3xl bg-slate-950/90 text-white px-8 py-5 shadow-2xl border border-rose-400/50 text-center animate-[cardPopIn_340ms_cubic-bezier(0.16,1,0.3,1)]">
              <div className="font-display text-3xl sm:text-5xl font-extrabold text-rose-400 tracking-tight">
                נגמר המשחק!
              </div>
              <div className="mt-1 text-sm sm:text-base font-medium text-slate-200">
                ניקוד: <span className="font-mono-num font-bold text-white">{stats.score.toLocaleString('he-IL')}</span>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Title Screen */}
      {gameState === 'TITLE_MENU' && (
        <TitleOverlay
          channelConfig={channelConfig}
          highScores={highScores}
          progression={progression}
          haluachUser={haluachUser}
          isClaimingBonus={isClaimingBonus}
          isRefreshingUser={isRefreshingUser}
          bonusNotice={bonusNotice}
          isMuted={isMuted}
          isMusicMuted={isMusicMuted}
          onStartGame={handleStartGame}
          onOpenShop={() => {
            arcadeAudio.playClick();
            setShopOpen(true);
          }}
          onOpenAchievements={() => {
            arcadeAudio.playClick();
            setAchievementsOpen(true);
          }}
          onSelectStartStage={handleSelectStartStage}
          onOpenSettings={() => {
            arcadeAudio.playClick();
            setSettingsOpen(true);
          }}
          onToggleMute={handleToggleMute}
          onToggleMusic={handleToggleMusic}
          onClaimVideoBonus={handleClaimVideoBonus}
          onRefreshHaluachUser={handleRefreshHaluachUser}
          onLogoutHaluachUser={handleLogoutHaluachUser}
        />
      )}

      {/* Haluach Channel Membership Gate */}
      {!haluachUser && (
        <ChannelAuthGate
          channelConfig={channelConfig}
          isChecking={isCheckingAuth}
          errorMessage={authError}
          onVerifyIdentifier={handleVerifyIdentifier}
        />
      )}

      {/* Pause Modal */}
      {gameState === 'PAUSED' && (
        <PauseOverlay
          channelConfig={channelConfig}
          onResume={handleTogglePause}
          onRestart={handleStartGame}
          onGoHome={handleGoHome}
        />
      )}

      {/* Game Over & Channel Promo CTA */}
      {gameState === 'GAME_OVER' && (
        <GameOverOverlay
          stats={stats}
          highScores={highScores}
          walletCoins={progression.walletCoins}
          runAchievements={runUnlockedAchievements}
          channelConfig={channelConfig}
          onPlayAgain={handleStartGame}
          onOpenShop={() => {
            arcadeAudio.playClick();
            setShopOpen(true);
          }}
          onOpenAchievements={() => {
            arcadeAudio.playClick();
            setAchievementsOpen(true);
          }}
          onGoHome={handleGoHome}
          onOpenSettings={() => {
            arcadeAudio.playClick();
            setSettingsOpen(true);
          }}
        />
      )}

      {/* Avatar Upgrades, Special Characters & Skins Store Modal */}
      {shopOpen && (
        <AvatarShopModal
          progression={progression}
          onBuyOrEquipCharacter={handleBuyOrEquipCharacter}
          onBuyOrEquipSkin={handleBuyOrEquipSkin}
          onUpgradeSkill={handleUpgradeSkill}
          onClose={() => {
            arcadeAudio.playClick();
            setShopOpen(false);
          }}
        />
      )}

      {/* Achievements & Coin Rewards Modal */}
      {achievementsOpen && (
        <AchievementsModal
          progression={progression}
          highScores={highScores}
          onClose={() => {
            arcadeAudio.playClick();
            setAchievementsOpen(false);
          }}
        />
      )}

      {/* Channel Owner Customization Modal */}
      {settingsOpen && (
        <ChannelSettingsModal
          config={channelConfig}
          onSave={handleSaveChannelConfig}
          onClose={() => {
            arcadeAudio.playClick();
            setSettingsOpen(false);
          }}
        />
      )}

      {/* Offline PWA Status Banner */}
      <OfflineIndicator />
    </main>
  );
}
