import { useState } from 'react';

interface ChannelLogoProps {
  customLogoDataUrl?: string | null;
  channelName?: string;
  size?: number;
  className?: string;
}

export function ChannelLogo({
  customLogoDataUrl,
  channelName = 'ערוץ הלוח',
  size = 56,
  className = '',
}: ChannelLogoProps) {
  const [imgError, setImgError] = useState(false);

  if (customLogoDataUrl && !imgError) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`relative rounded-2xl overflow-hidden bg-white shadow-md border-2 border-white shrink-0 ${className}`}
      >
        <img
          src={customLogoDataUrl}
          alt={channelName}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative shrink-0 select-none ${className}`}
      aria-label={channelName}
    >
      <svg
        viewBox="0 0 120 120"
        className="w-full h-full drop-shadow-md"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="luach-board-grad" x1="12" y1="8" x2="108" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF6B3D" />
            <stop offset="55%" stopColor="#FF4B2B" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <linearGradient id="luach-shine" x1="20" y1="10" x2="90" y2="65" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Outer glossy board frame */}
        <rect x="6" y="6" width="108" height="108" rx="28" fill="url(#luach-board-grad)" />
        <rect x="9" y="9" width="102" height="102" rx="25" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="3" />

        {/* Inner screen board */}
        <rect x="20" y="24" width="80" height="62" rx="14" fill="#0F172A" />
        <rect x="22" y="26" width="76" height="58" rx="12" stroke="#38BDF8" strokeWidth="2.5" strokeOpacity="0.7" />

        {/* Dynamic Play symbol inside the board */}
        <path
          d="M52 41.5C52 39.4 54.3 38.1 56.1 39.2L73.5 49.7C75.2 50.8 75.2 53.2 73.5 54.3L56.1 64.8C54.3 65.9 52 64.6 52 62.5V41.5Z"
          fill="#FFFFFF"
        />

        {/* Board stand / ticker bars below screen */}
        <rect x="30" y="94" width="60" height="7" rx="3.5" fill="#FFFFFF" fillOpacity="0.92" />
        <circle cx="96" cy="22" r="7" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2.5" />

        {/* Top glossy sheen */}
        <path
          d="M14 32C14 19.8 23.8 10 36 10H84C93.5 10 101.6 16 104.7 24.4C82 32 52 36 14 48V32Z"
          fill="url(#luach-shine)"
        />
      </svg>
    </div>
  );
}
