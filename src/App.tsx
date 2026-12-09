/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AvatarShopModal } from './components/AvatarShopModal';
import { ChannelSettingsModal } from './components/ChannelSettingsModal';
import { GameCanvas, GameControllerRef } from './components/GameCanvas';
import { GameHUD } from './components/GameHUD';
import { GameOverOverlay } from './components/GameOverOverlay';
import { PauseOverlay } from './components/PauseOverlay';
import { TitleOverlay } from './components/TitleOverlay';
import {
  AVATAR_SKINS,
  AvatarSkinId,
  ChannelConfig,
  GAME_STAGES,
  GameState,
  HighScores,
  MAX_LIVES,
  PlayerProgression,
  PowerUpBannerEvent,
  RunStats,
  UPGRADE_META_LIST,
  UpgradeId,
} from './types/game';
import { arcadeAudio } from './utils/audio';
import {
  loadChannelConfig,
  loadHighScores,
  loadMuted,
  loadProgression,
  saveChannelConfig,
  saveHighScores,
  saveMuted,
  saveProgression,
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
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [launchToast, setLaunchToast] = useState<{ key: number; stage: number; name: string } | null>(null);
  const [banner, setBanner] = useState<PowerUpBannerEvent | null>(null);

  const controllerRef = useRef<GameControllerRef | null>(null);
  const bannerTimerRef = useRef<number | null>(null);
  const launchTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (bannerTimerRef.current !== null) {
        window.clearTimeout(bannerTimerRef.current);
      }
      if (launchTimerRef.current !== null) {
        window.clearTimeout(launchTimerRef.current);
      }
    };
  }, []);

  const clearBanner = useCallback(() => {
    if (bannerTimerRef.current !== null) {
      window.clearTimeout(bannerTimerRef.current);
      bannerTimerRef.current = null;
    }
    setBanner(null);
  }, []);

  const handleStartGame = useCallback(() => {
    arcadeAudio.playClick();
    clearBanner();
    const startStage = progression.selectedStartStage;
    const stageMeta = GAME_STAGES[startStage - 1] || GAME_STAGES[0];
    setStats({
      ...INITIAL_STATS,
      stage: startStage,
      stageName: stageMeta.name,
    });
    setRunId((id) => id + 1);
    setGameState('PLAYING');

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
      if (!next) arcadeAudio.playClick();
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

  const handleBuyOrEquipSkin = useCallback((skinId: AvatarSkinId) => {
    setProgression((prev) => {
      if (prev.unlockedSkins.includes(skinId)) {
        arcadeAudio.playClick();
        const next = { ...prev, selectedSkin: skinId };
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

  const handleEndingStart = useCallback(() => {
    clearBanner();
    setLaunchToast(null);
    setGameState('ENDING');
  }, [clearBanner]);

  const handleGameOver = useCallback(
    (finalStats: RunStats) => {
      clearBanner();
      setHighScores((prev) => {
        const isNewRecord = finalStats.score > prev.bestScore && finalStats.score > 0;
        if (isNewRecord) {
          arcadeAudio.playNewRecord();
        }
        const updated: HighScores = {
          bestScore: Math.max(prev.bestScore, finalStats.score),
          bestDistance: Math.max(prev.bestDistance, finalStats.distance),
          totalTokens: prev.totalTokens + finalStats.tokensCollected,
          totalRuns: prev.totalRuns + 1,
        };
        saveHighScores(updated);
        setStats({ ...finalStats, isNewRecord });
        return updated;
      });
      setProgression((prev) => {
        const next: PlayerProgression = {
          ...prev,
          walletCoins: prev.walletCoins + Math.max(0, finalStats.coinsEarned),
          unlockedStage: Math.max(prev.unlockedStage, finalStats.stage),
        };
        saveProgression(next);
        return next;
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
        upgrades={progression.upgrades}
        startingStage={progression.selectedStartStage}
        channelConfig={channelConfig}
        controllerRef={controllerRef}
        onStatsUpdate={setStats}
        onPowerUpBanner={handlePowerUpBanner}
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
          channelConfig={channelConfig}
          banner={banner}
          onTogglePause={handleTogglePause}
          onToggleMute={handleToggleMute}
          onMoveLeft={() => controllerRef.current?.moveLeft()}
          onMoveRight={() => controllerRef.current?.moveRight()}
          onJump={() => controllerRef.current?.jump()}
          onSlideStart={() => controllerRef.current?.slideStart()}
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
          isMuted={isMuted}
          onStartGame={handleStartGame}
          onOpenShop={() => {
            arcadeAudio.playClick();
            setShopOpen(true);
          }}
          onSelectStartStage={handleSelectStartStage}
          onOpenSettings={() => {
            arcadeAudio.playClick();
            setSettingsOpen(true);
          }}
          onToggleMute={handleToggleMute}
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
          channelConfig={channelConfig}
          onPlayAgain={handleStartGame}
          onOpenShop={() => {
            arcadeAudio.playClick();
            setShopOpen(true);
          }}
          onGoHome={handleGoHome}
          onOpenSettings={() => {
            arcadeAudio.playClick();
            setSettingsOpen(true);
          }}
        />
      )}

      {/* Avatar Upgrades & Skins Store Modal */}
      {shopOpen && (
        <AvatarShopModal
          progression={progression}
          onBuyOrEquipSkin={handleBuyOrEquipSkin}
          onUpgradeSkill={handleUpgradeSkill}
          onClose={() => {
            arcadeAudio.playClick();
            setShopOpen(false);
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
    </main>
  );
}
