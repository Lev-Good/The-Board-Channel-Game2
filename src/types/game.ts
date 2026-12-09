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

export type CharacterId =
  | 'classic_runner'
  | 'litvish_scholar'
  | 'chasidic_rebbe'
  | 'cheder_boy'
  | 'haredi_gabai'
  | 'shadow_ninja'
  | 'cyber_bot'
  | 'astro_hover'
  | 'acrobat_hopper';

export interface CharacterMeta {
  id: CharacterId;
  name: string;
  titleBadge: string;
  animationLabel: string;
  description: string;
  price: number;
  primaryHex: string;
  accentHex: string;
  trimHex: string;
  glowHex: string;
  helmetHex: string;
}

export const SPECIAL_CHARACTERS: CharacterMeta[] = [
  {
    id: 'classic_runner',
    name: 'שדרן קלאסי',
    titleBadge: 'דמות הבית',
    animationLabel: 'ריצה אתלטית קלאסית',
    description: 'האווטאר הרשמי של ערוץ הלוח — תואם לכל חליפות הצבע',
    price: 0,
    primaryHex: '#0EA5E9',
    accentHex: '#FF5A36',
    trimHex: '#0F172A',
    glowHex: '#38BDF8',
    helmetHex: '#FFFFFF',
  },
  {
    id: 'cheder_boy',
    name: 'ילד החיידר',
    titleBadge: 'דמות חרדית',
    animationLabel: 'ריצת ילדים נמרצת עם תיק מתנדנד',
    description: 'כיפת קטיפה, פאות מתולתלות קופצות, שלייקעס וילקוט גדול על הגב',
    price: 40,
    primaryHex: '#F8FAFC',
    accentHex: '#1E293B',
    trimHex: '#0F172A',
    glowHex: '#F59E0B',
    helmetHex: '#09090B',
  },
  {
    id: 'litvish_scholar',
    name: 'הליטאי הממהר',
    titleBadge: 'דמות חרדית',
    animationLabel: 'ריצת פלפול עם נידנוד ראש וגמרא ביד',
    description: 'מגבעת שחורה, משקפיים, חליפה ארוכה, ציציות מתנפנפות וכרך גמרא כבד',
    price: 65,
    primaryHex: '#111827',
    accentHex: '#F8FAFC',
    trimHex: '#09090B',
    glowHex: '#D97706',
    helmetHex: '#111827',
  },
  {
    id: 'chasidic_rebbe',
    name: 'החסיד הרוקד',
    titleBadge: 'דמות חרדית',
    animationLabel: 'דילוגי ריקוד חסידי מצד לצד',
    description: 'שטריימל פרוותי רחב, קפוטה משי, גרטל חגור, זקן הדר ופאות מסולסלות',
    price: 95,
    primaryHex: '#09090B',
    accentHex: '#F8FAFC',
    trimHex: '#020617',
    glowHex: '#B45309',
    helmetHex: '#6B4423',
  },
  {
    id: 'haredi_gabai',
    name: 'הגבאי הממהר לשבת',
    titleBadge: 'דמות חרדית',
    animationLabel: 'אוחז בכובע ביד אחת ומשקשק בקופת הצדקה!',
    description: 'כובע המבורג, משקפי קריאה, טלית קטן וקופת צדקה מצלצלת מזהב',
    price: 125,
    primaryHex: '#18181B',
    accentHex: '#EAB308',
    trimHex: '#09090B',
    glowHex: '#FACC15',
    helmetHex: '#18181B',
  },
  {
    id: 'shadow_ninja',
    name: 'נינג׳ת הסופה',
    titleBadge: 'מיוחדת',
    animationLabel: 'ריצת שינובי מהירה (ידיים לאחור)',
    description: 'סרט ראש מתנפנף וחרבות אנרגיה מוצלבות על הגב',
    price: 75,
    primaryHex: '#18181B',
    accentHex: '#EF4444',
    trimHex: '#09090B',
    glowHex: '#FB7185',
    helmetHex: '#18181B',
  },
  {
    id: 'cyber_bot',
    name: 'רובוט הלוח X-9',
    titleBadge: 'מיוחדת',
    animationLabel: 'צעידת רובוט מכנית וחדה',
    description: 'משקף LED זוהר, זוג אנטנות וליבת אנרגיה מתכתית',
    price: 110,
    primaryHex: '#64748B',
    accentHex: '#F59E0B',
    trimHex: '#1E293B',
    glowHex: '#22D3EE',
    helmetHex: '#CBD5E1',
  },
  {
    id: 'astro_hover',
    name: 'רחפן קוסמי',
    titleBadge: 'מיוחדת',
    animationLabel: 'ריחוף אנטי-כבידה מעל המסלול',
    description: 'טבעת הילה מסתובבת ומגפי ריחוף קוסמיים באוויר',
    price: 145,
    primaryHex: '#4338CA',
    accentHex: '#38BDF8',
    trimHex: '#1E1B4B',
    glowHex: '#A78BFA',
    helmetHex: '#E0E7FF',
  },
  {
    id: 'acrobat_hopper',
    name: 'קופצן הסלטות',
    titleBadge: 'מיוחדת',
    animationLabel: 'דילוגי פארקור קפיציים',
    description: 'מגפי קפיץ זוהרים וכנפוני אווירודינמיקה קצביים',
    price: 180,
    primaryHex: '#10B981',
    accentHex: '#FACC15',
    trimHex: '#064E3B',
    glowHex: '#34D399',
    helmetHex: '#ECFDF5',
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

export type AchievementId =
  | 'dist_150'
  | 'dist_400'
  | 'dist_800'
  | 'total_dist_2500'
  | 'tokens_run_25'
  | 'tokens_run_70'
  | 'total_tokens_250'
  | 'total_tokens_750'
  | 'combo_15'
  | 'smash_8'
  | 'boss_1'
  | 'score_5000'
  | 'stage_4'
  | 'runs_5';

export type AchievementCategory = 'distance' | 'tokens' | 'skill';

export interface AchievementMeta {
  id: AchievementId;
  title: string;
  description: string;
  category: AchievementCategory;
  target: number;
  unit: string;
  rewardCoins: number;
}

export const ACHIEVEMENTS_LIST: AchievementMeta[] = [
  {
    id: 'dist_150',
    title: 'חימום מסלול',
    description: 'הגיעו למרחק של 150 מטרים בריצה אחת',
    category: 'distance',
    target: 150,
    unit: 'מ׳',
    rewardCoins: 20,
  },
  {
    id: 'dist_400',
    title: 'אצן מקצוען',
    description: 'הגיעו למרחק של 400 מטרים בריצה אחת',
    category: 'distance',
    target: 400,
    unit: 'מ׳',
    rewardCoins: 45,
  },
  {
    id: 'dist_800',
    title: 'מרתון השידור',
    description: 'הגיעו למרחק של 800 מטרים בריצה אחת',
    category: 'distance',
    target: 800,
    unit: 'מ׳',
    rewardCoins: 90,
  },
  {
    id: 'total_dist_2500',
    title: 'סביב השדרות',
    description: 'צברו 2,500 מטרים של מרחק ריצה מצטבר',
    category: 'distance',
    target: 2500,
    unit: 'מ׳',
    rewardCoins: 75,
  },
  {
    id: 'tokens_run_25',
    title: 'אספן תוכן מתחיל',
    description: 'אספו 25 פריטי תוכן בריצה אחת',
    category: 'tokens',
    target: 25,
    unit: 'תכנים',
    rewardCoins: 20,
  },
  {
    id: 'tokens_run_70',
    title: 'צייד ויראלי',
    description: 'אספו 70 פריטי תוכן בריצה אחת',
    category: 'tokens',
    target: 70,
    unit: 'תכנים',
    rewardCoins: 50,
  },
  {
    id: 'total_tokens_250',
    title: 'ארכיון הערוץ',
    description: 'אספו 250 פריטי תוכן במצטבר',
    category: 'tokens',
    target: 250,
    unit: 'תכנים',
    rewardCoins: 60,
  },
  {
    id: 'total_tokens_750',
    title: 'מגנט על',
    description: 'אספו 750 פריטי תוכן במצטבר',
    category: 'tokens',
    target: 750,
    unit: 'תכנים',
    rewardCoins: 120,
  },
  {
    id: 'combo_15',
    title: 'רצף אש',
    description: 'הגיעו לרצף איסוף (קומבו) של ×15 בריצה אחת',
    category: 'skill',
    target: 15,
    unit: 'קומבו',
    rewardCoins: 30,
  },
  {
    id: 'smash_8',
    title: 'מכונת ניפוץ',
    description: 'פוצצו 8 מחסומים בסבבי ניפוץ במצטבר',
    category: 'skill',
    target: 8,
    unit: 'מחסומים',
    rewardCoins: 40,
  },
  {
    id: 'boss_1',
    title: 'מביס הרחפנים',
    description: 'נצחו את רחפן האבטחה (בוס השלב)',
    category: 'skill',
    target: 1,
    unit: 'בוסים',
    rewardCoins: 55,
  },
  {
    id: 'score_5000',
    title: 'שידור זהב',
    description: 'הגיעו ל־5,000 נקודות בריצה אחת',
    category: 'skill',
    target: 5000,
    unit: 'נק׳',
    rewardCoins: 65,
  },
  {
    id: 'stage_4',
    title: 'אלוף הליגה',
    description: 'הגיעו לשלב 4 — ליגת האלופים',
    category: 'skill',
    target: 4,
    unit: 'שלב',
    rewardCoins: 80,
  },
  {
    id: 'runs_5',
    title: 'מכור לשידור',
    description: 'השלימו 5 ריצות מלאות במשחק',
    category: 'skill',
    target: 5,
    unit: 'ריצות',
    rewardCoins: 35,
  },
];

export interface PlayerProgression {
  walletCoins: number;
  unlockedSkins: AvatarSkinId[];
  selectedSkin: AvatarSkinId;
  unlockedCharacters: CharacterId[];
  selectedCharacter: CharacterId;
  upgrades: AvatarUpgrades;
  unlockedStage: number;
  selectedStartStage: number;
  unlockedAchievements: AchievementId[];
  totalDistance: number;
  totalSmashes: number;
  totalBossesDefeated: number;
  bestCombo: number;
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
  totalSmashesInRun?: number;
  bossesDefeatedInRun?: number;
  isNewRecord?: boolean;
  rushIntensity?: number;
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
  kind: 'powerup' | 'foul' | 'milestone' | 'chase' | 'escape' | 'smash' | 'achievement';
  type?: PowerUpType;
  title: string;
  subtitle: string;
}

export interface FloatingPopupEvent {
  id: number;
  text: string;
  subtext?: string;
  xPct: number;
  yPct: number;
  tone: 'gold' | 'emerald' | 'coral' | 'sky' | 'rose';
}

