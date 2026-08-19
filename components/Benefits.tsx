'use client';
import { motion } from 'framer-motion';
import { Banknote, Coins, Landmark, PlugZap, ShieldHalf, TrendingUp } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import Reveal from './ui/Reveal';

const icons = [Banknote, Landmark, Coins, PlugZap, TrendingUp, ShieldHalf];

export default function Benefits() {
  const { t } = useI18n();

  return (
    <section id="ventajas" className="section relative overflow-hidden bg-cream">
      <div className="absolute inset-0 grid-lines-light opacity-60" />
      <div className="absolute -left-40 top-20 h-[420px] w-[420px] rounded-full bg-solar-400/15 blur-[110px]" />
      <div className="absolute -right-32 bottom-0 h-[380px] w-[380px] rounded-full bg-navy-400/10 blur-[110px]" />

      <div className="container-x relative">
        <div className="max-w-3xl">
          <Reveal>
            <span className="eyebrow rounded-full border border-navy-200 bg-white px-4 py-2 text-navy-600">
              <span className="h-1.5 w-1.5 rounded-full bg-ember-500" />
              {t.benefits.eyebrow}
            </span>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="mt-6 font-display text-[clamp(2rem,4.6vw,3.4rem)] font-extrabold leading-[1.04] text-navy-900">
              {t.benefits.title}
            </h2>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-navy-600">{t.benefits.sub}</p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {t.benefits.items.map((item, i) => {
            const Icon = icons[i] ?? Banknote;
            const featured = i === 1;
            return (
              <Reveal key={item.t} delay={0.06 * i} className={featured ? 'sm:col-span-2 lg:col-span-1 lg:row-span-2' : ''}>
                <motion.article
                  whileHover={{ y: -6 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                  className={`group h-full ${
                    featured
                      ? 'card-dark flex flex-col justify-between !bg-navy-900 !p-8 shadow-lift noise overflow-hidden'
                      : 'card hover:border-solar-500/60 hover:shadow-lift'
                  }`}
                >
                  {featured && <div className="absolute inset-0 bg-mesh-navy opacity-90" />}
                  <div className="relative">
                    <span
                      className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-500 group-hover:scale-110 ${
                        featured ? 'bg-solar-500 text-navy-950' : 'bg-navy-50 text-navy-600 group-hover:bg-solar-500 group-hover:text-navy-950'
                      }`}
                    >
                      <Icon className="h-5.5 w-5.5" strokeWidth={1.8} />
                    </span>
                    <h3 className={`mt-6 font-display text-xl font-bold leading-snug ${featured ? 'text-cream' : 'text-navy-900'}`}>
                      {item.t}
                    </h3>
                    <p className={`mt-3 text-[15px] leading-relaxed ${featured ? 'text-navy-100/70' : 'text-navy-500'}`}>{item.d}</p>
                  </div>
                  {featured && (
                    <div className="relative mt-8 flex items-end gap-4 border-t border-white/10 pt-6">
                      <span className="font-display text-6xl font-extrabold leading-none text-gradient-solar">30%</span>
                      <span className="pb-2 text-[13px] font-semibold uppercase tracking-[0.14em] text-navy-100/50">
                        Federal
                        <br />
                        Tax Credit
                      </span>
                    </div>
                  )}
                </motion.article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
