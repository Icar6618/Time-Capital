interface AchievementEmblemSvgProps {
  id: string;
  unlocked?: boolean;
}

const EMBLEM_ACCENT: Record<string, { glow: string; border: string }> = {
  'ideas-insights': { glow: '#facc15', border: 'rgba(250,204,21,0.55)' },
  'time-regularity': { glow: '#38bdf8', border: 'rgba(56,189,248,0.55)' },
  'finance-streams': { glow: '#10b981', border: 'rgba(16,185,129,0.55)' },
  'daily-mission': { glow: '#c084fc', border: 'rgba(192,132,252,0.55)' },
  'templates-structure': { glow: '#a855f7', border: 'rgba(168,85,247,0.55)' },
  'audio-reports': { glow: '#2dd4bf', border: 'rgba(45,212,191,0.55)' },
  'media-visual': { glow: '#38bdf8', border: 'rgba(56,189,248,0.55)' },
  unbreakable: { glow: '#f97316', border: 'rgba(249,115,22,0.6)' },
  weekend_hero: { glow: '#38bdf8', border: 'rgba(56,189,248,0.6)' },
  time_lord: { glow: '#d946ef', border: 'rgba(217,70,239,0.6)' },
  focus_sniper: { glow: '#fb7185', border: 'rgba(251,113,133,0.6)' },
  early_start: { glow: '#fbbf24', border: 'rgba(251,191,36,0.6)' },
  productivity_machine: { glow: '#a855f7', border: 'rgba(168,85,247,0.6)' },
  perfect_day: { glow: '#10b981', border: 'rgba(16,185,129,0.6)' },
  time_traveler: { glow: '#2dd4bf', border: 'rgba(45,212,191,0.6)' },
  letter_from_past: { glow: '#f59e0b', border: 'rgba(245,158,11,0.6)' },
  slot_architect: { glow: '#c084fc', border: 'rgba(192,132,252,0.6)' },
  time_investor: { glow: '#facc15', border: 'rgba(250,204,21,0.6)' },
  style_collector: { glow: '#fbbf24', border: 'rgba(251,191,36,0.6)' }
};

