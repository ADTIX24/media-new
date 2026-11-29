import React, { useState } from 'react';
import { ServiceItem, calculateCardTilt, TiltTransform } from '../utils/agencyLogic';
import { ArrowUpLeft, Check } from 'lucide-react';

interface ServiceCard3DProps {
  service: ServiceItem;
  onSelectService: (service: ServiceItem) => void;
}

function renderCustomServiceIcon(id: string) {
  switch (id) {
    case 'social-media':
      return (
        <svg viewBox="0 0 36 36" fill="none" className="w-8 h-8" aria-hidden="true">
          <path
            d="M7 12C7 8.68629 9.68629 6 13 6H23C26.3137 6 29 8.68629 29 12V20C29 23.3137 26.3137 26 23 26H16L10 31V26C8.34315 25.4 7 22.9 7 20V12Z"
            stroke="#38BDF8"
            strokeWidth="2"
          />
          <path
            d="M13 15H23M13 19.5H19"
            stroke="#F97316"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="25.5" cy="9.5" r="3" fill="#D4AF37" />
        </svg>
      );
    case 'ecommerce':
      return (
        <svg viewBox="0 0 36 36" fill="none" className="w-8 h-8" aria-hidden="true">
          <path
            d="M6 9H9.5L12.2 22.5C12.4 23.4 13.2 24 14.1 24H25.8C26.7 24 27.5 23.4 27.7 22.5L29.5 13H10.5"
            stroke="#F97316"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="14.5" cy="28.5" r="2.2" fill="#38BDF8" />
          <circle cx="25" cy="28.5" r="2.2" fill="#D4AF37" />
          <path d="M16 17.5L18.5 20L23.5 15" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'web-design':
      return (
        <svg viewBox="0 0 36 36" fill="none" className="w-8 h-8" aria-hidden="true">
          <rect
            x="5"
            y="7"
            width="26"
            height="20"
            rx="3.5"
            stroke="#D4AF37"
            strokeWidth="2"
          />
          <path d="M5 12.5H31" stroke="#38BDF8" strokeWidth="1.8" />
          <path
            d="M14 17.5L11 20L14 22.5M22 17.5L25 20L22 22.5M19 16.5L17 23.5"
            stroke="#F97316"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 36 36" fill="none" className="w-8 h-8" aria-hidden="true">
          <rect
            x="10"
            y="4.5"
            width="16"
            height="27"
            rx="3.5"
            stroke="#38BDF8"
            strokeWidth="2"
          />
          <path d="M15.5 8H20.5" stroke="#D4AF37" strokeWidth="1.8" strokeLinecap="round" />
          <path
            d="M15 18.5L17.2 20.8L21.5 16"
            stroke="#F97316"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="27.5" r="1.3" fill="#D4AF37" />
        </svg>
      );
  }
}

export const ServiceCard3D: React.FC<ServiceCard3DProps> = ({
  service,
  onSelectService,
}) => {
  const [tilt, setTilt] = useState<TiltTransform>({
    rotateX: 0,
    rotateY: 0,
    glareX: 50,
    glareY: 50,
  });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;
    setTilt(calculateCardTilt(relX, relY, 8));
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });
  };

  const accentBorderClass =
    service.accentTone === 'blue'
      ? 'hover:border-sky-400/50'
      : service.accentTone === 'orange'
        ? 'hover:border-orange-400/50'
        : service.accentTone === 'gold'
          ? 'hover:border-[#D4AF37]/60'
          : 'hover:border-sky-400/60';

  return (
    <article
      onMouseEnter={() => setIsHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: isHovered
          ? `perspective(1100px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) translateY(-4px)`
          : 'perspective(1100px) rotateX(0deg) rotateY(0deg) translateY(0px)',
        transition: isHovered
          ? 'transform 120ms cubic-bezier(0.16, 1, 0.3, 1)'
          : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className={`group relative flex flex-col justify-between rounded-2xl bg-[#0B1224]/95 border border-slate-800/90 ${accentBorderClass} p-7 transition-colors`}
    >
      {/* Subtle radial hover spotlight */}
      <div
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-200"
        style={{
          background: `radial-gradient(380px circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(56, 189, 248, 0.09), rgba(249, 115, 22, 0.04) 45%, transparent 80%)`,
        }}
        aria-hidden="true"
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between gap-4 pb-5 mb-5 border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#050914] border border-slate-800 flex items-center justify-center shrink-0">
              {renderCustomServiceIcon(service.id)}
            </div>
            <div>
              <div className="text-xs font-mono-tabular text-[#D4AF37] font-semibold">
                {service.number}.
              </div>
              <h3 className="text-xl font-bold text-white mt-0.5 font-display">
                {service.title}
              </h3>
            </div>
          </div>
        </div>

        <p className="text-sm font-semibold text-sky-300 mb-2.5">
          {service.shortSubtitle}
        </p>

        <p className="text-sm text-slate-300 leading-relaxed mb-6">
          {service.description}
        </p>

        <ul className="space-y-2.5 mb-6">
          {service.highlights.map((item) => (
            <li key={item} className="flex items-center gap-2.5 text-sm text-slate-200">
              <Check className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative z-10 pt-5 border-t border-slate-800/80">
        <button
          type="button"
          onClick={() => onSelectService(service)}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-l from-sky-500 to-orange-500 text-white text-sm font-bold hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>اطلب الخدمة الآن</span>
          <ArrowUpLeft className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
};
