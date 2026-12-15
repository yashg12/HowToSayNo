import { useEffect, useRef, useState } from 'react';

const MODES = [
  { id: 'off', label: 'Off', icon: '✨', title: 'Turn off weather animation' },
  { id: 'snow', label: 'Snow', icon: '❄️', title: 'Snowfall (Nov–Feb default)' },
  { id: 'autumn', label: 'Autumn', icon: '🍂', title: 'Autumn leaves (Mar–Jun default)' },
  { id: 'rain', label: 'Rain', icon: '🌧️', title: 'Light rain (Jul–Oct default)' },
];

const STORAGE_KEY = 'howtosayno_bg_effect';
const AUTUMN_COLORS = ['#f97316', '#ea580c', '#eab308', '#dc2626', '#d97706'];
const SNOW_COLORS = ['#bae6fd', '#93c5fd', '#7dd3fc', '#a5f3fc'];

/**
 * Picks the default seasonal animation from the user's real-time system clock:
 * - Nov–Feb (months 10, 11, 0, 1): snow
 * - Mar–Jun (months 2, 3, 4, 5): autumn
 * - Jul–Oct (months 6, 7, 8, 9): rain
 */
function getCalendarSeason() {
  const month = new Date().getMonth(); // 0 = Jan, 11 = Dec
  if (month === 10 || month === 11 || month === 0 || month === 1) return 'snow';
  if (month >= 2 && month <= 5) return 'autumn';
  return 'rain';
}

function getInitialMode() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && MODES.some((m) => m.id === saved)) {
      return saved;
    }
  } catch {
    // ignore storage errors (e.g. private browsing)
  }
  return getCalendarSeason();
}

function createParticle(width, height, mode, randomY) {
  if (mode === 'rain') {
    return {
      x: Math.random() * (width + 120) - 60,
      y: randomY ? Math.random() * height : -30,
      length: 10 + Math.random() * 14,
      speedY: 7 + Math.random() * 4,
      speedX: -1.4 - Math.random() * 0.8,
      opacity: 0.1 + Math.random() * 0.08,
    };
  }

  const isSnow = mode === 'snow';
  const isStar = isSnow && Math.random() < 0.45;
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -20,
    size: isSnow ? (isStar ? 3.5 + Math.random() * 3.5 : 2 + Math.random() * 2.8) : 4.5 + Math.random() * 4.5,
    speedY: isSnow ? 0.55 + Math.random() * 1.0 : 0.75 + Math.random() * 1.15,
    speedX: isSnow ? (Math.random() - 0.5) * 0.5 : 0.25 + Math.random() * 0.5,
    swayOffset: Math.random() * Math.PI * 2,
    swaySpeed: 0.014 + Math.random() * 0.018,
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * 0.028,
    opacity: isSnow ? 0.35 + Math.random() * 0.25 : 0.22 + Math.random() * 0.16,
    color: isSnow
      ? SNOW_COLORS[Math.floor(Math.random() * SNOW_COLORS.length)]
      : AUTUMN_COLORS[Math.floor(Math.random() * AUTUMN_COLORS.length)],
    shape: isStar ? 'star' : 'circle',
  };
}

