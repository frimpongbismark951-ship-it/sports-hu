import { useId, useState } from 'react';
import type { ProductVisualVariant } from '../types';
import { isSafeImageUrl } from '../lib/format';

interface ProductVisualProps {
  imageUrl?: string;
  variant?: ProductVisualVariant;
  alt: string;
  category?: string;
  className?: string;
}

function JerseyArt({
  primary,
  secondary,
  accent,
  striped = false,
  longSleeve = false,
}: {
  primary: string;
  secondary: string;
  accent: string;
  striped?: boolean;
  longSleeve?: boolean;
}) {
  const clipId = useId();
  return (
    <svg viewBox="0 0 240 180" className="w-full h-full max-w-[210px] drop-shadow-sm" aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          <path d="M84 26 L120 42 L156 26 L198 48 L216 92 L184 106 L172 78 L172 156 L68 156 L68 78 L56 106 L24 92 L42 48 Z" />
        </clipPath>
      </defs>
      {/* Jersey Body */}
      <g clipPath={`url(#${clipId})`}>
        <rect x="18" y="20" width="204" height="145" fill={primary} />
        {striped && (
          <>
            <rect x="78" y="20" width="18" height="145" fill={secondary} opacity="0.92" />
            <rect x="111" y="20" width="18" height="145" fill={secondary} opacity="0.92" />
            <rect x="144" y="20" width="18" height="145" fill={secondary} opacity="0.92" />
          </>
        )}
        {/* Subtle Athletic Shoulder Seam Panels */}
        <path d="M42 48 L76 42 L68 78 L24 92 Z" fill={secondary} opacity={striped ? '0.28' : '0.18'} />
        <path d="M198 48 L164 42 L172 78 L216 92 Z" fill={secondary} opacity={striped ? '0.28' : '0.18'} />
        {longSleeve && (
          <>
            <rect x="20" y="84" width="40" height="24" fill={secondary} opacity="0.8" />
            <rect x="180" y="84" width="40" height="24" fill={secondary} opacity="0.8" />
          </>
        )}
        {/* Sleeve Cuffs */}
        <path d="M24 88 L58 100 L54 110 L20 96 Z" fill={accent} />
        <path d="M216 88 L182 100 L186 110 L220 96 Z" fill={accent} />
        {/* Side Ventilation */}
        <rect x="68" y="82" width="6" height="74" fill={accent} opacity="0.5" />
        <rect x="166" y="82" width="6" height="74" fill={accent} opacity="0.5" />
      </g>
      {/* Collar & Outline */}
      <path
        d="M84 26 L120 42 L156 26 L198 48 L216 92 L184 106 L172 78 L172 156 L68 156 L68 78 L56 106 L24 92 L42 48 Z"
        fill="none"
        stroke="#0f172a"
        strokeOpacity="0.14"
        strokeWidth="2"
      />
      <path d="M84 26 Q120 56 156 26" fill="none" stroke={accent} strokeWidth="6" strokeLinecap="round" />
      {/* Subtle Chest Crest */}
      <path d="M140 64 L152 64 L152 76 Q146 82 140 76 Z" fill={accent} />
      <rect x="88" y="67" width="16" height="3" rx="1.5" fill={accent} opacity="0.9" />
      <rect x="88" y="73" width="10" height="3" rx="1.5" fill={secondary} opacity="0.7" />
    </svg>
  );
}

function BootArt({ primary, accent, sole }: { primary: string; accent: string; sole: string }) {
  return (
    <svg viewBox="0 0 240 180" className="w-full h-full max-w-[220px] drop-shadow-sm" aria-hidden="true">
      {/* Ground Shadow */}
      <ellipse cx="122" cy="144" rx="88" ry="8" fill="#0f172a" opacity="0.1" />
      {/* Back Boot Silhouette */}
      <path
        d="M52 104 L68 72 L96 76 L124 98 L178 106 Q198 110 198 124 L48 124 Z"
        fill={primary}
        opacity="0.28"
        transform="translate(-14, -10)"
      />
      {/* Main Boot Body */}
      <path
        d="M44 122 L56 76 C60 66 78 66 86 78 C98 92 126 98 164 102 C188 105 204 114 202 128 L42 128 Z"
        fill={primary}
      />
      {/* Collar Knit */}
      <path d="M56 76 C60 62 82 60 90 74 L84 82 C74 72 64 74 56 76 Z" fill={accent} />
      {/* Dynamic Speed Lines */}
      <path d="M98 94 L162 108" stroke={accent} strokeWidth="5" strokeLinecap="round" />
      <path d="M90 104 L154 115" stroke={accent} strokeWidth="3.5" strokeLinecap="round" opacity="0.85" />
      {/* Laces */}
      <path d="M98 84 L106 80 M108 90 L116 86 M118 96 L126 92" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
      {/* Soleplate */}
      <path d="M40 126 L202 126 L196 135 L46 135 Z" fill={sole} stroke="#0f172a" strokeOpacity="0.14" strokeWidth="1" />
      {/* Studs */}
      <rect x="52" y="135" width="8" height="8" rx="1.5" fill={accent} />
      <rect x="74" y="135" width="8" height="8" rx="1.5" fill={sole} stroke="#0f172a" strokeOpacity="0.2" />
      <rect x="132" y="135" width="8" height="8" rx="1.5" fill={sole} stroke="#0f172a" strokeOpacity="0.2" />
      <rect x="156" y="135" width="8" height="8" rx="1.5" fill={accent} />
      <rect x="180" y="135" width="8" height="8" rx="1.5" fill={sole} stroke="#0f172a" strokeOpacity="0.2" />
    </svg>
  );
}

