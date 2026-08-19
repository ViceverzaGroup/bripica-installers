'use client';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, BadgeCheck, MousePointerClick, Phone, ShieldCheck, Sparkles, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { SITE } from '@/lib/site';
import Counter from './ui/Counter';
import HeroArt from './HeroArt';

export default function Hero() {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  // El titular es lo mas importante de la pagina: si por lo que sea la animacion de
  // entrada no llega a ejecutarse, este temporizador lo muestra igualmente.
  const [entranceDone, setEntranceDone] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setEntranceDone(true), 2200);
    return () => window.clearTimeout(timer);
  }, []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const artY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 110]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 58]);
  const fade = useTransform(scrollYProgress, [0, 0.85], [1, 0]);

  const badges = [
    { icon: BadgeCheck, label: t.hero.badge1 },
    { icon: ShieldCheck, label: t.hero.badge2 },
    { icon: Sun, label: t.hero.badge3 },
  ];

  return (
    <section ref={ref} id="top" className={`noise relative isolate min-h-[100svh] overflow-hidden bg-navy-950 pt-[var(--nav-h)] ${entranceDone ? 'entrance-done' : ''}`}>
      {/* capas de fondo */}
      <div className="absolute inset-0 bg-mesh-navy" />
      <div className="absolute inset-0 grid-lines opacity-70" />
      <div
        className="absolute inset-0 bg-cover bg-center opacity-[0.13] duotone mask-fade-b"
        style={{ backgroundImage: 'url(/images/roof-aerial.jpg)' }}
      />
      <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-navy-950 to-transparent" />

      <div className="container-x relative grid min-h-[calc(100svh-var(--nav-h))] items-center gap-10 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6 lg:py-0">
        {/* Columna de texto */}
        <motion.div style={{ y: copyY, opacity: fade }} className="relative z-10 max-w-2xl">
          <div className="eyebrow rise rounded-full border border-solar-500/30 bg-solar-500/10 px-4 py-2 text-solar-400">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-solar-400 animate-pulseRing" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-solar-400" />
            </span>
            {t.hero.eyebrow}
          </div>

          <h1 className="mt-6 font-display text-[clamp(2.6rem,6.4vw,4.6rem)] font-extrabold leading-[0.98] text-cream">
            {[t.hero.title1, t.hero.titleAccent, t.hero.title2].map((line, i) => (
              <span
                key={i}
                className="block rise overflow-hidden"
                style={{ animationDelay: `${0.12 + i * 0.13}s` }}
              >
                {i === 1 ? <span className="text-gradient-solar">{line}</span> : line}
              </span>
            ))}
          </h1>

          <p
            className="mt-7 max-w-xl rise text-[17px] leading-relaxed text-navy-100/75"
            style={{ animationDelay: '0.5s' }}
          >
            {t.hero.sub}
          </p>

          <div className="mt-9 flex rise flex-wrap items-center gap-3" style={{ animationDelay: '0.62s' }}>
            <a href="#calculadora" className="btn-solar group">
              <Sparkles className="h-4 w-4" />
              {t.hero.ctaPrimary}
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </a>
            <a href={SITE.phoneHref} className="btn-ghost-dark">
              <Phone className="h-4 w-4 text-solar-500" />
              {t.hero.ctaSecondary}
            </a>
          </div>

          <ul className="mt-10 flex rise flex-wrap gap-x-6 gap-y-3" style={{ animationDelay: '0.85s' }}>
            {badges.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2 text-[13px] font-medium text-navy-100/65">
                <Icon className="h-4 w-4 shrink-0 text-solar-500" />
                {label}
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Columna gráfica */}
        <motion.div style={{ y: artY, opacity: fade }} className="relative mx-auto w-full max-w-[560px] lg:max-w-none">
          <div className="relative aspect-square">
            <HeroArt />

            {/* tarjeta flotante: ahorro */}
            <div
              style={{ animationDelay: '1.05s' }}
              className="rise absolute left-0 top-[14%] w-[196px] rounded-2xl border border-white/12 bg-navy-900/70 p-4 backdrop-blur-xl shadow-lift sm:left-[-4%]"
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-navy-100/55">{t.hero.liveLabel}</p>
              <p className="mt-1.5 font-display text-3xl font-extrabold text-solar-400">
                $<Counter to={2140} format={(n) => Math.round(n).toLocaleString('en-US')} />
              </p>
              <p className="text-[11px] font-medium text-navy-100/50">{t.hero.liveUnit}</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-solar-500 to-ember-500"
                  initial={{ width: 0 }}
                  animate={{ width: '82%' }}
                  transition={{ duration: 1.5, delay: 1.3 }}
                />
              </div>
            </div>

            {/* tarjeta flotante: produccion */}
            <div
              style={{ animationDelay: '1.25s' }}
              className="rise absolute bottom-[8%] right-0 w-[188px] rounded-2xl border border-white/12 bg-navy-900/70 p-4 backdrop-blur-xl shadow-lift sm:right-[-2%]"
            >
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 animate-pulseRing" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-navy-100/55">{t.hero.panelLabel}</p>
              </div>
              <p className="mt-1.5 font-display text-3xl font-extrabold text-cream">
                <Counter to={7.4} decimals={1} format={(n) => n.toFixed(1)} />
                <span className="ml-1 text-base font-bold text-navy-100/50">kW</span>
              </p>
              <div className="mt-3 flex items-end gap-1">
                {[38, 62, 84, 96, 78, 54, 42].map((h, i) => (
                  <span
                    key={i}
                    className="flex-1 rise rounded-sm bg-gradient-to-t from-solar-600/40 to-solar-400"
                    style={{ height: `${h * 0.32}px`, animationDelay: `${1.5 + i * 0.06}s` }}
                  />
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* indicador de scroll */}
      <motion.div
        style={{ opacity: fade }}
        className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 lg:flex"
      >
        <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-navy-100/40">{t.hero.scroll}</span>
        <motion.span
          animate={reduce ? {} : { y: [0, 7, 0] }}
          transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
          className="text-solar-500"
        >
          <MousePointerClick className="h-4 w-4" />
        </motion.span>
      </motion.div>
    </section>
  );
}