function SeasonalDecorations({ mode }) {
  if (mode === 'off') return null;

  const baseStyle = {
    position: 'fixed',
    pointerEvents: 'none',
    zIndex: 0,
    opacity: 0.16,
    userSelect: 'none',
  };

  if (mode === 'snow') {
    return (
      <>
        <svg
          aria-hidden="true"
          width="130"
          height="110"
          viewBox="0 0 130 110"
          fill="none"
          style={{ ...baseStyle, bottom: '10px', left: '16px' }}
        >
          <rect x="26" y="84" width="8" height="16" rx="2" fill="#94a3b8" />
          <polygon points="30,28 8,62 52,62" fill="#cbd5e1" />
          <polygon points="30,44 5,84 55,84" fill="#94a3b8" />
          <path d="M22 40 Q30 33 38 40 L34 33 L30 28 Z" fill="#ffffff" />
          <circle cx="88" cy="84" r="16" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
          <circle cx="88" cy="60" r="11" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="1.5" />
          <circle cx="84" cy="57" r="1.4" fill="#475569" />
          <circle cx="92" cy="57" r="1.4" fill="#475569" />
          <polygon points="88,60 97,62 88,64" fill="#fb923c" />
          <rect x="78" y="47" width="20" height="3" rx="1.5" fill="#475569" />
          <rect x="81" y="38" width="14" height="10" rx="1.5" fill="#475569" />
          <path d="M77 70 Q88 74 99 70" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="64" cy="102" rx="58" ry="6" fill="#e2e8f0" />
        </svg>

        <svg
          aria-hidden="true"
          width="110"
          height="72"
          viewBox="0 0 110 72"
          fill="none"
          style={{ ...baseStyle, bottom: '10px', right: '96px' }}
        >
          <path d="M12 60 A42 40 0 0 1 96 60 Z" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
          <path d="M40 60 A14 16 0 0 1 68 60 Z" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1.5" />
          <path d="M22 44 H86 M15 52 H93 M34 30 H74" stroke="#94a3b8" strokeWidth="1" strokeDasharray="6 4" />
          <ellipse cx="54" cy="62" rx="50" ry="5" fill="#f1f5f9" />
        </svg>
      </>
    );
  }

  if (mode === 'autumn') {
    return (
      <>
        <svg
          aria-hidden="true"
          width="140"
          height="120"
          viewBox="0 0 140 120"
          fill="none"
          style={{ ...baseStyle, bottom: '8px', left: '14px' }}
        >
          <path d="M44 112 Q46 80 42 54 M42 74 Q26 62 18 54 M44 68 Q62 56 72 44" stroke="#9a3412" strokeWidth="4" strokeLinecap="round" />
          <circle cx="42" cy="40" r="22" fill="#fb923c" />
          <circle cx="24" cy="48" r="15" fill="#f59e0b" />
          <circle cx="62" cy="42" r="16" fill="#ea580c" />
          <circle cx="44" cy="24" r="13" fill="#facc15" />
          <path d="M84 52 Q102 44 116 50 T132 42" stroke="#d97706" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M88 68 Q106 62 120 68" stroke="#ea580c" strokeWidth="1.3" strokeLinecap="round" />
          <ellipse cx="96" cy="58" rx="4.5" ry="2.5" transform="rotate(-25 96 58)" fill="#f97316" />
          <ellipse cx="114" cy="78" rx="4" ry="2.2" transform="rotate(20 114 78)" fill="#eab308" />
          <ellipse cx="82" cy="88" rx="4.5" ry="2.4" transform="rotate(-15 82 88)" fill="#dc2626" />
        </svg>

        <svg
          aria-hidden="true"
          width="100"
          height="50"
          viewBox="0 0 100 50"
          fill="none"
          style={{ ...baseStyle, bottom: '12px', right: '96px' }}
        >
          <path d="M12 38 Q30 16 54 24 Q76 18 88 38 Z" fill="#fdba74" />
          <ellipse cx="30" cy="34" rx="7" ry="3.5" transform="rotate(-18 30 34)" fill="#f97316" />
          <ellipse cx="52" cy="31" rx="7" ry="3.5" transform="rotate(14 52 31)" fill="#dc2626" />
          <ellipse cx="70" cy="35" rx="6.5" ry="3" transform="rotate(-10 70 35)" fill="#eab308" />
        </svg>
      </>
    );
  }

  if (mode === 'rain') {
    return (
      <>
        <svg
          aria-hidden="true"
          width="120"
          height="64"
          viewBox="0 0 120 64"
          fill="none"
          style={{ ...baseStyle, top: '76px', left: '16px', opacity: 0.24 }}
        >
          <path
            d="M28 46 H92 A14 14 0 0 0 90 18 A20 20 0 0 0 54 14 A16 16 0 0 0 28 24 A12 12 0 0 0 28 46 Z"
            fill="#cbd5e1"
            stroke="#94a3b8"
            strokeWidth="1.5"
          />
          <line x1="40" y1="52" x2="36" y2="62" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="60" y1="52" x2="56" y2="62" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="80" y1="52" x2="76" y2="62" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round" />
        </svg>

        <svg
          aria-hidden="true"
          width="120"
          height="96"
          viewBox="0 0 120 96"
          fill="none"
          style={{ ...baseStyle, bottom: '10px', left: '16px' }}
        >
          <path d="M22 46 A34 32 0 0 1 90 46 Q73 40 56 46 Q39 40 22 46 Z" fill="#93c5fd" stroke="#3b82f6" strokeWidth="1.5" />
          <path d="M56 14 V74 A6 6 0 0 0 68 74" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="56" cy="86" rx="44" ry="6" fill="none" stroke="#60a5fa" strokeWidth="1.2" />
          <ellipse cx="56" cy="86" rx="22" ry="3" fill="none" stroke="#93c5fd" strokeWidth="1" />
        </svg>

        <svg
          aria-hidden="true"
          width="96"
          height="36"
          viewBox="0 0 96 36"
          fill="none"
          style={{ ...baseStyle, bottom: '14px', right: '96px' }}
        >
          <ellipse cx="48" cy="20" rx="38" ry="8" fill="#dbeafe" stroke="#60a5fa" strokeWidth="1.2" />
          <ellipse cx="48" cy="20" rx="18" ry="4" fill="none" stroke="#3b82f6" strokeWidth="1" />
        </svg>
      </>
    );
  }

  return null;
}

