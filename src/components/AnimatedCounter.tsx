import React, { useEffect, useRef, useState } from 'react';

interface AnimatedCounterProps {
  target: number;
  prefix?: string;
  suffix?: string;
  label: string;
  sublabel: string;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  target,
  prefix = '',
  suffix = '',
  label,
  sublabel,
}) => {
  const [count, setCount] = useState<number>(target);
  const hasAnimatedRef = useRef(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimatedRef.current) {
            hasAnimatedRef.current = true;
            const duration = 900;
            const startTime = performance.now();
            const startVal = Math.max(1, Math.floor(target * 0.25));

            const step = (now: number) => {
              const progress = Math.min(1, (now - startTime) / duration);
              const eased = 1 - Math.pow(1 - progress, 3);
              setCount(Math.round(startVal + (target - startVal) * eased));
              if (progress < 1) {
                requestAnimationFrame(step);
              } else {
                setCount(target);
              }
            };
            requestAnimationFrame(step);
          }
        });
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return (
    <div
      ref={containerRef}
      className="p-6 rounded-2xl bg-[#0B1224]/90 border border-slate-800/90 flex flex-col justify-between"
    >
      <div className="text-3xl md:text-4xl font-extrabold text-white font-mono-tabular tracking-tight">
        <span className="text-[#D4AF37]">{prefix}</span>
        <span>{count.toLocaleString('en-US')}</span>
        <span className="text-sky-400">{suffix}</span>
      </div>
      <div className="mt-3">
        <div className="text-sm font-bold text-slate-100 font-display">{label}</div>
        <div className="text-xs text-slate-400 mt-0.5">{sublabel}</div>
      </div>
    </div>
  );
};
