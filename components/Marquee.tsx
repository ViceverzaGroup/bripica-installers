'use client';
import { useI18n } from '@/lib/i18n';

export default function Marquee() {
  const { t } = useI18n();
  const items = [...t.marquee, ...t.marquee];

  return (
    <div className="relative overflow-hidden border-y border-navy-800/40 bg-navy-900 py-4">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-navy-900 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-navy-900 to-transparent" />
      <div className="flex w-max animate-marquee items-center gap-10">
        {items.map((item, i) => (
          <span key={i} className="flex items-center gap-10 whitespace-nowrap text-[13px] font-semibold uppercase tracking-[0.2em] text-navy-100/45">
            {item}
            <span className="h-1.5 w-1.5 rounded-full bg-solar-500" />
          </span>
        ))}
      </div>
    </div>
  );
}
