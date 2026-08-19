'use client';
import { motion } from 'framer-motion';
import { useI18n } from '@/lib/i18n';
import Reveal from './ui/Reveal';

export default function HowItWorks() {
  const { t } = useI18n();

  return (
    <section id="como-funciona" className="noise section relative overflow-hidden bg-navy-950">
      <div className="absolute inset-0 bg-mesh-navy opacity-80" />
      <div className="absolute inset-0 grid-lines opacity-50" />
      <div
        className="absolute inset-y-0 right-0 w-1/2 bg-cover bg-center opacity-[0.10] duotone mask-fade-r"
        style={{ backgroundImage: 'url(/images/install-crew.jpg)', transform: 'scaleX(-1)' }}
      />

      <div className="container-x relative">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <Reveal>
              <span className="eyebrow rounded-full border border-white/15 bg-white/5 px-4 py-2 text-solar-400">
                <span className="h-1.5 w-1.5 rounded-full bg-solar-500" />
                {t.how.eyebrow}
              </span>
            </Reveal>
            <Reveal delay={0.08}>
              <h2 className="mt-6 font-display text-[clamp(2rem,4.6vw,3.4rem)] font-extrabold leading-[1.04] text-cream">
                {t.how.title}
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.16}>
            <p className="max-w-md text-[16px] leading-relaxed text-navy-100/65">{t.how.sub}</p>
          </Reveal>
        </div>

        <div className="relative mt-16">
          {/* línea de progreso */}
          <motion.div
            className="absolute left-6 top-0 hidden h-full w-px origin-top bg-gradient-to-b from-solar-500 via-ember-500 to-transparent lg:left-0 lg:top-[46px] lg:h-px lg:w-full lg:origin-left lg:bg-gradient-to-r"
            initial={{ scaleY: 0, scaleX: 0 }}
            animate={{ scaleY: 1, scaleX: 1 }}
            transition={{ duration: 1.4, delay: 0.2, ease: 'easeOut' }}
          />

          <ol className="grid gap-10 lg:grid-cols-4 lg:gap-6">
            {t.how.steps.map((step, i) => (
              <Reveal key={step.n} delay={0.12 * i}>
                <li className="group relative pl-20 lg:pl-0">
                  <div className="absolute left-0 top-0 lg:relative">
                    <motion.span
                      whileHover={{ scale: 1.08, rotate: -4 }}
                      className="flex h-12 w-12 items-center justify-center rounded-2xl border border-solar-500/40 bg-navy-950 font-display text-[15px] font-extrabold text-solar-400 shadow-[0_0_0_6px_rgba(6,23,38,1)] transition-colors duration-300 group-hover:bg-solar-500 group-hover:text-navy-950"
                    >
                      {step.n}
                    </motion.span>
                  </div>
                  <h3 className="mt-0 font-display text-xl font-bold text-cream lg:mt-8">{step.t}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-navy-100/60">{step.d}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
