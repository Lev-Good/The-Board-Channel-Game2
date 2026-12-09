import { CHANNEL_DEFAULTS } from '../channelDefaults';
import {
  ACHIEVEMENTS_LIST,
  AchievementId,
  AvatarSkinId,
  ChannelConfig,
  CharacterId,
  GAME_STAGES,
  HighScores,
  PlayerProgression,
  SPECIAL_CHARACTERS,
} from '../types/game';

const SCORES_KEY = 'arutz_haluach_runner_scores_v1';
const CONFIG_KEY = 'arutz_haluach_runner_channel_v1';
const MUTE_KEY = 'arutz_haluach_runner_muted_v1';
const MUSIC_MUTE_KEY = 'arutz_haluach_runner_music_muted_v1';
const TUTORIAL_KEY = 'arutz_haluach_runner_tutorial_seen_v1';
const PROGRESSION_KEY = 'arutz_haluach_runner_progression_v1';

export const DEFAULT_CHANNEL_CONFIG: ChannelConfig = CHANNEL_DEFAULTS;

export const DEFAULT_HIGH_SCORES: HighScores = {
  bestScore: 0,
  bestDistance: 0,
  totalTokens: 0,
  totalRuns: 0,
};

export const DEFAULT_PROGRESSION: PlayerProgression = {
  walletCoins: 0,
  unlockedSkins: ['classic'],
  selectedSkin: 'classic',
  unlockedCharacters: ['classic_runner'],
  selectedCharacter: 'classic_runner',
  upgrades: {
    turbo: 0,
    magnet: 0,
    shield: 0,
    startShield: 0,
    coinBoost: 0,
  },
  unlockedStage: 1,
  selectedStartStage: 1,
  unlockedAchievements: [],
  totalDistance: 0,
  totalSmashes: 0,
  totalBossesDefeated: 0,
  bestCombo: 0,
};

export function loadHighScores(): HighScores {
  try {
    const raw = localStorage.getItem(SCORES_KEY);
    if (!raw) return DEFAULT_HIGH_SCORES;
    const parsed = JSON.parse(raw) as Partial<HighScores>;
    return {
      bestScore: Number(parsed.bestScore) || 0,
      bestDistance: Number(parsed.bestDistance) || 0,
      totalTokens: Number(parsed.totalTokens) || 0,
      totalRuns: Number(parsed.totalRuns) || 0,
    };
  } catch {
    return DEFAULT_HIGH_SCORES;
  }
}

