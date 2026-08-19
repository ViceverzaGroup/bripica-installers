'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { SITE } from '@/lib/site';
import Reveal from './ui/Reveal';

export default function FAQ() {
  const { t } = useI18n();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="preguntas" className="noise section relative overflow-hidden bg-navy-950">
      <div className="absolute inset-0 bg-mesh-navy opacity-70" />
      <div className="container-x relative grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Reveal>
            <span className="eyebrow rounded-full border border-white/15 bg-white/5 px-4 py-2 text-solar-400">
              <span className="h-1.5 w-1.5 rounded-full bg-solar-500" />
              {t.faq.eyebrow}
            </span>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="mt-6 font-display text-[clamp(2rem,4.2vw,3rem)] font-extrabold leading-[1.05] text-cream">
              {t.faq.title}
            </h2>
          </Reveal>
          <Reveal delay={0.16}>
            <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur">
              <p className="text-[15px] leading-relaxed text-navy-100/70">{t.chat.greeting.split('.')[0]}.</p>
              <a href={SITE.phoneHref} className="btn-solar mt-5 w-full !py-3 !text-sm">
                {SITE.phone}
              </a>
            </div>
          </Reveal>
        </div>

        <div className="divide-y divide-white/10 border-y border-white/10">
          {t.faq.items.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={item.q}>
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="group flex w-full items-start justify-between gap-6 py-6 text-left"
                  aria-expanded={isOpen}
                >
                  <span
                    className={`font-display text-[17px] font-bold leading-snug transition-colors sm:text-lg ${
                      isOpen ? 'text-solar-400' : 'text-cream group-hover:text-solar-400'
                    }`}
                  >
                    {item.q}
                  </span>
                  <span
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                      isOpen ? 'border-solar-500 bg-solar-500 text-navy-950' : 'border-white/20 text-navy-100/70 group-hover:border-solar-500/60'
                    }`}
                  >
                    {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4, ease: [0.21, 0.65, 0.32, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-2xl pb-7 pr-12 text-[15px] leading-relaxed text-navy-100/65">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