export default function SeasonalBackground() {
  const [mode, setMode] = useState(getInitialMode);
  const canvasRef = useRef(null);

  useEffect(() => {
    const onModeChange = (event) => {
      if (event.detail && MODES.some((m) => m.id === event.detail)) {
        setMode(event.detail);
      }
    };
    window.addEventListener('howtosayno:bg_effect', onModeChange);
    return () => window.removeEventListener('howtosayno:bg_effect', onModeChange);
  }, []);

  // Lightweight canvas loop (zero external dependencies)
  useEffect(() => {
    if (mode === 'off') return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const count =
      mode === 'rain'
        ? Math.min(70, Math.max(30, Math.floor(width / 24)))
        : Math.min(38, Math.max(16, Math.floor(width / 40)));

    let particles = [];
    for (let i = 0; i < count; i++) {
      particles.push(createParticle(width, height, mode, true));
    }

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const requestFrame =
      window.requestAnimationFrame || ((cb) => window.setTimeout(cb, 16));
    const cancelFrame =
      window.cancelAnimationFrame || ((id) => window.clearTimeout(id));

    let rafId = 0;
    let active = true;

    const draw = () => {
      if (!active) return;

      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];

          if (mode === 'rain') {
            p.x += p.speedX;
            p.y += p.speedY;

            if (p.y > height + 30 || p.x < -60) {
              particles[i] = createParticle(width, height, mode, false);
              continue;
            }

            ctx.save();
            ctx.globalAlpha = p.opacity;
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x + p.speedX * 1.4, p.y + p.length);
            ctx.stroke();
            ctx.restore();
            continue;
          }

          p.swayOffset += p.swaySpeed;
          p.y += p.speedY;
          p.x += p.speedX + Math.sin(p.swayOffset) * 0.45;
          p.rotation += p.rotationSpeed;

          if (p.y > height + 20 || p.x < -30 || p.x > width + 30) {
            particles[i] = createParticle(width, height, mode, false);
            continue;
          }

          ctx.save();
          ctx.globalAlpha = p.opacity;
          ctx.translate(p.x, p.y);

          if (mode === 'snow') {
            ctx.fillStyle = p.color;
            ctx.strokeStyle = p.color;
            ctx.shadowColor = 'rgba(96, 165, 250, 0.35)';
            ctx.shadowBlur = 3;
            if (p.shape === 'star') {
              ctx.rotate(p.rotation);
              ctx.lineWidth = 1.1;
              for (let a = 0; a < 3; a++) {
                ctx.rotate(Math.PI / 3);
                ctx.beginPath();
                ctx.moveTo(-p.size, 0);
                ctx.lineTo(p.size, 0);
                ctx.stroke();
              }
            } else {
              ctx.beginPath();
              ctx.arc(0, 0, p.size, 0, Math.PI * 2);
              ctx.fill();
            }
          } else {
            ctx.rotate(p.rotation);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
        }
      }

      rafId = requestFrame(draw);
    };

    rafId = requestFrame(draw);

    return () => {
      active = false;
      cancelFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [mode]);

  return (
    <>
      {mode !== 'off' && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            pointerEvents: 'none',
            zIndex: 0,
          }}
        />
      )}

      <SeasonalDecorations mode={mode} />
    </>
  );
}

export function SeasonalToggle() {
  const [mode, setMode] = useState(getInitialMode);
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  const selectMode = (nextMode) => {
    setMode(nextMode);
    setOpen(false);
    try {
      localStorage.setItem(STORAGE_KEY, nextMode);
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new CustomEvent('howtosayno:bg_effect', { detail: nextMode }));
  };

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const current = MODES.find((m) => m.id === mode) || MODES[0];

  return (
    <div
      ref={menuRef}
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        flexShrink: 0,
        zIndex: 120,
      }}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Choose weather background animation"
        title={`Weather theme: ${current.label}`}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '5px',
          padding: '6px 10px',
          borderRadius: '9999px',
          background: '#f8fafc',
          border: '1px solid rgba(15, 23, 42, 0.14)',
          color: '#0f172a',
          fontSize: '12px',
          fontWeight: 600,
          cursor: 'pointer',
          lineHeight: 1,
          whiteSpace: 'nowrap',
        }}
      >
        <span aria-hidden="true">{current.icon}</span>
        <span>{current.label}</span>
        <span aria-hidden="true" style={{ fontSize: '9px', opacity: 0.65 }}>
          {open ? '▲' : '▼'}
        </span>
      </button>

      {open && (
        <div
          role="menu"
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            right: 0,
            minWidth: '140px',
            background: '#ffffff',
            border: '1px solid rgba(15, 23, 42, 0.12)',
            borderRadius: '12px',
            padding: '4px',
            boxShadow: '0 10px 28px rgba(15, 23, 42, 0.12)',
          }}
        >
          {MODES.map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                title={m.title}
                onClick={() => selectMode(m.id)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  padding: '8px 10px',
                  border: 'none',
                  borderRadius: '8px',
                  background: active ? '#f1f5f9' : 'transparent',
                  color: '#0f172a',
                  fontSize: '13px',
                  fontWeight: active ? 700 : 500,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                  <span aria-hidden="true">{m.icon}</span>
                  <span>{m.label}</span>
                </span>
                {active && <span aria-hidden="true" style={{ fontSize: '11px' }}>✓</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
