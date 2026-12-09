export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'ENDING' | 'GAME_OVER';

export type PowerUpType = 'turbo' | 'magnet' | 'shield' | 'multiplier';

export interface PowerUpMeta {
  type: PowerUpType;
  title: string;
  subtitle: string;
  duration: number;
  color: string;
  glowColor: string;
}

export const POWER_UP_META: Record<PowerUpType, PowerUpMeta> = {
  turbo: {
    type: 'turbo',
    title: 'טורבו שידור',
    subtitle: 'טיסה מהירה וניפוץ מכשולים',
    duration: 6,
    color: '#FF5A36',
    glowColor: 'rgba(255, 90, 54, 0.35)',
  },
  magnet: {
    type: 'magnet',
    title: 'מגנט תוכן',
    subtitle: 'שואב את כל האסימונים אליך',
    duration: 8,
    color: '#0EA5E9',
    glowColor: 'rgba(14, 165, 233, 0.35)',
  },
  shield: {
    type: 'shield',
    title: 'מגן הלוח',
    subtitle: 'סופג התנגשות ומעניק בונוס',
    duration: 14,
    color: '#10B981',
    glowColor: 'rgba(16, 185, 129, 0.35)',
  },
  multiplier: {
    type: 'multiplier',
    title: 'סרטון ויראלי X3',
    subtitle: 'פי 3 נקודות על כל איסוף',
    duration: 8,
    color: '#F59E0B',
    glowColor: 'rgba(245, 158, 11, 0.35)',
  },
};

export interface ActivePowerUp {
  type: PowerUpType;
  remaining: number;
  duration: number;
}

export const MAX_LIVES = 3;

export type AvatarSkinId =
  | 'classic'
  | 'neon_cyber'
  | 'golden_pro'
  | 'crimson_ninja'
  | 'cosmic_white';

export interface AvatarSkinMeta {
  id: AvatarSkinId;
  name: string;
  description: string;
  price: number;
  primaryHex: string;
  accentHex: string;
  trimHex: string;
  glowHex: string;
  helmetHex: string;
}

export const AVATAR_SKINS: AvatarSkinMeta[] = [
  {
    id: 'classic',
    name: 'שדרן קלאסי',
    description: 'המדים הרשמיים של ערוץ הלוח',
    price: 0,
    primaryHex: '#0EA5E9',
    accentHex: '#FF5A36',
    trimHex: '#0F172A',
    glowHex: '#38BDF8',
    helmetHex: '#FFFFFF',
  },
  {
    id: 'neon_cyber',
    name: 'סייבר ניאון',
    description: 'חליפת לילה סגולה עם זוהר טורקיז',
    price: 35,
    primaryHex: '#7C3AED',
    accentHex: '#06B6D4',
    trimHex: '#0F172A',
    glowHex: '#22D3EE',
    helmetHex: '#1E1B4B',
  },
  {
    id: 'golden_pro',
    name: 'אלוף הזהב',
    description: 'שריון שחור עם עיטורי זהב מטאלי',
    price: 75,
    primaryHex: '#1E293B',
    accentHex: '#F59E0B',
    trimHex: '#020617',
    glowHex: '#FACC15',
    helmetHex: '#F59E0B',
  },
  {
    id: 'crimson_ninja',
    name: 'נינג׳ה אדומה',
    description: 'מראה ספורטיבי חד ומהיר במיוחד',
    price: 120,
    primaryHex: '#DC2626',
    accentHex: '#FFFFFF',
    trimHex: '#18181B',
    glowHex: '#FB7185',
    helmetHex: '#18181B',
  },
  {
    id: 'cosmic_white',
    name: 'חלוץ החלל',
    description: 'חליפת חלל לבנה עם מגן תכלת',
    price: 180,
    primaryHex: '#F1F5F9',
    accentHex: '#0EA5E9',
    trimHex: '#334155',
    glowHex: '#38BDF8',
    helmetHex: '#FFFFFF',
  },
];

export type UpgradeId = 'turbo' | 'magnet' | 'shield' | 'startShield' | 'coinBoost';

export interface UpgradeMeta {
  id: UpgradeId;
  title: string;
  description: string;
  maxLevel: number;
  baseCost: number;
  costStep: number;
}

