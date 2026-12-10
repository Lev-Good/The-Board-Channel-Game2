const SUPABASE_URL = 'https://johhtdinomsnpjolxmmw.supabase.co';
const SUPABASE_KEY = 'sb_publishable_dglOACWm1A90DAlBnDe8eQ_nk7Dx_KI';
const SAVED_USER_KEY = 'arutz_haluach_verified_uid_v1';

export const HALUACH_CHANNEL_URL = 'https://haluach.clickgodev.com';
export const VIDEOS_PER_BONUS = 5;
export const VIDEO_BONUS_COINS = 250;

export interface HaluachUserProfile {
  user_id: string;
  display_name: string;
  videos_watched: number;
  messages_viewed: number;
  stars: number;
  streak_days: number;
  raffle_tickets: number;
  game_best_score: number;
  game_bonus_claimed_count: number;
  available_video_bonuses: number;
  videos_for_next_bonus: number;
}

export interface ClaimBonusResult {
  claimed: boolean;
  bonus_coins?: number;
  reason?: string;
  videos_watched?: number;
  game_bonus_claimed_count?: number;
  available_video_bonuses?: number;
  videos_for_next_bonus?: number;
}

async function callRpc<T>(fnName: string, body: Record<string, unknown>): Promise<T | null> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fnName}`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    credentials: 'omit',
  });
  if (!res.ok) return null;
  return (await res.json()) as T;
}

export function getSavedHaluachUid(): string | null {
  try {
    const uid = localStorage.getItem(SAVED_USER_KEY);
    return uid && uid.trim().length >= 2 ? uid.trim() : null;
  } catch {
    return null;
  }
}

export function saveHaluachUid(uid: string): void {
  try {
    localStorage.setItem(SAVED_USER_KEY, uid.trim());
  } catch {
    // Ignore storage errors
  }
}

export function clearSavedHaluachUid(): void {
  try {
    localStorage.removeItem(SAVED_USER_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function extractUidFromUrl(): string | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('uid') || params.get('user_id') || params.get('user');
    if (raw && raw.trim().length >= 2) {
      params.delete('uid');
      params.delete('user_id');
      params.delete('user');
      const nextSearch = params.toString();
      const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`;
      window.history.replaceState({}, '', nextUrl);
      return raw.trim();
    }
  } catch {
    // Ignore URL parsing errors
  }
  return null;
}

export async function verifyHaluachUser(identifier: string): Promise<HaluachUserProfile | null> {
  const data = await callRpc<{ authorized?: boolean } & Partial<HaluachUserProfile>>(
    'haluach_game_verify_user',
    { p_identifier: identifier.trim() }
  );
  if (!data || !data.authorized || !data.user_id) {
    return null;
  }
  return {
    user_id: String(data.user_id),
    display_name: String(data.display_name || data.user_id),
    videos_watched: Number(data.videos_watched || 0),
    messages_viewed: Number(data.messages_viewed || 0),
    stars: Number(data.stars || 0),
    streak_days: Number(data.streak_days || 1),
    raffle_tickets: Number(data.raffle_tickets || 0),
    game_best_score: Number(data.game_best_score || 0),
    game_bonus_claimed_count: Number(data.game_bonus_claimed_count || 0),
    available_video_bonuses: Number(data.available_video_bonuses || 0),
    videos_for_next_bonus: Number(data.videos_for_next_bonus ?? VIDEOS_PER_BONUS),
  };
}

export async function claimVideoBonus(userId: string): Promise<ClaimBonusResult> {
  const data = await callRpc<ClaimBonusResult>('haluach_game_claim_video_bonus', {
    p_user_id: userId,
  });
  return data || { claimed: false, reason: 'network_error' };
}

export async function saveGameScore(userId: string, score: number): Promise<void> {
  try {
    await callRpc('haluach_game_save_score', {
      p_user_id: userId,
      p_score: Math.max(0, Math.floor(score)),
    });
  } catch {
    // Non-blocking score sync
  }
}
