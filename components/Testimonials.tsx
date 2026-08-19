'use client';
import { motion } from 'framer-motion';
import { Quote, Star } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import Reveal from './ui/Reveal';

export default function Testimonials() {
  const { t } = useI18n();

  return (
    <section className="section relative overflow-hidden bg-cream">
      <div className="absolute inset-0 grid-lines-light opacity-50" />
      <div className="absolute left-1/2 top-0 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-solar-400/12 blur-[120px]" />

      <div className="container-x relative">
        <div className="mx-auto max-w-3xl text-center">
          <Reveal>
            <span className="eyebrow rounded-full border border-navy-200 bg-white px-4 py-2 text-navy-600">
              <span className="h-1.5 w-1.5 rounded-full bg-ember-500" />
              {t.testimonials.eyebrow}
            </span>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="mt-6 font-display text-[clamp(2rem,4.4vw,3.2rem)] font-extrabold leading-[1.05] text-navy-900">
              {t.testimonials.title}
            </h2>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-5 lg:grid-cols-3">
          {t.testimonials.items.map((item, i) => (
            <Reveal key={item.n} delay={0.08 * i}>
              <motion.figure
                whileHover={{ y: -6 }}
                transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                className="card flex h-full flex-col hover:border-solar-500/60 hover:shadow-lift"
              >
                <div className="flex items-center justify-between">
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, s) => (
                      <Star key={s} className="h-4 w-4 fill-solar-500 text-solar-500" />
                    ))}
                  </div>
                  <span className="rounded-full border border-navy-200 bg-cream-100 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-navy-400">
                    {t.testimonials.sampleBadge}
                  </span>
                </div>

                <Quote className="mt-6 h-8 w-8 text-solar-500/35" strokeWidth={1.5} />
                <blockquote className="mt-3 flex-1 text-[16px] leading-relaxed text-navy-700">{item.q}</blockquote>

                <figcaption className="mt-7 flex items-center gap-3 border-t border-navy-100 pt-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-navy-800 font-display text-sm font-bold text-solar-400">
                    {item.n.slice(0, 1)}
                  </span>
                  <span>
                    <span className="block text-[14px] font-bold text-navy-900">{item.n}</span>
                    <span className="block text-[12px] text-navy-400">
                      {item.c} · {item.s}
                    </span>
                  </span>
                </figcaption>
              </motion.figure>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.24}>
          <p className="mt-8 text-center text-[12px] italic text-navy-400">{t.testimonials.note}</p>
        </Reveal>
      </div>
    </section>
  );
}
