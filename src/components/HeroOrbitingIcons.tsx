import React, { useEffect, useRef } from 'react';

interface FloatingSocialIconSpec {
  id: string;
  label: string;
  href?: string;
  accent: 'blue' | 'orange';
  // Relative 3D-projected crystal stone coordinates around the 3D logo center
  offsetXFactor: number;
  offsetYFactor: number;
  floatSpeed: number;
  floatPhase: number;
  renderSvg: () => React.ReactNode;
}

const SOCIAL_FLOATING_ICONS: FloatingSocialIconSpec[] = [
  {
    id: 'instagram',
    label: 'إنستغرام',
    href: 'https://instagram.com/adixmediaa',
    accent: 'orange',
    offsetXFactor: -0.92,
    offsetYFactor: -0.72,
    floatSpeed: 1.15,
    floatPhase: 0.2,
    renderSvg: () => (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" aria-hidden="true">
        <rect
          x="3"
          y="3"
          width="18"
          height="18"
          rx="5"
          stroke="#F97316"
          strokeWidth="1.9"
        />
        <circle cx="12" cy="12" r="4" stroke="#38BDF8" strokeWidth="1.9" />
        <circle cx="17.5" cy="6.5" r="1.2" fill="#F97316" />
      </svg>
    ),
  },
  {
    id: 'whatsapp',
    label: 'واتساب',
    href: 'https://wa.me/962779769501',
    accent: 'blue',
    offsetXFactor: 0.94,
    offsetYFactor: -0.68,
    floatSpeed: 1.05,
    floatPhase: 1.1,
    renderSvg: () => (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" aria-hidden="true">
        <path
          d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.7-1.2A9 9 0 1 0 12 3Z"
          stroke="#38BDF8"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M9.5 8.8c-.3 0-.6.1-.8.4-.3.3-.9.9-.9 2s.9 2.3 1.1 2.5c.1.2 1.8 2.8 4.4 3.8 2.1.8 2.6.7 3 .6.5-.1 1.4-.6 1.6-1.2.2-.6.2-1.1.1-1.2-.1-.1-.3-.2-.6-.4l-1.5-.7c-.3-.1-.5-.1-.7.2-.2.3-.6.8-.8.9-.1.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.8-.7-1.4-1.6-1.5-1.9-.2-.3 0-.4.1-.6l.5-.6c.2-.2.2-.4.3-.6.1-.2 0-.4 0-.6l-.7-1.7c-.2-.4-.4-.4-.7-.4Z"
          fill="#F97316"
        />
      </svg>
    ),
  },
  {
    id: 'facebook',
    label: 'فيسبوك',
    accent: 'blue',
    offsetXFactor: -1.08,
    offsetYFactor: 0.05,
    floatSpeed: 1.25,
    floatPhase: 2.0,
    renderSvg: () => (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" aria-hidden="true">
        <path
          d="M14 8h2.5V4.5H14c-2.5 0-4 1.6-4 4v2H7.5V14H10v6h3.5v-6h2.6l.4-3.5h-3v-1.7c0-.5.3-.8.5-.8Z"
          stroke="#38BDF8"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: 'tiktok',
    label: 'تيك توك',
    accent: 'orange',
    offsetXFactor: 1.06,
    offsetYFactor: 0.08,
    floatSpeed: 1.18,
    floatPhase: 2.9,
    renderSvg: () => (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" aria-hidden="true">
        <path
          d="M14 4v10.2a3.8 3.8 0 1 1-3.2-3.7"
          stroke="#38BDF8"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M14 4c.6 2.3 2.3 3.9 4.5 4.2"
          stroke="#F97316"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: 'x',
    label: 'إكس',
    accent: 'orange',
    offsetXFactor: -0.86,
    offsetYFactor: 0.78,
    floatSpeed: 1.1,
    floatPhase: 3.7,
    renderSvg: () => (
      <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" aria-hidden="true">
        <path
          d="M4.5 4.5l6.2 8.1-6.2 6.9h2.2l5-5.5 4.2 5.5h3.6l-6.6-8.6 5.8-6.4h-2.2l-4.6 5.1-3.8-5.1H4.5Z"
          stroke="#F97316"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: 'youtube',
    label: 'يوتيوب',
    accent: 'orange',
    offsetXFactor: 0.88,
    offsetYFactor: 0.76,
    floatSpeed: 1.22,
    floatPhase: 4.5,
    renderSvg: () => (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" aria-hidden="true">
        <rect
          x="2.8"
          y="5.5"
          width="18.4"
          height="13"
          rx="4"
          stroke="#F97316"
          strokeWidth="1.9"
        />
        <polygon points="10,9.2 15.5,12 10,14.8" fill="#38BDF8" />
      </svg>
    ),
  },
  {
    id: 'linkedin',
    label: 'لينكدإن',
    accent: 'blue',
    offsetXFactor: -1.32,
    offsetYFactor: -0.35,
    floatSpeed: 1.08,
    floatPhase: 5.2,
    renderSvg: () => (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" aria-hidden="true">
        <rect
          x="3.5"
          y="3.5"
          width="17"
          height="17"
          rx="3.5"
          stroke="#38BDF8"
          strokeWidth="1.8"
        />
        <path
          d="M8 10.5v6M8 7.5v.1M11.5 16.5v-3.4c0-1.5 1-2.6 2.3-2.6s2.2 1 2.2 2.6v3.4"
          stroke="#F97316"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: 'snapchat',
    label: 'سناب شات',
    accent: 'blue',
    offsetXFactor: 1.32,
    offsetYFactor: -0.35,
    floatSpeed: 1.14,
    floatPhase: 5.9,
    renderSvg: () => (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" aria-hidden="true">
        <path
          d="M12 4.2c-2.8 0-4.6 1.9-4.6 4.7v2c-.6.3-1.4.4-1.8.6-.3.2-.2.7.2.9.8.3 1.4.6 1.6 1-.3 1.3-1.3 2.3-2.7 2.8-.3.1-.3.6 0 .7 1.2.4 2.2.6 2.8 1.3.4.5 1 .6 1.7.4.8-.2 1.7-.3 2.8-.3s2 .1 2.8.3c.7.2 1.3.1 1.7-.4.6-.7 1.6-.9 2.8-1.3.3-.1.3-.6 0-.7-1.4-.5-2.4-1.5-2.7-2.8.2-.4.8-.7 1.6-1 .4-.2.5-.7.2-.9-.4-.2-1.2-.3-1.8-.6v-2c0-2.8-1.8-4.7-4.6-4.7Z"
          stroke="#38BDF8"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
];

export const HeroOrbitingIcons: React.FC = () => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    let animId = 0;
    const startTs = performance.now();
    const total = SOCIAL_FLOATING_ICONS.length;

    const updateFloatingPositions = (now: number) => {
      const stage = stageRef.current;
      if (stage) {
        const w = stage.clientWidth || window.innerWidth;
        const h = stage.clientHeight || 720;
        const elapsed = (now - startTs) / 1000;

        const isDesktop = w >= 1024;
        const cx = w * 0.5;
        const cy = h * 0.255;

        const spreadX = isDesktop ? Math.min(220, w * 0.19) : Math.min(130, w * 0.33);
        const spreadY = isDesktop ? Math.min(110, h * 0.155) : Math.min(90, h * 0.135);

        for (let i = 0; i < total; i++) {
          const el = itemRefs.current[i];
          if (!el) continue;

          const spec = SOCIAL_FLOATING_ICONS[i];
          // Gentle crystal-like floating motion in place around the 3D logo
          const floatX = Math.cos(elapsed * 0.7 * spec.floatSpeed + spec.floatPhase) * 9;
          const floatY = Math.sin(elapsed * 1.1 * spec.floatSpeed + spec.floatPhase) * 10;
          const tiltDeg = Math.sin(elapsed * 0.8 + spec.floatPhase) * 6;

          const x = cx + spec.offsetXFactor * spreadX + floatX;
          const y = cy + spec.offsetYFactor * spreadY + floatY;

          el.style.transform = `translate3d(${(x - 21).toFixed(1)}px, ${(y - 21).toFixed(1)}px, 0) rotate(${tiltDeg.toFixed(1)}deg)`;
        }
      }

      animId = requestAnimationFrame(updateFloatingPositions);
    };

    animId = requestAnimationFrame(updateFloatingPositions);
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <div
      ref={stageRef}
      data-testid="hero-orbiting-icons"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
    >
      {SOCIAL_FLOATING_ICONS.map((icon, idx) => {
        const borderGlowClass =
          icon.accent === 'blue'
            ? 'border-sky-400/50 shadow-[0_0_16px_rgba(56,189,248,0.2)]'
            : 'border-orange-500/50 shadow-[0_0_16px_rgba(249,115,22,0.2)]';

        const baseBadgeClass = `w-10 h-10 md:w-11 md:h-11 rounded-xl bg-[#050914]/90 border ${borderGlowClass} flex items-center justify-center transition-colors`;

        if (icon.href) {
          return (
            <a
              key={icon.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              href={icon.href}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`orbit-icon-${icon.id}`}
              aria-label={icon.label}
              title={icon.label}
              className={`pointer-events-auto absolute top-0 left-0 ${baseBadgeClass} hover:border-[#D4AF37] hover:bg-[#0B1224] cursor-pointer`}
            >
              {icon.renderSvg()}
            </a>
          );
        }

        return (
          <div
            key={icon.id}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            data-testid={`orbit-icon-${icon.id}`}
            aria-label={icon.label}
            title={icon.label}
            className={`pointer-events-none absolute top-0 left-0 ${baseBadgeClass}`}
          >
            {icon.renderSvg()}
          </div>
        );
      })}
    </div>
  );
};