function BallArt({ primary, accent }: { primary: string; accent: string }) {
  const clipId = useId();
  return (
    <svg viewBox="0 0 240 180" className="w-full h-full max-w-[200px] drop-shadow-sm" aria-hidden="true">
      <ellipse cx="120" cy="148" rx="48" ry="8" fill="#0f172a" opacity="0.12" />
      <circle cx="120" cy="88" r="56" fill="#ffffff" stroke="#0f172a" strokeOpacity="0.15" strokeWidth="2" />
      <clipPath id={clipId}>
        <circle cx="120" cy="88" r="55" />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <polygon points="120,68 139,82 132,104 108,104 101,82" fill={primary} />
        <polygon points="120,24 148,40 138,56 102,56 92,40" fill={accent} opacity="0.95" />
        <polygon points="56,64 82,58 92,84 74,108 54,94" fill={primary} opacity="0.85" />
        <polygon points="184,64 158,58 148,84 166,108 186,94" fill={accent} opacity="0.9" />
        <polygon points="90,124 120,118 150,124 138,150 102,150" fill={primary} opacity="0.9" />
        <line x1="120" y1="68" x2="120" y2="54" stroke="#0f172a" strokeOpacity="0.2" strokeWidth="2" />
        <line x1="139" y1="82" x2="152" y2="78" stroke="#0f172a" strokeOpacity="0.2" strokeWidth="2" />
        <line x1="101" y1="82" x2="88" y2="78" stroke="#0f172a" strokeOpacity="0.2" strokeWidth="2" />
        <line x1="108" y1="104" x2="98" y2="122" stroke="#0f172a" strokeOpacity="0.2" strokeWidth="2" />
        <line x1="132" y1="104" x2="142" y2="122" stroke="#0f172a" strokeOpacity="0.2" strokeWidth="2" />
      </g>
    </svg>
  );
}