export function saveHighScores(scores: HighScores): void {
  try {
    localStorage.setItem(SCORES_KEY, JSON.stringify(scores));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadProgression(existingScores?: HighScores): PlayerProgression {
  try {
    const raw = localStorage.getItem(PROGRESSION_KEY);
    if (!raw) {
      // Seed coins and unlocked stages from prior runs so returning players aren't empty-handed
      let seededStage = 1;
      const bestDist = existingScores?.bestDistance || 0;
      for (const stage of GAME_STAGES) {
        if (bestDist >= stage.unlockDistance) seededStage = stage.id;
      }
      return {
        ...DEFAULT_PROGRESSION,
        walletCoins: Math.max(0, existingScores?.totalTokens || 0),
        unlockedStage: seededStage,
        selectedStartStage: 1,
        totalDistance: bestDist,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PlayerProgression>;
    const validSkins: AvatarSkinId[] = ['classic', 'neon_cyber', 'golden_pro', 'crimson_ninja', 'cosmic_white'];
    const unlockedSkins: AvatarSkinId[] = Array.isArray(parsed.unlockedSkins)
      ? parsed.unlockedSkins.filter((s): s is AvatarSkinId => validSkins.includes(s))
      : ['classic'];
    if (!unlockedSkins.includes('classic')) unlockedSkins.unshift('classic');

    const validCharIds = new Set<string>(SPECIAL_CHARACTERS.map((c) => c.id));
    const unlockedCharacters: CharacterId[] = Array.isArray(parsed.unlockedCharacters)
      ? Array.from(
          new Set(
            parsed.unlockedCharacters.filter((c): c is CharacterId => validCharIds.has(c))
          )
        )
      : ['classic_runner'];
    if (!unlockedCharacters.includes('classic_runner')) unlockedCharacters.unshift('classic_runner');

    const selectedCharacter: CharacterId =
      parsed.selectedCharacter && unlockedCharacters.includes(parsed.selectedCharacter)
        ? parsed.selectedCharacter
        : 'classic_runner';

    const validAchIds = new Set<string>(ACHIEVEMENTS_LIST.map((a) => a.id));
    const unlockedAchievements: AchievementId[] = Array.isArray(parsed.unlockedAchievements)
      ? Array.from(
          new Set(
            parsed.unlockedAchievements.filter((id): id is AchievementId => validAchIds.has(id))
          )
        )
      : [];

    const selectedSkin =
      parsed.selectedSkin && unlockedSkins.includes(parsed.selectedSkin) ? parsed.selectedSkin : 'classic';
    const unlockedStage = Math.min(GAME_STAGES.length, Math.max(1, Number(parsed.unlockedStage) || 1));
    const selectedStartStage = Math.min(unlockedStage, Math.max(1, Number(parsed.selectedStartStage) || 1));

    return {
      walletCoins: Math.max(0, Number(parsed.walletCoins) || 0),
      unlockedSkins,
      selectedSkin,
      unlockedCharacters,
      selectedCharacter,
      upgrades: {
        turbo: Math.min(4, Math.max(0, Number(parsed.upgrades?.turbo) || 0)),
        magnet: Math.min(4, Math.max(0, Number(parsed.upgrades?.magnet) || 0)),
        shield: Math.min(4, Math.max(0, Number(parsed.upgrades?.shield) || 0)),
        startShield: Math.min(3, Math.max(0, Number(parsed.upgrades?.startShield) || 0)),
        coinBoost: Math.min(4, Math.max(0, Number(parsed.upgrades?.coinBoost) || 0)),
      },
      unlockedStage,
      selectedStartStage,
      unlockedAchievements,
      totalDistance: Math.max(existingScores?.bestDistance || 0, Number(parsed.totalDistance) || 0),
      totalSmashes: Math.max(0, Number(parsed.totalSmashes) || 0),
      totalBossesDefeated: Math.max(0, Number(parsed.totalBossesDefeated) || 0),
      bestCombo: Math.max(0, Number(parsed.bestCombo) || 0),
    };
  } catch {
    return DEFAULT_PROGRESSION;
  }
}

export function saveProgression(progression: PlayerProgression): void {
  try {
    localStorage.setItem(PROGRESSION_KEY, JSON.stringify(progression));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadChannelConfig(): ChannelConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) return DEFAULT_CHANNEL_CONFIG;
    const parsed = JSON.parse(raw) as Partial<ChannelConfig>;
    return {
      name: parsed.name?.trim() || DEFAULT_CHANNEL_CONFIG.name,
      tagline: parsed.tagline?.trim() || DEFAULT_CHANNEL_CONFIG.tagline,
      joinUrl: parsed.joinUrl?.trim() || '',
      ctaLabel: parsed.ctaLabel?.trim() || DEFAULT_CHANNEL_CONFIG.ctaLabel,
      customLogoDataUrl: parsed.customLogoDataUrl || null,
    };
  } catch {
    return DEFAULT_CHANNEL_CONFIG;
  }
}

export function saveChannelConfig(config: ChannelConfig): void {
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveMuted(muted: boolean): void {
  try {
    localStorage.setItem(MUTE_KEY, muted ? 'true' : 'false');
  } catch {
    // Ignore storage errors
  }
}

export function loadMusicMuted(): boolean {
  try {
    return localStorage.getItem(MUSIC_MUTE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveMusicMuted(muted: boolean): void {
  try {
    localStorage.setItem(MUSIC_MUTE_KEY, muted ? 'true' : 'false');
  } catch {
    // Ignore storage errors
  }
}

export function loadTutorialSeen(): boolean {
  try {
    return localStorage.getItem(TUTORIAL_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveTutorialSeen(): void {
  try {
    localStorage.setItem(TUTORIAL_KEY, 'true');
  } catch {
    // Ignore storage errors
  }
}

export function sanitizeExternalUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return null;
}
