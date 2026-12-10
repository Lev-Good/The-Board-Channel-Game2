import { FormEvent, useState } from 'react';
import { ExternalLink, Gift, Loader2, Lock, ShieldCheck, Video } from 'lucide-react';
import { ChannelConfig } from '../types/game';
import { HALUACH_CHANNEL_URL, VIDEO_BONUS_COINS, VIDEOS_PER_BONUS } from '../utils/haluachApi';
import { ChannelLogo } from './ChannelLogo';

interface ChannelAuthGateProps {
  channelConfig: ChannelConfig;
  isChecking: boolean;
  errorMessage: string | null;
  onVerifyIdentifier: (identifier: string) => Promise<void>;
}

export function ChannelAuthGate({
  channelConfig,
  isChecking,
  errorMessage,
  onVerifyIdentifier,
}: ChannelAuthGateProps) {
  const [identifier, setIdentifier] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || isChecking) return;
    await onVerifyIdentifier(identifier.trim());
  };

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md overflow-y-auto"
    >
      <div className="my-auto w-full max-w-md rounded-3xl bg-white p-6 sm:p-7 shadow-2xl border border-slate-100 text-center animate-[cardPopIn_340ms_cubic-bezier(0.16,1,0.3,1)]">
        <div className="flex flex-col items-center">
          <div className="relative mb-3">
            <ChannelLogo
              customLogoDataUrl={channelConfig.customLogoDataUrl}
              channelName={channelConfig.name}
              size={68}
            />
            <span className="absolute -bottom-1 -left-1 flex items-center justify-center w-7 h-7 rounded-full bg-sky-600 text-white shadow-md ring-2 ring-white">
              <Lock className="w-3.5 h-3.5" />
            </span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            כניסה לחברי {channelConfig.name}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            המשחק פתוח אך ורק למשתמשים רשומים ב<strong>ערוץ הלוח</strong>.
          </p>
        </div>

        {/* Video Bonus Promo */}
        <div className="mt-4 rounded-2xl bg-gradient-to-l from-amber-50 to-sky-50 border border-amber-200/80 p-3.5 text-right flex items-start gap-3">
          <span className="flex items-center justify-center w-9 h-9 rounded-xl bg-amber-500 text-white shrink-0 shadow-sm">
            <Gift className="w-5 h-5" />
          </span>
          <div className="text-xs sm:text-sm text-slate-700 leading-snug">
            <div className="font-bold text-slate-900 flex items-center gap-1.5">
              <Video className="w-3.5 h-3.5 text-sky-600" />
              <span>בונוס חינם לצופי הערוץ!</span>
            </div>
            <p className="mt-0.5 text-slate-600">
              צפית ב־<strong>{VIDEOS_PER_BONUS} סרטונים</strong> בערוץ הלוח? תקבל{' '}
              <strong className="text-amber-700">+{VIDEO_BONUS_COINS} מטבעות בונוס חינם</strong>{' '}
              במשחק!
            </p>
          </div>
        </div>

        {/* Manual Verification Form */}
        <form onSubmit={handleSubmit} className="mt-5 text-right space-y-3">
          <div>
            <label
              htmlFor="haluach-user-identifier"
              className="block text-xs font-bold text-slate-700 mb-1.5"
            >
              כבר רשום בערוץ הלוח? הזן את שמך או המזהה שלך בערוץ:
            </label>
            <input
              id="haluach-user-identifier"
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="שם משתמש / אימייל / מזהה מערוץ הלוח"
              disabled={isChecking}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
            />
          </div>

          {errorMessage && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700">
              {errorMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={isChecking || !identifier.trim()}
            className="glossy-btn w-full flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-2xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white font-display font-bold text-sm sm:text-base shadow-md border-b-4 border-sky-800"
          >
            {isChecking ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>מאמת חברות בערוץ...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-5 h-5" />
                <span>אמת כניסה למשחק</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-slate-100">
          <p className="text-xs text-slate-500 mb-2.5">
            עדיין לא נרשמת או רוצה להיכנס אוטומטית מהפרופיל שלך?
          </p>
          <a
            href={HALUACH_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="glossy-btn w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-display font-bold text-sm shadow-md border-b-4 border-orange-700"
          >
            <ExternalLink className="w-4 h-4" />
            <span>כניסה / הרשמה בערוץ הלוח</span>
          </a>
        </div>
      </div>
    </div>
  );
}
