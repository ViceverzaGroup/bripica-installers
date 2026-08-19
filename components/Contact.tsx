'use client';
import { motion } from 'framer-motion';
import { Check, Clock, Instagram, MapPin, Phone, Send, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { SITE } from '@/lib/site';
import Reveal from './ui/Reveal';

type Status = 'idle' | 'sending' | 'done' | 'error';

export default function Contact() {
  const { t, lang } = useI18n();
  const [status, setStatus] = useState<Status>('idle');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setStatus('sending');
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'contact',
          lang,
          name: data.get('name'),
          email: data.get('email'),
          phone: data.get('phone'),
          service: data.get('service'),
          message: data.get('message'),
        }),
      });
      setStatus(res.ok ? 'done' : 'error');
      if (res.ok) e.currentTarget.reset();
    } catch {
      setStatus('error');
    }
  }

  const info = [
    { icon: Phone, title: t.contact.callTitle, value: SITE.phone, href: SITE.phoneHref },
    { icon: MapPin, title: t.contact.addressTitle, value: SITE.address, href: SITE.mapsQuery },
    { icon: Sparkles, title: t.contact.areaTitle, value: SITE.serviceArea[lang], href: undefined },
    { icon: Clock, title: t.contact.hoursTitle, value: t.contact.hours, href: undefined },
  ];

  return (
    <section id="contacto" className="section relative overflow-hidden bg-cream-100">
      <div className="absolute inset-0 grid-lines-light opacity-50" />
      <div className="absolute -right-40 top-10 h-[420px] w-[420px] rounded-full bg-ember-500/12 blur-[120px]" />

      <div className="container-x relative grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
        <div>
          <Reveal>
            <span className="eyebrow rounded-full border border-navy-200 bg-white px-4 py-2 text-navy-600">
              <span className="h-1.5 w-1.5 rounded-full bg-ember-500" />
              {t.contact.eyebrow}
            </span>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="mt-6 font-display text-[clamp(2rem,4.4vw,3.2rem)] font-extrabold leading-[1.04] text-navy-900">
              {t.contact.title}
            </h2>
          </Reveal>
          <Reveal delay={0.14}>
            <p className="mt-5 text-[17px] leading-relaxed text-navy-600">{t.contact.sub}</p>
          </Reveal>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {info.map(({ icon: Icon, title, value, href }, i) => {
              const Wrapper = href ? 'a' : 'div';
              return (
                <Reveal key={title} delay={0.06 * i}>
                  <Wrapper
                    {...(href ? { href, target: href.startsWith('http') ? '_blank' : undefined, rel: 'noopener' } : {})}
                    className="group flex h-full items-start gap-3.5 rounded-2xl border border-navy-100 bg-white p-5 transition hover:border-solar-500/60 hover:shadow-card"
                  >
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-600 transition group-hover:bg-solar-500 group-hover:text-navy-950">
                      <Icon className="h-4 w-4" strokeWidth={1.9} />
                    </span>
                    <span>
                      <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-navy-400">{title}</span>
                      <span className="mt-1 block text-[14px] font-semibold leading-snug text-navy-900">{value}</span>
                    </span>
                  </Wrapper>
                </Reveal>
              );
            })}
          </div>

          <Reveal delay={0.3}>
            <a
              href={SITE.instagram}
              target="_blank"
              rel="noopener"
              className="mt-4 inline-flex items-center gap-2.5 rounded-2xl border border-navy-100 bg-white px-5 py-3.5 text-[14px] font-semibold text-navy-800 transition hover:border-ember-500/60 hover:shadow-card"
            >
              <Instagram className="h-4 w-4 text-ember-500" />
              {SITE.instagramHandle}
            </a>
          </Reveal>
        </div>

        <Reveal delay={0.12}>
          <div className="noise relative overflow-hidden rounded-[28px] bg-navy-950 p-7 shadow-lift sm:p-9">
            <div className="absolute inset-0 bg-mesh-navy opacity-90" />
            {status === 'done' ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative flex min-h-[420px] flex-col items-center justify-center text-center"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-solar-500 text-navy-950">
                  <Check className="h-8 w-8" strokeWidth={2.6} />
                </span>
                <p className="mt-6 max-w-sm font-display text-xl font-bold text-cream">{t.contact.success}</p>
                <a href={SITE.phoneHref} className="btn-ghost-dark mt-7">
                  <Phone className="h-4 w-4 text-solar-500" /> {SITE.phone}
                </a>
              </motion.div>
            ) : (
              <form onSubmit={onSubmit} className="relative space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label-dark" htmlFor="c-name">{t.contact.name}</label>
                    <input id="c-name" name="name" required className="field-dark" autoComplete="name" />
                  </div>
                  <div>
                    <label className="label-dark" htmlFor="c-phone">{t.contact.phone}</label>
                    <input id="c-phone" name="phone" type="tel" className="field-dark" autoComplete="tel" />
                  </div>
                </div>
                <div>
                  <label className="label-dark" htmlFor="c-email">{t.contact.email}</label>
                  <input id="c-email" name="email" type="email" required className="field-dark" autoComplete="email" />
                </div>
                <div>
                  <label className="label-dark" htmlFor="c-service">{t.contact.service}</label>
                  <select id="c-service" name="service" className="field-dark">
                    {t.contact.services.map((s) => (
                      <option key={s} value={s} className="bg-navy-900">
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label-dark" htmlFor="c-message">{t.contact.message}</label>
                  <textarea id="c-message" name="message" rows={4} className="field-dark resize-none" />
                </div>

                {status === 'error' && <p className="text-[13px] font-semibold text-ember-400">{t.contact.error}</p>}

                <button type="submit" disabled={status === 'sending'} className="btn-solar w-full">
                  {status === 'sending' ? (
                    t.contact.sending
                  ) : (
                    <>
                      <Send className="h-4 w-4" /> {t.contact.submit}
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
