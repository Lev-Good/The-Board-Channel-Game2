import { RotateCcw, Upload, X } from 'lucide-react';
import { ChangeEvent, FormEvent, useState } from 'react';
import { ChannelConfig } from '../types/game';
import { DEFAULT_CHANNEL_CONFIG } from '../utils/storage';
import { ChannelLogo } from './ChannelLogo';

interface ChannelSettingsModalProps {
  config: ChannelConfig;
  onSave: (next: ChannelConfig) => void;
  onClose: () => void;
}

export function ChannelSettingsModal({ config, onSave, onClose }: ChannelSettingsModalProps) {
  const [name, setName] = useState(config.name);
  const [tagline, setTagline] = useState(config.tagline);
  const [joinUrl, setJoinUrl] = useState(config.joinUrl);
  const [ctaLabel, setCtaLabel] = useState(config.ctaLabel);
  const [customLogoDataUrl, setCustomLogoDataUrl] = useState<string | null>(config.customLogoDataUrl);
  const [logoError, setLogoError] = useState<string | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setLogoError('יש לבחור קובץ תמונה תקין (PNG, JPG או WebP).');
      return;
    }
    if (file.size > 1_500_000) {
      setLogoError('גודל התמונה מוגבל ל-1.5MB לשמירה מהירה בדפדפן.');
      return;
    }

    setLogoError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomLogoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave({
      name: name.trim() || DEFAULT_CHANNEL_CONFIG.name,
      tagline: tagline.trim() || DEFAULT_CHANNEL_CONFIG.tagline,
      joinUrl: joinUrl.trim(),
      ctaLabel: ctaLabel.trim() || DEFAULT_CHANNEL_CONFIG.ctaLabel,
      customLogoDataUrl,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/60 overflow-y-auto">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-white my-auto">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <h2 className="font-display text-xl font-bold text-slate-900">
            התאמת הערוץ והלוגו
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="סגור חלון"
            className="flex items-center justify-center w-10 h-10 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Live Power-Up Orb Preview */}
          <div className="flex items-center gap-4 rounded-2xl bg-sky-50 p-3.5 border border-sky-100">
            <div className="relative flex items-center justify-center w-16 h-16 rounded-full bg-orange-500 border-2 border-white shadow-md shrink-0">
              <ChannelLogo
                customLogoDataUrl={customLogoDataUrl}
                channelName={name || 'ערוץ הלוח'}
                size={44}
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium text-slate-500">תצוגה מקדימה בתוך כוח-העל</div>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <label className="glossy-btn cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50">
                  <Upload className="w-3.5 h-3.5" />
                  <span>העלה לוגו משלך</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>

                {customLogoDataUrl && (
                  <button
                    type="button"
                    onClick={() => setCustomLogoDataUrl(null)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-slate-500 hover:text-slate-800 hover:bg-white transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>איפוס לוגו</span>
                  </button>
                )}
              </div>
              {logoError && <p className="mt-1.5 text-xs text-red-600">{logoError}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="ch-name" className="block text-xs font-medium text-slate-700 mb-1">
              שם הערוץ
            </label>
            <input
              id="ch-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ערוץ הלוח"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="ch-tagline" className="block text-xs font-medium text-slate-700 mb-1">
              סלוגן (מופיע גם בשלטי החוצות במשחק)
            </label>
            <input
              id="ch-tagline"
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="תוכן מרתק, סרטונים מעניינים ועדכונים חמים"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="ch-url" className="block text-xs font-medium text-slate-700 mb-1">
              קישור הצטרפות לערוץ (טלגרם / יוטיוב / וואטסאפ)
            </label>
            <input
              id="ch-url"
              type="url"
              dir="ltr"
              value={joinUrl}
              onChange={(e) => setJoinUrl(e.target.value)}
              placeholder="https://t.me/your_channel"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 text-left focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="ch-cta" className="block text-xs font-medium text-slate-700 mb-1">
              טקסט כפתור ההצטרפות
            </label>
            <input
              id="ch-cta"
              type="text"
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
              placeholder="הצטרפו לערוץ הלוח"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="pt-2 flex items-center gap-2.5">
            <button
              type="submit"
              className="glossy-btn flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-display font-bold text-sm whitespace-nowrap"
            >
              שמור הגדרות
            </button>
            <button
              type="button"
              onClick={onClose}
              className="glossy-btn min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-sm whitespace-nowrap"
            >
              ביטול
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