function EquipmentArt({ variant }: { variant: ProductVisualVariant }) {
  switch (variant) {
    case 'gloves':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full max-w-[200px]" aria-hidden="true">
          <rect x="66" y="34" width="44" height="94" rx="22" fill="#0b2a6b" />
          <path d="M62 96 L46 74 Q42 66 52 62 L68 78 Z" fill="#facc15" />
          <rect x="70" y="114" width="36" height="22" rx="4" fill="#facc15" />
          <rect x="130" y="34" width="44" height="94" rx="22" fill="#1240a3" />
          <path d="M178 96 L194 74 Q198 66 188 62 L172 78 Z" fill="#facc15" />
          <rect x="134" y="114" width="36" height="22" rx="4" fill="#facc15" />
          <rect x="76" y="42" width="6" height="32" rx="3" fill="#ffffff" opacity="0.25" />
          <rect x="140" y="42" width="6" height="32" rx="3" fill="#ffffff" opacity="0.25" />
        </svg>
      );
    case 'socks':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full max-w-[190px]" aria-hidden="true">
          <path d="M78 28 L108 28 L108 112 L134 128 Q144 136 134 148 L78 148 Z" fill="#0b2a6b" />
          <rect x="78" y="36" width="30" height="8" fill="#facc15" />
          <rect x="78" y="50" width="30" height="5" fill="#ffffff" />
          <path d="M138 28 L168 28 L168 112 L194 128 Q204 136 194 148 L138 148 Z" fill="#1240a3" transform="translate(-14, 0)" opacity="0.92" />
          <rect x="124" y="36" width="30" height="8" fill="#facc15" />
          <rect x="124" y="50" width="30" height="5" fill="#ffffff" />
        </svg>
      );
    case 'shin-guards':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full max-w-[190px]" aria-hidden="true">
          <path d="M72 34 Q96 26 114 34 L106 142 Q90 150 74 142 Z" fill="#0b2a6b" />
          <path d="M76 58 L110 74 L108 92 L74 76 Z" fill="#facc15" />
          <path d="M134 34 Q158 26 176 34 L168 142 Q152 150 136 142 Z" fill="#0f172a" />
          <path d="M138 58 L172 74 L170 92 L136 76 Z" fill="#1240a3" />
        </svg>
      );
    case 'cones':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full max-w-[210px]" aria-hidden="true">
          <ellipse cx="120" cy="144" rx="84" ry="8" fill="#0f172a" opacity="0.1" />
          <polygon points="56,138 82,82 108,138" fill="#facc15" />
          <polygon points="94,140 120,66 146,140" fill="#0b2a6b" />
          <polygon points="132,138 158,82 184,138" fill="#facc15" />
          <rect x="48" y="136" width="68" height="6" rx="3" fill="#eab308" />
          <rect x="86" y="138" width="68" height="6" rx="3" fill="#071d49" />
          <rect x="124" y="136" width="68" height="6" rx="3" fill="#eab308" />
        </svg>
      );
    case 'bibs':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full max-w-[190px]" aria-hidden="true">
          <path d="M84 30 L96 30 L102 58 Q120 68 138 58 L144 30 L156 30 L170 68 L170 150 L70 150 L70 68 Z" fill="#facc15" />
          <path d="M84 30 L96 30 L102 58 Q120 68 138 58 L144 30 L156 30 L170 68 L170 150 L70 150 L70 68 Z" fill="none" stroke="#0b2a6b" strokeWidth="3" strokeOpacity="0.22" />
          <rect x="92" y="88" width="56" height="6" rx="3" fill="#0b2a6b" />
          <rect x="104" y="102" width="32" height="5" rx="2.5" fill="#0b2a6b" opacity="0.7" />
        </svg>
      );
    case 'bag':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full max-w-[215px]" aria-hidden="true">
          <ellipse cx="120" cy="144" rx="84" ry="8" fill="#0f172a" opacity="0.1" />
          <path d="M86 68 Q120 26 154 68" fill="none" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
          <rect x="42" y="68" width="156" height="72" rx="18" fill="#0b2a6b" />
          <rect x="42" y="96" width="156" height="12" fill="#facc15" />
          <rect x="158" y="68" width="40" height="72" rx="16" fill="#071d49" />
          <rect x="74" y="82" width="52" height="6" rx="3" fill="#ffffff" opacity="0.28" />
        </svg>
      );
    case 'pump':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full max-w-[210px]" aria-hidden="true">
          <rect x="46" y="76" width="112" height="24" rx="6" fill="#0b2a6b" />
          <rect x="34" y="64" width="16" height="48" rx="6" fill="#0f172a" />
          <rect x="158" y="84" width="34" height="8" rx="2" fill="#64748b" />
          <path d="M192 88 L206 88" stroke="#facc15" strokeWidth="4" strokeLinecap="round" />
          <rect x="64" y="81" width="76" height="4" rx="2" fill="#facc15" />
        </svg>
      );
    case 'armband':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full max-w-[190px]" aria-hidden="true">
          <ellipse cx="120" cy="90" rx="64" ry="42" fill="#eab308" />
          <ellipse cx="120" cy="84" rx="64" ry="38" fill="#facc15" />
          <ellipse cx="120" cy="84" rx="44" ry="22" fill="#e2e8f0" />
          <text x="120" y="114" textAnchor="middle" fontSize="22" fontWeight="800" fill="#0b2a6b" fontFamily="Montserrat, sans-serif">
            C
          </text>
        </svg>
      );
    case 'bottle':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full max-w-[180px]" aria-hidden="true">
          <rect x="106" y="24" width="28" height="14" rx="4" fill="#facc15" />
          <rect x="92" y="38" width="56" height="16" rx="4" fill="#071d49" />
          <rect x="86" y="54" width="68" height="96" rx="16" fill="#0b2a6b" />
          <rect x="86" y="86" width="68" height="24" fill="#facc15" />
          <rect x="102" y="64" width="8" height="68" rx="4" fill="#ffffff" opacity="0.2" />
        </svg>
      );
    case 'ladder':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full max-w-[210px]" aria-hidden="true">
          <line x1="36" y1="62" x2="204" y2="62" stroke="#0f172a" strokeWidth="6" />
          <line x1="36" y1="122" x2="204" y2="122" stroke="#0f172a" strokeWidth="6" />
          {[56, 88, 120, 152, 184].map((x) => (
            <rect key={x} x={x} y="58" width="10" height="68" rx="2" fill="#facc15" />
          ))}
        </svg>
      );
    case 'bands':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full max-w-[200px]" aria-hidden="true">
          <rect x="50" y="52" width="140" height="24" rx="12" fill="none" stroke="#0b2a6b" strokeWidth="10" />
          <rect x="60" y="82" width="120" height="24" rx="12" fill="none" stroke="#facc15" strokeWidth="10" />
          <rect x="70" y="112" width="100" height="24" rx="12" fill="none" stroke="#1240a3" strokeWidth="10" />
        </svg>
      );
    case 'whistle':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full max-w-[190px]" aria-hidden="true">
          <path d="M52 138 Q86 92 114 96" fill="none" stroke="#facc15" strokeWidth="5" strokeLinecap="round" />
          <circle cx="132" cy="96" r="34" fill="#0f172a" />
          <rect x="134" y="64" width="52" height="24" rx="6" fill="#0f172a" />
          <circle cx="132" cy="96" r="14" fill="#0b2a6b" />
          <circle cx="132" cy="96" r="5" fill="#facc15" />
        </svg>
      );
    case 'tape':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full max-w-[190px]" aria-hidden="true">
          <circle cx="96" cy="90" r="42" fill="#0b2a6b" />
          <circle cx="96" cy="90" r="18" fill="#e2e8f0" />
          <circle cx="148" cy="94" r="38" fill="#facc15" />
          <circle cx="148" cy="94" r="16" fill="#e2e8f0" />
        </svg>
      );
    case 'team-kit':
      return (
        <div className="flex items-center justify-center gap-2 w-full px-4">
          <JerseyArt primary="#0b2a6b" secondary="#1240a3" accent="#facc15" />
          <svg viewBox="0 0 120 120" className="w-24 h-24 shrink-0" aria-hidden="true">
            <path d="M22 24 L98 24 L106 94 L66 94 L60 66 L54 94 L14 94 Z" fill="#0b2a6b" />
            <rect x="22" y="24" width="76" height="10" fill="#facc15" />
            <rect x="14" y="88" width="40" height="6" fill="#facc15" />
            <rect x="66" y="88" width="40" height="6" fill="#facc15" />
          </svg>
        </div>
      );
    case 'net':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full max-w-[220px]" aria-hidden="true">
          <path d="M36 138 L36 46 L204 46 L204 138" fill="none" stroke="#0b2a6b" strokeWidth="8" strokeLinecap="round" />
          {[56, 76, 96, 116, 136, 156, 176, 196].map((x) => (
            <line key={x} x1={x} y1="48" x2={x - 10} y2="136" stroke="#64748b" strokeWidth="1.5" strokeOpacity="0.65" />
          ))}
          {[64, 82, 100, 118, 134].map((y) => (
            <line key={y} x1="36" y1={y} x2="204" y2={y} stroke="#64748b" strokeWidth="1.5" strokeOpacity="0.65" />
          ))}
          <rect x="30" y="136" width="180" height="6" rx="3" fill="#facc15" />
        </svg>
      );
    default:
      return <JerseyArt primary="#0b2a6b" secondary="#1240a3" accent="#facc15" />;
  }
}

