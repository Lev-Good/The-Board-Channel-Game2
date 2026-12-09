import { Download, Share, Smartphone, X } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="glossy-btn flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm font-display font-bold shadow-md border-b-2 border-emerald-700 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>התקן כאפליקציה</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="glossy-btn flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-white/95 hover:bg-white text-slate-800 text-xs sm:text-sm font-display font-bold shadow-md whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
        >
          <Smartphone className="w-4 h-4 text-sky-600 shrink-0" />
          <span className="hidden sm:inline">הוסף למסך הבית</span>
          <span className="sm:hidden">התקן</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65">
            <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-white text-right animate-[cardPopIn_240ms_cubic-bezier(0.16,1,0.3,1)]">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <h3 className="font-display text-lg font-extrabold text-slate-900">
                  הוספה למסך הבית ב-iPhone
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="סגור"
                  className="flex items-center justify-center w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="mt-3 space-y-2.5 text-sm text-slate-700 leading-relaxed">
                <li className="flex items-center gap-2">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-sky-100 text-sky-700 font-bold text-xs shrink-0">
                    1
                  </span>
                  <span>
                    לחצו על כפתור השיתוף <Share className="inline w-4 h-4 text-sky-600 mx-0.5" /> בסרגל הדפדפן
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-sky-100 text-sky-700 font-bold text-xs shrink-0">
                    2
                  </span>
                  <span>בחרו באפשרות <strong>״הוסף למסך הבית״</strong> (Add to Home Screen)</span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-display font-bold text-sm"
              >
                הבנתי, סגור
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