export function AchievementEmblemSvg({ id, unlocked = false }: AchievementEmblemSvgProps) {
  const accent = EMBLEM_ACCENT[id] ?? { glow: '#a855f7', border: 'rgba(168,85,247,0.55)' };

  return (
    <div
      className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border"
      style={{
        borderColor: accent.border,
        background: `radial-gradient(circle at 50% 35%, ${accent.glow}45 0%, #120826 78%)`,
        boxShadow: unlocked
          ? `0 0 18px ${accent.glow}66, inset 0 1px 1px rgba(255,255,255,0.45)`
          : `0 0 12px ${accent.glow}35, inset 0 1px 1px rgba(255,255,255,0.35)`
      }}
    >
      <svg
        viewBox="0 0 64 64"
        className="h-full w-full"
        style={{ filter: `drop-shadow(0 0 6px ${accent.glow}99)` }}
        fill="none"
      >
        <defs>
          <radialGradient id={`bg_${id}`} cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#1e1436" />
            <stop offset="100%" stopColor="#07040e" />
          </radialGradient>
          <linearGradient id="gFlame" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="55%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#dc2626" />
          </linearGradient>
          <linearGradient id="gShield" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#67e8f9" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
          <linearGradient id="gTime" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e879f9" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
          <linearGradient id="gSniper" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fb7185" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
          <linearGradient id="gSun" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
          <linearGradient id="gBolt" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#c084fc" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
          <linearGradient id="gEmerald" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6ee7b7" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
          <linearGradient id="gPortal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2dd4bf" />
            <stop offset="100%" stopColor="#8b5cf6" />
          </linearGradient>
          <linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
        </defs>

        {/* Luminous Ring */}
        <circle cx="32" cy="32" r="24" stroke="rgba(255,255,255,0.18)" strokeWidth="1.2" />

        {id === 'unbreakable' && (
          <g>
            <circle cx="32" cy="34" r="14" fill="rgba(249,115,22,0.18)" />
            <path
              d="M32 14C32 14 43 24 43 35C43 41.5 38 47 32 47C26 47 21 41.5 21 35C21 29.5 24.5 25 26 23.5C26 26.5 28 28 28 28C28 22 32 14 32 14Z"
              fill="url(#gFlame)"
            />
            <path
              d="M32 28C32 28 37 33 37 38C37 41 34.8 43.5 32 43.5C29.2 43.5 27 41 27 38C27 34.5 32 28 32 28Z"
              fill="#fef9c3"
            />
          </g>
        )}

        {id === 'weekend_hero' && (
          <g>
            <circle cx="32" cy="32" r="14" fill="rgba(56,189,248,0.16)" />
            <path
              d="M32 15L45 20V32C45 40.5 39.5 46.5 32 49C24.5 46.5 19 40.5 19 32V20L32 15Z"
              fill="rgba(37,99,235,0.25)"
              stroke="url(#gShield)"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M32 24L34.3 29.2L40 29.8L35.7 33.5L37 39L32 36L27 39L28.3 33.5L24 29.8L29.7 29.2L32 24Z"
              fill="#fde047"
            />
          </g>
        )}

        {id === 'time_lord' && (
          <g>
            <circle cx="32" cy="32" r="14" fill="rgba(168,85,247,0.18)" />
            <path
              d="M22 17H42M22 47H42M24 17V21C24 26 29 29 32 32C35 29 40 26 40 21V17M24 47V43C24 38 29 35 32 32C35 35 40 38 40 43V47"
              stroke="url(#gTime)"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M27 44H37L32 38L27 44Z" fill="#fde047" />
          </g>
        )}

        {id === 'focus_sniper' && (
          <g>
            <circle cx="32" cy="32" r="14" stroke="url(#gSniper)" strokeWidth="2.2" />
            <circle cx="32" cy="32" r="7.5" stroke="#e9d5ff" strokeWidth="1.6" strokeDasharray="3 2" />
            <path
              d="M32 13V20M32 44V51M13 32H20M44 32H51"
              stroke="url(#gSniper)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="32" cy="32" r="3" fill="#fb7185" />
          </g>
        )}

        {id === 'early_start' && (
          <g>
            <circle cx="32" cy="34" r="10" fill="url(#gSun)" />
            <path
              d="M16 42H48M32 15V20M20 22L23.5 25.5M44 22L40.5 25.5M16 34H20M44 34H48"
              stroke="#fde047"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <rect x="14" y="42" width="36" height="8" fill="#090612" />
            <path d="M18 42H46" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}

        {id === 'productivity_machine' && (
          <g>
            <circle cx="32" cy="32" r="15" stroke="rgba(192,132,252,0.45)" strokeWidth="2" strokeDasharray="5 3" />
            <path
              d="M34 15L22 34H31L29 49L42 30H33L34 15Z"
              fill="url(#gBolt)"
              stroke="#f5f3ff"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </g>
        )}

        {id === 'perfect_day' && (
          <g>
            <circle cx="32" cy="32" r="15" fill="rgba(16,185,129,0.16)" stroke="url(#gEmerald)" strokeWidth="2.2" />
            <path
              d="M24 32.5L29.5 38L41 26"
              stroke="#6ee7b7"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="44" cy="20" r="2.2" fill="#fde047" />
          </g>
        )}

        {id === 'time_traveler' && (
          <g>
            <circle cx="32" cy="32" r="15" stroke="url(#gPortal)" strokeWidth="2.2" />
            <path
              d="M32 21C38 21 43 26 43 32C43 38 38 43 32 43C27 43 23 39.5 22.2 35"
              stroke="#5eead4"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M32 26C35.3 26 38 28.7 38 32C38 35.3 35.3 38 32 38"
              stroke="#c084fc"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="32" cy="32" r="2.5" fill="#fff" />
          </g>
        )}

        {id === 'letter_from_past' && (
          <g>
            <rect
              x="17"
              y="22"
              width="30"
              height="21"
              rx="4"
              fill="rgba(217,119,6,0.18)"
              stroke="url(#gGold)"
              strokeWidth="2.2"
            />
            <path
              d="M18 24L32 34L46 24"
              stroke="url(#gGold)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="32" cy="34" r="3.5" fill="#f43f5e" stroke="#fde68a" strokeWidth="1.2" />
          </g>
        )}

        {id === 'ideas-insights' && (
          <g>
            <circle cx="32" cy="27" r="11" fill="rgba(253,224,71,0.16)" />
            <path
              d="M26 36C24 33.5 22 30.8 22 27C22 21.5 26.5 17 32 17C37.5 17 42 21.5 42 27C42 30.8 40 33.5 38 36H26Z"
              fill="rgba(250,204,21,0.22)"
              stroke="url(#gSun)"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path d="M27 41H37M29 45H35" stroke="#fde047" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M32 23V31M29 27H35" stroke="#fef9c3" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        )}

        {id === 'time-regularity' && (
          <g>
            <circle cx="32" cy="32" r="14" stroke="url(#gShield)" strokeWidth="2.2" />
            <path
              d="M32 22V32L39 36"
              stroke="#67e8f9"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="32" cy="32" r="2.5" fill="#fde047" />
          </g>
        )}

        {id === 'finance-streams' && (
          <g>
            <path
              d="M22 22H42L48 30L32 47L16 30L22 22Z"
              fill="rgba(16,185,129,0.2)"
              stroke="url(#gEmerald)"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path d="M16 30H48M22 22L27 30L32 47L37 30L42 22" stroke="#6ee7b7" strokeWidth="1.3" opacity="0.7" />
          </g>
        )}

        {id === 'daily-mission' && (
          <g>
            <path
              d="M19 45L44 20M44 20H35M44 20V29"
              stroke="url(#gTime)"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M45 45L20 20M20 20H29M20 20V29"
              stroke="url(#gGold)"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )}

        {id === 'templates-structure' && (
          <g>
            <rect x="18" y="18" width="12" height="12" rx="3" fill="rgba(168,85,247,0.35)" stroke="#c084fc" strokeWidth="2" />
            <rect x="34" y="18" width="12" height="12" rx="3" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" strokeWidth="2" />
            <rect x="18" y="34" width="12" height="12" rx="3" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" strokeWidth="2" />
            <rect x="34" y="34" width="12" height="12" rx="3" fill="rgba(250,204,21,0.25)" stroke="#fde047" strokeWidth="2" />
          </g>
        )}

        {id === 'audio-reports' && (
          <g>
            <path
              d="M18 32V32M23 26V38M28 20V44M33 24V40M38 18V46M43 27V37M48 31V33"
              stroke="url(#gPortal)"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
        )}

        {id === 'media-visual' && (
          <g>
            <circle cx="32" cy="32" r="14" fill="rgba(56,189,248,0.14)" stroke="url(#gBolt)" strokeWidth="2.2" />
            <circle cx="32" cy="32" r="8" stroke="#c084fc" strokeWidth="2" />
            <circle cx="32" cy="32" r="3.5" fill="#67e8f9" />
            <circle cx="36.5" cy="27.5" r="1.5" fill="#fff" />
          </g>
        )}

        {id === 'slot_architect' && (
          <g>
            <rect x="20" y="29" width="24" height="17" rx="4" fill="rgba(168,85,247,0.22)" stroke="url(#gTime)" strokeWidth="2.2" />
            <path d="M25 29V23C25 19.2 28.1 16 32 16C35.5 16 38.4 18.5 38.9 21.8" stroke="#fde047" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="32" cy="37" r="2.5" fill="#fde047" />
          </g>
        )}

        {id === 'time_investor' && (
          <g>
            <circle cx="32" cy="32" r="14" fill="rgba(250,204,21,0.16)" stroke="url(#gGold)" strokeWidth="2.4" />
            <path d="M32 22V42M27.5 27.5C27.5 25.5 29.4 24.5 32 24.5C34.6 24.5 36.5 25.5 36.5 27.5C36.5 29.8 34.2 30.5 32 31.2C29.8 31.9 27.5 32.8 27.5 35.2C27.5 37.4 29.4 38.5 32 38.5C34.6 38.5 36.5 37.4 36.5 35.5" stroke="#fef08a" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        )}

        {id === 'style_collector' && (
          <g>
            <path d="M17 42L20 24L27.5 31L32 20L36.5 31L44 24L47 42H17Z" fill="rgba(250,204,21,0.22)" stroke="url(#gGold)" strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="32" cy="18" r="2" fill="#fde047" />
          </g>
        )}
      </svg>
    </div>
  );
}
