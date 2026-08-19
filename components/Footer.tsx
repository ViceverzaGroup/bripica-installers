'use client';
import { Instagram, MapPin, Phone } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { SITE } from '@/lib/site';
import Logo from './ui/Logo';

export default function Footer() {
  const { t, lang } = useI18n();
  const year = new Date().getFullYear();

  return (
    <footer className="noise relative overflow-hidden bg-navy-950 pt-16">
      <div className="absolute inset-0 grid-lines opacity-40" />
      <div className="container-x relative">
        <div className="grid gap-10 pb-14 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="rounded-2xl bg-white p-1.5">
                <Logo className="h-9 w-9" />
              </span>
              <span>
                <span className="block font-display text-[16px] font-bold text-cream">Bripica</span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-solar-500">Installers</span>
              </span>
            </div>
            <p className="mt-5 max-w-xs text-[14px] leading-relaxed text-navy-100/55">{t.footer.blurb}</p>
          </div>

          <nav>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-solar-500">{t.footer.nav}</h3>
            <ul className="mt-4 space-y-2.5">
              {[
                ['#ventajas', t.nav.benefits],
                ['#como-funciona', t.nav.how],
                ['#calculadora', t.nav.calculator],
                ['#preguntas', t.nav.faq],
                ['#contacto', t.nav.contact],
              ].map(([href, label]) => (
                <li key={href}>
                  <a href={href} className="text-[14px] text-navy-100/60 transition hover:text-solar-400">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-solar-500">{t.footer.services}</h3>
            <ul className="mt-4 space-y-2.5">
              {t.services.items.map((s) => (
                <li key={s.t}>
                  <a href="#servicios" className="text-[14px] text-navy-100/60 transition hover:text-solar-400">
                    {s.t}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-solar-500">{t.footer.contact}</h3>
            <ul className="mt-4 space-y-3.5">
              <li>
                <a href={SITE.phoneHref} className="flex items-start gap-2.5 text-[14px] text-navy-100/60 transition hover:text-solar-400">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-solar-500" />
                  {SITE.phone}
                </a>
              </li>
              <li>
                <a href={SITE.mapsQuery} target="_blank" rel="noopener" className="flex items-start gap-2.5 text-[14px] text-navy-100/60 transition hover:text-solar-400">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-solar-500" />
                  {SITE.address}
                </a>
              </li>
              <li>
                <a href={SITE.instagram} target="_blank" rel="noopener" className="flex items-start gap-2.5 text-[14px] text-navy-100/60 transition hover:text-solar-400">
                  <Instagram className="mt-0.5 h-4 w-4 shrink-0 text-solar-500" />
                  {SITE.instagramHandle}
                </a>
              </li>
            </ul>
            <p className="mt-5 text-[13px] leading-relaxed text-navy-100/45">{SITE.serviceArea[lang]}</p>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/10 py-7 text-[12px] text-navy-100/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {SITE.name}. {t.footer.rights}</p>
          <p className="max-w-md sm:text-right">
            {t.footer.disclaimer}{' '}
            <a href="/creditos" className="underline underline-offset-2 transition hover:text-solar-400">
              {lang === 'es' ? 'Créditos de imágenes' : 'Image credits'}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
