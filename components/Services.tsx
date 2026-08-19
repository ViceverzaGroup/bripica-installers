'use client';
import { motion } from 'framer-motion';
import { ArrowUpRight, Hammer, PlugZap, SunMedium, Wrench } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import Reveal from './ui/Reveal';

const icons = [SunMedium, Wrench, PlugZap, Hammer];
const images = ['/images/panels-detail.jpg', '/images/install-crew.jpg', '/images/roof-aerial.jpg', '/images/interior.jpg'];

export default function Services() {
  const { t } = useI18n();

  return (
    <section id="servicios" className="section relative overflow-hidden bg-cream-100">
      <div className="container-x relative">
        <div className="max-w-3xl">
          <Reveal>
            <span className="eyebrow rounded-full border border-navy-200 bg-white px-4 py-2 text-navy-600">
              <span className="h-1.5 w-1.5 rounded-full bg-ember-500" />
              {t.services.eyebrow}
            </span>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="mt-6 font-display text-[clamp(2rem,4.6vw,3.4rem)] font-extrabold leading-[1.04] text-navy-900">
              {t.services.title}
            </h2>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-navy-600">{t.services.sub}</p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-2">
          {t.services.items.map((item, i) => {
            const Icon = icons[i] ?? SunMedium;
            return (
              <Reveal key={item.t} delay={0.07 * i}>
                <motion.article
                  whileHover={{ y: -5 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                  className="group relative h-full overflow-hidden rounded-3xl border border-navy-100 bg-navy-950 shadow-card"
                >
                  <div
                    className="absolute inset-0 bg-cover bg-center opacity-25 duotone transition-all duration-700 group-hover:scale-105 group-hover:opacity-40"
                    style={{ backgroundImage: `url(${images[i]})` }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/85 to-navy-950/40" />
                  <div className="relative flex h-full flex-col p-8">
                    <div className="flex items-start justify-between gap-4">
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-solar-400 backdrop-blur transition-all duration-500 group-hover:bg-solar-500 group-hover:text-navy-950">
                        <Icon className="h-5 w-5" strokeWidth={1.8} />
                      </span>
                      {item.tag && (
                        <span className="rounded-full border border-solar-500/40 bg-solar-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-solar-400">
                          {item.tag}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-16 font-display text-2xl font-bold text-cream">{item.t}</h3>
                    <p className="mt-3 max-w-md text-[15px] leading-relaxed text-navy-100/65">{item.d}</p>
                    <a
                      href="#contacto"
                      className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-semibold text-solar-400 transition-colors hover:text-solar-300"
                    >
                      {t.nav.contact}
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </div>
                </motion.article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