export const UPGRADE_META_LIST: UpgradeMeta[] = [
  {
    id: 'turbo',
    title: 'מנוע טורבו מוגבר',
    description: 'מאריך את זמן הגלשן והטורבו ב־1.5 שנ׳ לכל רמה',
    maxLevel: 4,
    baseCost: 25,
    costStep: 25,
  },
  {
    id: 'magnet',
    title: 'מגנט שידור רחב',
    description: 'מאריך את משך המגנט ומגדיל את טווח המשיכה',
    maxLevel: 4,
    baseCost: 25,
    costStep: 25,
  },
  {
    id: 'shield',
    title: 'מגן הלוח מחוזק',
    description: 'מאריך את משך המגן ב־2.5 שנ׳ לכל רמה',
    maxLevel: 4,
    baseCost: 30,
    costStep: 30,
  },
  {
    id: 'startShield',
    title: 'מגן פתיחה אוטומטי',
    description: 'פותחים כל ריצה עם מגן הגנה מוכן מראש',
    maxLevel: 3,
    baseCost: 45,
    costStep: 45,
  },
  {
    id: 'coinBoost',
    title: 'מכפיל תכנים וניקוד',
    description: 'מוסיף +20% לניקוד ולתכנים שנאספים בכל רמה',
    maxLevel: 4,
    baseCost: 35,
    costStep: 35,
  },
];

export type AvatarUpgrades = Record<UpgradeId, number>;

export interface PlayerProgression {
  walletCoins: number;
  unlockedSkins: AvatarSkinId[];
  selectedSkin: AvatarSkinId;
  upgrades: AvatarUpgrades;
  unlockedStage: number;
  selectedStartStage: number;
}

export interface StageMeta {
  id: number;
  name: string;
  subtitle: string;
  unlockDistance: number;
  scoreBonus: number;
  baseSpeed: number;
  skyHex: string;
  sunHex: string;
  hemiHex: string;
  apronHex: string;
  pylonHex: string;
  badgeColor: string;
}

export const GAME_STAGES: StageMeta[] = [
  {
    id: 1,
    name: 'שדרת השידור',
    subtitle: 'עיר היום הבהירה · מסלול הפתיחה',
    unlockDistance: 0,
    scoreBonus: 1,
    baseSpeed: 22,
    skyHex: '#7DD3FC',
    sunHex: '#FFF7ED',
    hemiHex: '#E0F2FE',
    apronHex: '#BAE6FD',
    pylonHex: '#38BDF8',
    badgeColor: '#0EA5E9',
  },
  {
    id: 2,
    name: 'רובע הניאון הלילי',
    subtitle: 'שדרת סייבר זוהרת · בונוס ×1.5',
    unlockDistance: 160,
    scoreBonus: 1.5,
    baseSpeed: 26,
    skyHex: '#1E1B4B',
    sunHex: '#A5B4FC',
    hemiHex: '#6366F1',
    apronHex: '#0F172A',
    pylonHex: '#22D3EE',
    badgeColor: '#7C3AED',
  },
  {
    id: 3,
    name: 'פסגת השקיעה',
    subtitle: 'אופק זהוב מעל העיר · בונוס ×2',
    unlockDistance: 360,
    scoreBonus: 2,
    baseSpeed: 30,
    skyHex: '#FB923C',
    sunHex: '#FDBA74',
    hemiHex: '#FED7AA',
    apronHex: '#FDE68A',
    pylonHex: '#F59E0B',
    badgeColor: '#F59E0B',
  },
  {
    id: 4,
    name: 'ליגת האלופים',
    subtitle: 'מסלול האקסטרים · בונוס ×2.5',
    unlockDistance: 600,
    scoreBonus: 2.5,
    baseSpeed: 34,
    skyHex: '#4C0519',
    sunHex: '#FDA4AF',
    hemiHex: '#F43F5E',
    apronHex: '#18181B',
    pylonHex: '#FF5A36',
    badgeColor: '#E11D48',
  },
];

export interface ChaseStatus {
  active: boolean;
  title: string;
  gap: number;
  remaining: number;
  duration: number;
  locked: boolean;
}

export interface RunStats {
  score: number;
  distance: number;
  tokensCollected: number;
  coinsEarned: number;
  powerUpsUsed: number;
  combo: number;
  maxCombo: number;
  lives: number;
  maxLives: number;
  stage: number;
  stageName: string;
  speedMultiplier: number;
  activePowerUps: ActivePowerUp[];
  chase?: ChaseStatus | null;
  coinRushRemaining?: number;
  smashModeRemaining?: number;
  smashCount?: number;
  isNewRecord?: boolean;
}

export interface HighScores {
  bestScore: number;
  bestDistance: number;
  totalTokens: number;
  totalRuns: number;
}

export interface ChannelConfig {
  name: string;
  tagline: string;
  joinUrl: string;
  ctaLabel: string;
  customLogoDataUrl: string | null;
}

export interface PowerUpBannerEvent {
  id: number;
  kind: 'powerup' | 'foul' | 'milestone' | 'chase' | 'escape' | 'smash';
  type?: PowerUpType;
  title: string;
  subtitle: string;
}
