import { ChannelConfig } from './types/game';

/**
 * הגדרות ברירת המחדל של הערוץ עבור כל המבקרים באתר (לפני פריסה לגיטהאב):
 * כדי שכל שחקן שפותח את הקישור בגיטהאב יראה מיד את קישור הערוץ שלך,
 * הזן את הכתובת המלאה בשדה joinUrl (לדוגמה: 'https://t.me/your_channel').
 */
export const CHANNEL_DEFAULTS: ChannelConfig = {
  name: 'ערוץ הלוח',
  tagline: 'תוכן מרתק, סרטונים מעניינים ועדכונים חמים',
  joinUrl: 'https://haluach.clickgodev.com',
  ctaLabel: 'הצטרפו לערוץ הלוח',
  customLogoDataUrl: null,
};