export function ProductVisual({
  imageUrl = '',
  variant = 'photo',
  alt,
  className = '',
}: ProductVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const validPhoto = isSafeImageUrl(imageUrl) && !imgFailed;

  if (validPhoto) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-slate-100 ${className}`}>
        <img
          src={imageUrl}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50/70 p-4 ${className}`}
      role="img"
      aria-label={alt}
    >
      {variant === 'jersey-red' && (
        <JerseyArt primary="#b91c1c" secondary="#7f1d1d" accent="#f8fafc" />
      )}
      {variant === 'jersey-white' && (
        <JerseyArt primary="#f8fafc" secondary="#cbd5e1" accent="#eab308" />
      )}
      {variant === 'jersey-blue-stripe' && (
        <JerseyArt primary="#0b2a6b" secondary="#9f1239" accent="#facc15" striped />
      )}
      {variant === 'jersey-navy' && (
        <JerseyArt primary="#0b2a6b" secondary="#1e3a8a" accent="#facc15" />
      )}
      {variant === 'jersey-gk' && (
        <JerseyArt primary="#facc15" secondary="#0f172a" accent="#0b2a6b" longSleeve />
      )}
      {variant === 'boots-black' && (
        <BootArt primary="#0f172a" accent="#facc15" sole="#f8fafc" />
      )}
      {variant === 'boots-yellow' && (
        <BootArt primary="#eab308" accent="#0b2a6b" sole="#ffffff" />
      )}
      {variant === 'ball-training' && <BallArt primary="#0b2a6b" accent="#1240a3" />}
      {variant === 'ball-academy' && <BallArt primary="#0b2a6b" accent="#facc15" />}
      {![
        'jersey-red',
        'jersey-white',
        'jersey-blue-stripe',
        'jersey-navy',
        'jersey-gk',
        'boots-black',
        'boots-yellow',
        'ball-training',
        'ball-academy',
      ].includes(variant) && <EquipmentArt variant={variant} />}
    </div>
  );
}
