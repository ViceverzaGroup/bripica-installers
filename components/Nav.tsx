'use client';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Phone, X } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { SITE } from '@/lib/site';
import Logo from './ui/Logo';

const links = [
  { id: 'ventajas', key: 'benefits' },
  { id: 'como-funciona', key: 'how' },
  { id: 'calculadora', key: 'calculator' },
  { id: 'servicios', key: 'services' },
  { id: 'preguntas', key: 'faq' },
] as const;

export default function Nav() {
  const { t, lang, setLang } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled ? 'border-b border-white/10 bg-navy-950/85 backdrop-blur-xl' : 'bg-transparent'
        }`}
        style={{ height: 'var(--nav-h)' }}
      >
        <nav className="container-x flex h-full items-center justify-between gap-4">
          <a href="#top" className="group flex items-center gap-3" aria-label={SITE.name}>
            <span className="rounded-2xl bg-white p-1.5 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.5)] transition-transform duration-500 group-hover:rotate-[-6deg]">
              <Logo className="h-8 w-8" />
            </span>
            <span className="hidden leading-none sm:block">
              <span className="block font-display text-[15px] font-bold leading-tight tracking-tight text-cream">Bripica</span>
              <span className="mt-0.5 block text-[9.5px] font-semibold uppercase tracking-[0.22em] text-solar-500">Installers</span>
            </span>
          </a>

          <div className="hidden items-center gap-1 lg:flex">
            {links.map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                className="relative rounded-full px-4 py-2 text-[14px] font-medium text-navy-100/85 transition hover:text-cream"
              >
                <span className="relative z-10">{t.nav[l.key]}</span>
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden items-center rounded-full border border-white/15 p-0.5 text-[12px] font-bold sm:flex">
              {(['es', 'en'] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`rounded-full px-2.5 py-1 uppercase transition ${
                    lang === l ? 'bg-solar-500 text-navy-950' : 'text-navy-100/70 hover:text-cream'
                  }`}
                  aria-pressed={lang === l}
                >
                  {l}
                </button>
              ))}
            </div>

            <a href={SITE.phoneHref} className="hidden items-center gap-2 text-[14px] font-semibold text-cream md:flex">
              <Phone className="h-4 w-4 text-solar-500" />
              {SITE.phone}
            </a>

            <a href="#calculadora" className="btn-solar hidden !px-5 !py-2.5 !text-[13px] sm:inline-flex">
              {t.nav.cta}
            </a>

            <button
              onClick={() => setOpen(true)}
              className="rounded-full border border-white/15 p-2.5 text-cream lg:hidden"
              aria-label="Menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[60] bg-navy-950 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="container-x flex h-[var(--nav-h)] items-center justify-between">
              <span className="rounded-2xl bg-white p-1.5">
                <Logo className="h-8 w-8" />
              </span>
              <button onClick={() => setOpen(false)} className="rounded-full border border-white/15 p-2.5 text-cream" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="container-x flex flex-col gap-1 pt-6">
              {links.map((l, i) => (
                <motion.a
                  key={l.id}
                  href={`#${l.id}`}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + i * 0.06 }}
                  className="border-b border-white/10 py-5 font-display text-3xl font-bold tracking-tight text-cream"
                >
                  {t.nav[l.key]}
                </motion.a>
              ))}
              <div className="mt-8 flex items-center gap-3">
                {(['es', 'en'] as const).map((l) => (
                  <button
                    key={l}
                    onClick={() => setLang(l)}
                    className={`rounded-full border px-5 py-2.5 text-sm font-bold uppercase transition ${
                      lang === l ? 'border-solar-500 bg-solar-500 text-navy-950' : 'border-white/20 text-navy-100'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
              <a href="#calculadora" onClick={() => setOpen(false)} className="btn-solar mt-6 w-full">
                {t.nav.cta}
              </a>
              <a href={SITE.phoneHref} className="btn-ghost-dark mt-3 w-full">
                <Phone className="h-4 w-4" /> {SITE.phone}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
