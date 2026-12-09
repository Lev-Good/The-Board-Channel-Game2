import { Home, Play, RotateCcw } from 'lucide-react';
import { ChannelConfig } from '../types/game';
import { ChannelLogo } from './ChannelLogo';

interface PauseOverlayProps {
  channelConfig: ChannelConfig;
  onResume: () => void;
  onRestart: () => void;
  onGoHome: () => void;
}

export function PauseOverlay({
  channelConfig,
  onResume,
  onRestart,
  onGoHome,
}: PauseOverlayProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center px-4 safe-pt safe-pb bg-slate-950/55">
      <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-white text-center">
        <div className="flex justify-center mb-3">
          <ChannelLogo
            customLogoDataUrl={channelConfig.customLogoDataUrl}
            channelName={channelConfig.name}
            size={56}
          />
        </div>

        <h2 className="font-display text-2xl font-extrabold text-slate-900">המשחק מושהה</h2>
        <p className="mt-1 text-sm text-slate-500">קחו נשימה והמשיכו בריצה</p>

        <div className="mt-6 space-y-2.5">
          <button
            type="button"
            onClick={onResume}
            className="glossy-btn w-full flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-display font-bold text-base shadow-md border-b-4 border-orange-700 whitespace-nowrap"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>המשך משחק</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="glossy-btn w-full flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-display font-semibold text-sm whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>התחל מחדש</span>
          </button>

          <button
            type="button"
            onClick={onGoHome}
            className="glossy-btn w-full flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-sm whitespace-nowrap"
          >
            <Home className="w-4 h-4" />
            <span>תפריט ראשי</span>
          </button>
        </div>
      </div>
    </div>
  );
}
