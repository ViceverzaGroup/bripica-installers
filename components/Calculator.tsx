'use client';
import { AnimatePresence, motion } from 'framer-motion';
import dynamic from 'next/dynamic';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle, ArrowLeft, ArrowRight, Check, FileText, Gauge, Info, Leaf, Loader2,
  MapPin, Pencil, PiggyBank, RotateCcw, Search, Sparkles, Sun, Undo2, Upload, Zap,
} from 'lucide-react';
import { useFormat, useI18n } from '@/lib/i18n';
import { SOLAR, calculateSolar, polygonAreaM2, type SolarResult } from '@/lib/solar';
import Counter from './ui/Counter';
import Reveal from './ui/Reveal';
import type { LatLng } from './calculator/RoofMap';

const RoofMap = dynamic(() => import('./calculator/RoofMap'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-navy-900">
      <Loader2 className="h-6 w-6 animate-spin text-solar-500" />
    </div>
  ),
});

const ORLANDO: LatLng = { lat: 28.5384, lng: -81.3789 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

type Bill = { monthlyKwh: number | null; monthlyCost: number | null; utility: string | null; confidence: 'high' | 'medium' | 'low' | null };

export default function Calculator() {
  const { t, lang } = useI18n();
  const { money, num } = useFormat();

  const [step, setStep] = useState(0);
  const [bill, setBill] = useState<Bill>({ monthlyKwh: null, monthlyCost: null, utility: null, confidence: null });
  const [manual, setManual] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [address, setAddress] = useState<{ label: string; lat: number; lng: number } | null>(null);

  const [points, setPoints] = useState<LatLng[]>([]);
  const [useAverage, setUseAverage] = useState(false);

  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [emailError, setEmailError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<SolarResult | null>(null);

  const fileInput = useRef<HTMLInputElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  /** Consumo y coste normalizados: si solo tenemos uno de los dos, derivamos el otro. */
  const normalized = useMemo(() => {
    const kwh = bill.monthlyKwh ?? (bill.monthlyCost ? bill.monthlyCost / SOLAR.DEFAULT_RATE : 0);
    const cost = bill.monthlyCost ?? (bill.monthlyKwh ? bill.monthlyKwh * SOLAR.DEFAULT_RATE : 0);
    return { kwh: Math.round(kwh), cost: Math.round(cost) };
  }, [bill]);

  const roofArea = useMemo(() => (points.length >= 3 ? polygonAreaM2(points) : 0), [points]);

  const preview = useMemo(
    () => calculateSolar({ monthlyKwh: normalized.kwh, monthlyCost: normalized.cost, roofAreaM2: roofArea || undefined }),
    [normalized, roofArea],
  );

  const goTo = useCallback((next: number) => {
    setStep(next);
    // El scroll es puramente cosmetico: lo aislamos para que un fallo del navegador
    // (o del scroll suave) nunca deje al visitante atascado en un paso.
    window.requestAnimationFrame(() => {
      try {
        sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch {
        /* sin scroll, pero el asistente avanza igual */
      }
    });
  }, []);

  async function handleFile(file: File) {
    setUploadError(null);
    setUploading(true);
    try {
      const body = new FormData();
      body.append('file', file);
      const res = await fetch('/api/extract-bill', { method: 'POST', body });
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      setBill({
        monthlyKwh: data.monthlyKwh ?? null,
        monthlyCost: data.monthlyCost ?? null,
        utility: data.utility ?? null,
        confidence: data.confidence ?? 'low',
      });
      setManual(true);
    } catch {
      setUploadError(t.calc.s1.error);
      setManual(true);
    } finally {
      setUploading(false);
    }
  }

  async function searchAddress() {
    if (query.trim().length < 4) return;
    setSearching(true);
    setSearchError(false);
    try {
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (data.results?.length) {
        setAddress(data.results[0]);
        goTo(2);
      } else {
        setSearchError(true);
      }
    } catch {
      setSearchError(true);
    } finally {
      setSearching(false);
    }
  }

  async function submitLead() {
    if (!EMAIL_RE.test(email)) return setEmailError(true);
    setEmailError(false);
    setSaving(true);
    const local = calculateSolar({
      monthlyKwh: normalized.kwh,
      monthlyCost: normalized.cost,
      roofAreaM2: useAverage ? undefined : roofArea || undefined,
    });
    try {
      await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'calculator', lang, email, name, phone,
          address: address?.label,
          monthlyKwh: normalized.kwh,
          monthlyCost: normalized.cost,
          roofAreaM2: useAverage ? undefined : roofArea || undefined,
        }),
      });
    } catch {
      /* aunque falle el guardado, el usuario merece ver su estudio */
    }
    setResult(local);
    setSaving(false);
    goTo(4);
  }

  function reset() {
    setStep(0);
    setBill({ monthlyKwh: null, monthlyCost: null, utility: null, confidence: null });
    setManual(false);
    setPoints([]);
    setAddress(null);
    setQuery('');
    setUseAverage(false);
    setResult(null);
    setEmail('');
  }

  const canContinueBill = normalized.kwh > 0 || normalized.cost > 0;

  return (
    <section ref={sectionRef} id="calculadora" className="noise section relative overflow-hidden bg-navy-950">
      <div className="absolute inset-0 bg-mesh-navy opacity-90" />
      <div className="absolute inset-0 grid-lines opacity-40" />

      <div className="container-x relative">
        <div className="mx-auto max-w-3xl text-center">
          <Reveal>
            <span className="eyebrow rounded-full border border-solar-500/30 bg-solar-500/10 px-4 py-2 text-solar-400">
              <Sparkles className="h-3.5 w-3.5" />
              {t.calc.eyebrow}
            </span>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="mt-6 font-display text-[clamp(2rem,4.6vw,3.4rem)] font-extrabold leading-[1.04] text-cream">
              {t.calc.title}
            </h2>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-relaxed text-navy-100/65">{t.calc.sub}</p>
          </Reveal>
        </div>

        {/* Barra de pasos */}
        <Reveal delay={0.2}>
          <div className="mx-auto mt-12 flex max-w-3xl items-center gap-2 sm:gap-3">
            {t.calc.steps.map((label, i) => {
              const active = step === i || (step === 4 && i === 3);
              const done = step > i || step === 4;
              return (
                <div key={label} className="flex flex-1 items-center gap-2 sm:gap-3">
                  <div className="flex flex-1 flex-col gap-2">
                    <div className="h-1 overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-solar-500 to-ember-500"
                        initial={false}
                        animate={{ width: done ? '100%' : active ? '50%' : '0%' }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                    <span className={`hidden text-[11px] font-semibold uppercase tracking-[0.12em] sm:block ${active || done ? 'text-solar-400' : 'text-navy-100/35'}`}>
                      {label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </Reveal>

        {/* Tarjeta del asistente */}
        <Reveal delay={0.26}>
          <div className="mx-auto mt-8 max-w-4xl overflow-hidden rounded-[28px] border border-white/10 bg-navy-900/70 shadow-lift backdrop-blur-xl">
            <AnimatePresence initial={false}>
              {/* ---------- PASO 1: FACTURA ---------- */}
              {step === 0 && (
                <motion.div key="s1" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35 }} className="p-7 sm:p-10">
                  <h3 className="font-display text-2xl font-bold text-cream">{t.calc.s1.title}</h3>
                  <p className="mt-2 text-[15px] text-navy-100/60">{t.calc.s1.sub}</p>

                  {!manual && (
                    <div
                      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                      onDragLeave={() => setDragging(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragging(false);
                        const f = e.dataTransfer.files?.[0];
                        if (f) handleFile(f);
                      }}
                      onClick={() => !uploading && fileInput.current?.click()}
                      className={`mt-7 cursor-pointer rounded-3xl border-2 border-dashed p-10 text-center transition-all duration-300 ${
                        dragging ? 'border-solar-500 bg-solar-500/10' : 'border-white/15 bg-white/[0.03] hover:border-solar-500/50 hover:bg-white/[0.05]'
                      }`}
                    >
                      <input
                        ref={fileInput}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,application/pdf"
                        className="hidden"
                        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
                      />
                      {uploading ? (
                        <div className="flex flex-col items-center">
                          <div className="relative flex h-16 w-16 items-center justify-center">
                            <span className="absolute inset-0 rounded-full border-2 border-solar-500/30" />
                            <motion.span className="absolute inset-0 rounded-full border-2 border-transparent border-t-solar-500" animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} />
                            <FileText className="h-6 w-6 text-solar-500" />
                          </div>
                          <p className="mt-5 font-display text-lg font-bold text-cream">{t.calc.s1.reading}</p>
                          <p className="mt-1 text-[13px] text-navy-100/50">{t.calc.s1.readingSub}</p>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center">
                          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-solar-500/15 text-solar-400">
                            <Upload className="h-7 w-7" strokeWidth={1.6} />
                          </span>
                          <p className="mt-5 font-display text-lg font-bold text-cream">{t.calc.s1.drop}</p>
                          <p className="mt-1 text-[13px] text-navy-100/55">
                            {t.calc.s1.or} <span className="font-semibold text-solar-400 underline underline-offset-2">{t.calc.s1.browse}</span>
                          </p>
                          <p className="mt-4 text-[11px] uppercase tracking-[0.12em] text-navy-100/35">{t.calc.s1.formats}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {uploadError && (
                    <p className="mt-4 flex items-center gap-2 text-[13px] font-semibold text-ember-400">
                      <AlertTriangle className="h-4 w-4" /> {uploadError}
                    </p>
                  )}

                  {!manual && !uploading && (
                    <button onClick={() => setManual(true)} className="mt-5 flex items-center gap-2 text-[13px] font-semibold text-navy-100/60 transition hover:text-solar-400">
                      <Pencil className="h-3.5 w-3.5" /> {t.calc.s1.manual}
                    </button>
                  )}

                  {manual && (
                    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-7">
                      {bill.confidence && (
                        <div className={`mb-5 flex items-start gap-2.5 rounded-2xl border px-4 py-3 ${
                          bill.confidence === 'low' ? 'border-ember-500/40 bg-ember-500/10 text-ember-400' : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                        }`}>
                          {bill.confidence === 'low' ? <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> : <Check className="mt-0.5 h-4 w-4 shrink-0" />}
                          <div className="text-[13px]">
                            <p className="font-bold">{bill.confidence === 'low' ? t.calc.s1.confidenceLow : t.calc.s1.detected}</p>
                            {bill.utility && <p className="mt-0.5 opacity-80">{bill.utility}</p>}
                          </div>
                        </div>
                      )}

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="label-dark" htmlFor="kwh">{t.calc.s1.kwh}</label>
                          <div className="relative">
                            <Zap className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-solar-500" />
                            <input
                              id="kwh" type="number" inputMode="numeric" min={0}
                              value={bill.monthlyKwh ?? ''}
                              placeholder={String(SOLAR.DEFAULT_MONTHLY_KWH)}
                              onChange={(e) => setBill({ ...bill, monthlyKwh: e.target.value ? Number(e.target.value) : null })}
                              className="field-dark !pl-11"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="label-dark" htmlFor="cost">{t.calc.s1.cost}</label>
                          <div className="relative">
                            <PiggyBank className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-solar-500" />
                            <input
                              id="cost" type="number" inputMode="decimal" min={0}
                              value={bill.monthlyCost ?? ''}
                              placeholder={String(Math.round(SOLAR.DEFAULT_MONTHLY_KWH * SOLAR.DEFAULT_RATE))}
                              onChange={(e) => setBill({ ...bill, monthlyCost: e.target.value ? Number(e.target.value) : null })}
                              className="field-dark !pl-11"
                            />
                          </div>
                        </div>
                      </div>

                      {canContinueBill && (
                        <p className="mt-4 text-[13px] text-navy-100/50">
                          {num(normalized.kwh)} kWh · {money(normalized.cost)} · {money(normalized.cost / Math.max(1, normalized.kwh), 3)}/kWh
                        </p>
                      )}

                      <div className="mt-8 flex flex-wrap items-center gap-3">
                        <button onClick={() => goTo(1)} disabled={!canContinueBill} className="btn-solar group">
                          {t.calc.s1.next}
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </button>
                        {!bill.confidence && (
                          <button onClick={() => { setManual(false); setUploadError(null); }} className="btn-ghost-dark !py-3 !text-[13px]">
                            <Upload className="h-3.5 w-3.5" /> {t.calc.s1.drop}
                          </button>
                        )}
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              )}

              {/* ---------- PASO 2: DIRECCION ---------- */}
              {step === 1 && (
                <motion.div key="s2" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35 }} className="p-7 sm:p-10">
                  <h3 className="font-display text-2xl font-bold text-cream">{t.calc.s2.title}</h3>
                  <p className="mt-2 text-[15px] text-navy-100/60">{t.calc.s2.sub}</p>

                  <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                    <div className="relative flex-1">
                      <MapPin className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-solar-500" />
                      <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && searchAddress()}
                        placeholder={t.calc.s2.placeholder}
                        className="field-dark !pl-11"
                        autoComplete="street-address"
                      />
                    </div>
                    <button onClick={searchAddress} disabled={searching || query.trim().length < 4} className="btn-solar shrink-0">
                      {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                      {searching ? t.calc.s2.searching : t.calc.s2.search}
                    </button>
                  </div>

                  {searchError && (
                    <p className="mt-4 flex items-center gap-2 text-[13px] font-semibold text-ember-400">
                      <AlertTriangle className="h-4 w-4" /> {t.calc.s2.notFound}
                    </p>
                  )}

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <button onClick={() => goTo(0)} className="flex items-center gap-2 text-[13px] font-semibold text-navy-100/55 transition hover:text-cream">
                      <ArrowLeft className="h-3.5 w-3.5" /> {t.calc.steps[0]}
                    </button>
                    <button
                      onClick={() => { setAddress({ label: 'Orlando, FL', ...ORLANDO }); goTo(2); }}
                      className="text-[13px] font-semibold text-navy-100/55 underline underline-offset-4 transition hover:text-solar-400"
                    >
                      {t.calc.s2.skip}
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ---------- PASO 3: TEJADO ---------- */}
              {step === 2 && (
                <motion.div key="s3" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35 }}>
                  <div className="p-7 pb-5 sm:p-10 sm:pb-5">
                    <h3 className="font-display text-2xl font-bold text-cream">{t.calc.s3.title}</h3>
                    <p className="mt-2 text-[15px] text-navy-100/60">{t.calc.s3.sub}</p>
                  </div>

                  <div className="relative h-[380px] w-full sm:h-[440px]">
                    <RoofMap center={address ?? ORLANDO} points={points} onPointsChange={setPoints} />

                    {/* HUD sobre el mapa */}
                    <div className="pointer-events-none absolute left-4 top-4 z-[500] flex flex-col gap-2 sm:left-6 sm:top-6">
                      <div className="rounded-2xl border border-white/15 bg-navy-950/85 px-4 py-3 backdrop-blur-xl">
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-navy-100/50">{t.calc.s3.area}</p>
                        <p className="mt-0.5 font-display text-xl font-extrabold text-solar-400">
                          {roofArea > 0 ? `${num(roofArea)} m²` : '—'}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-white/15 bg-navy-950/85 px-4 py-3 backdrop-blur-xl">
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-navy-100/50">{t.calc.s3.fits}</p>
                        <p className="mt-0.5 font-display text-xl font-extrabold text-cream">
                          {roofArea > 0 ? preview.panelsThatFit : '—'}
                        </p>
                      </div>
                    </div>

                    <div className="absolute bottom-4 left-1/2 z-[500] flex -translate-x-1/2 gap-2">
                      <button
                        onClick={() => setPoints(points.slice(0, -1))}
                        disabled={points.length === 0}
                        className="flex items-center gap-1.5 rounded-full border border-white/15 bg-navy-950/85 px-4 py-2.5 text-[12px] font-semibold text-cream backdrop-blur-xl transition hover:border-solar-500/60 disabled:opacity-40"
                      >
                        <Undo2 className="h-3.5 w-3.5" /> {t.calc.s3.undo}
                      </button>
                      <button
                        onClick={() => setPoints([])}
                        disabled={points.length === 0}
                        className="flex items-center gap-1.5 rounded-full border border-white/15 bg-navy-950/85 px-4 py-2.5 text-[12px] font-semibold text-cream backdrop-blur-xl transition hover:border-solar-500/60 disabled:opacity-40"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> {t.calc.s3.reset}
                      </button>
                    </div>

                    {points.length < 3 && (
                      <div className="pointer-events-none absolute right-4 top-4 z-[500] max-w-[190px] rounded-2xl border border-solar-500/30 bg-solar-500/15 px-4 py-3 backdrop-blur-xl sm:right-6 sm:top-6">
                        <p className="text-[12px] font-semibold leading-snug text-solar-300">{t.calc.s3.hint}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 p-7 sm:p-10">
                    <button onClick={() => goTo(3)} disabled={points.length < 3} className="btn-solar group">
                      {t.calc.s3.next}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </button>
                    <button onClick={() => goTo(1)} className="flex items-center gap-2 text-[13px] font-semibold text-navy-100/55 transition hover:text-cream">
                      <ArrowLeft className="h-3.5 w-3.5" /> {t.calc.steps[1]}
                    </button>
                    <button
                      onClick={() => { setUseAverage(true); goTo(3); }}
                      className="text-[13px] font-semibold text-navy-100/55 underline underline-offset-4 transition hover:text-solar-400"
                    >
                      {t.calc.s3.skip}
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ---------- PASO 4: EMAIL ---------- */}
              {step === 3 && (
                <motion.div key="s4" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35 }} className="grid md:grid-cols-2">
                  <div className="p-7 sm:p-10">
                    <h3 className="font-display text-2xl font-bold text-cream">{t.calc.s4.title}</h3>
                    <p className="mt-2 text-[15px] text-navy-100/60">{t.calc.s4.sub}</p>

                    <div className="mt-7 space-y-4">
                      <div>
                        <label className="label-dark" htmlFor="lead-email">{t.calc.s4.email}</label>
                        <input
                          id="lead-email" type="email" value={email} autoComplete="email"
                          onChange={(e) => { setEmail(e.target.value); setEmailError(false); }}
                          onKeyDown={(e) => e.key === 'Enter' && submitLead()}
                          className="field-dark" placeholder="tu@email.com"
                        />
                        {emailError && <p className="mt-2 text-[12px] font-semibold text-ember-400">{t.calc.s4.invalid}</p>}
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="label-dark" htmlFor="lead-name">{t.calc.s4.name}</label>
                          <input id="lead-name" value={name} onChange={(e) => setName(e.target.value)} className="field-dark" autoComplete="name" />
                        </div>
                        <div>
                          <label className="label-dark" htmlFor="lead-phone">{t.calc.s4.phone}</label>
                          <input id="lead-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="field-dark" autoComplete="tel" />
                        </div>
                      </div>
                    </div>

                    <p className="mt-5 text-[12px] leading-relaxed text-navy-100/45">{t.calc.s4.consent}</p>

                    <div className="mt-7 flex flex-wrap items-center gap-4">
                      <button onClick={submitLead} disabled={saving} className="btn-solar group">
                        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                        {saving ? t.calc.s4.sending : t.calc.s4.submit}
                      </button>
                      <button onClick={() => goTo(2)} className="flex items-center gap-2 text-[13px] font-semibold text-navy-100/55 transition hover:text-cream">
                        <ArrowLeft className="h-3.5 w-3.5" /> {t.calc.steps[2]}
                      </button>
                    </div>
                  </div>

                  {/* resumen de lo recopilado */}
                  <div className="border-t border-white/10 bg-white/[0.03] p-7 sm:p-10 md:border-l md:border-t-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-solar-500">{t.calc.results.title}</p>
                    <ul className="mt-5 space-y-4">
                      {[
                        { icon: Zap, label: t.calc.s1.kwh, value: `${num(normalized.kwh)} kWh` },
                        { icon: PiggyBank, label: t.calc.s1.cost, value: money(normalized.cost) },
                        { icon: MapPin, label: t.calc.s2.title, value: address?.label?.split(',').slice(0, 2).join(',') ?? '—' },
                        { icon: Sun, label: t.calc.s3.area, value: useAverage || roofArea === 0 ? '—' : `${num(roofArea)} m²` },
                      ].map(({ icon: Icon, label, value }) => (
                        <li key={label} className="flex items-start gap-3">
                          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-solar-400">
                            <Icon className="h-4 w-4" strokeWidth={1.8} />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-navy-100/40">{label}</span>
                            <span className="block truncate text-[15px] font-bold text-cream">{value}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              )}

              {/* ---------- RESULTADOS ---------- */}
              {step === 4 && result && (
                <motion.div key="s5" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.45 }} className="p-7 sm:p-10">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                      <Check className="h-5 w-5" strokeWidth={2.6} />
                    </span>
                    <p className="text-[13px] font-semibold text-emerald-400">{t.calc.results.saved}</p>
                  </div>

                  <h3 className="mt-5 font-display text-2xl font-bold text-cream sm:text-3xl">{t.calc.results.title}</h3>

                  {/* cifras principales */}
                  <div className="mt-7 grid gap-4 sm:grid-cols-2">
                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-solar-500 to-ember-500 p-7">
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-navy-950/60">{t.calc.results.savingsYear}</p>
                      <p className="mt-2 font-display text-[clamp(2.4rem,7vw,3.4rem)] font-extrabold leading-none text-navy-950">
                        $<Counter to={result.annualSavings} format={(n) => Math.round(n).toLocaleString('en-US')} />
                      </p>
                      <p className="mt-2 text-[14px] font-bold text-navy-950/70">
                        {money(result.monthlySavings)} {t.calc.results.savingsMonth}
                      </p>
                      <Sun className="absolute -bottom-6 -right-6 h-32 w-32 text-navy-950/10" strokeWidth={1} />
                    </div>

                    <div className="relative overflow-hidden rounded-3xl border border-white/12 bg-white/[0.05] p-7">
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-navy-100/45">{t.calc.results.payback}</p>
                      <p className="mt-2 font-display text-[clamp(2.4rem,7vw,3.4rem)] font-extrabold leading-none text-cream">
                        <Counter to={result.paybackYears} format={(n) => n.toFixed(1)} />
                        <span className="ml-2 text-lg font-bold text-navy-100/45">{t.calc.results.paybackUnit}</span>
                      </p>
                      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
                        <motion.div
                          className="h-full rounded-full bg-gradient-to-r from-solar-500 to-emerald-400"
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, (result.paybackYears / 25) * 100)}%` }}
                          transition={{ duration: 1.4, delay: 0.3 }}
                        />
                      </div>
                      <p className="mt-3 text-[12px] text-navy-100/45">
                        {t.calc.results.lifetime}: <span className="font-bold text-solar-400">{money(result.lifetimeSavings)}</span>
                      </p>
                      <Gauge className="absolute -bottom-6 -right-6 h-32 w-32 text-white/[0.04]" strokeWidth={1} />
                    </div>
                  </div>

                  {/* sistema recomendado */}
                  <div className="mt-4 grid gap-4 sm:grid-cols-3">
                    {[
                      { label: t.calc.results.system, value: `${num(result.systemKw, 2)} kW`, sub: `${result.panels} ${t.calc.results.panels}`, icon: Sun },
                      { label: t.calc.results.production, value: `${num(result.annualProduction)} kWh`, sub: `${result.offsetPct}% ${t.calc.results.offset}`, icon: Zap },
                      { label: t.calc.results.co2, value: `${num(result.co2TonsPerYear, 1)} ${t.calc.results.co2Unit}`, sub: `${t.calc.results.trees} ${num(result.treesEquivalent)} ${t.calc.results.treesUnit}`, icon: Leaf },
                    ].map(({ label, value, sub, icon: Icon }) => (
                      <div key={label} className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
                        <Icon className="h-5 w-5 text-solar-500" strokeWidth={1.8} />
                        <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.12em] text-navy-100/40">{label}</p>
                        <p className="mt-1 font-display text-2xl font-extrabold text-cream">{value}</p>
                        <p className="mt-1 text-[12px] text-navy-100/50">{sub}</p>
                      </div>
                    ))}
                  </div>

                  {/* desglose economico */}
                  <div className="mt-4 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-7">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-solar-500">{t.calc.results.cost}</p>
                    <dl className="mt-5 space-y-3.5">
                      {[
                        [t.calc.results.gross, money(result.grossCost), false],
                        [t.calc.results.credit, `− ${money(result.taxCredit)}`, false],
                        [t.calc.results.net, money(result.netCost), true],
                      ].map(([label, value, strong]) => (
                        <div key={label as string} className={`flex items-center justify-between gap-4 ${strong ? 'border-t border-white/10 pt-3.5' : ''}`}>
                          <dt className={`text-[14px] ${strong ? 'font-bold text-cream' : 'text-navy-100/60'}`}>{label}</dt>
                          <dd className={`font-display text-[15px] font-bold ${strong ? 'text-solar-400' : 'text-navy-100/80'}`}>{value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-white/10 bg-white/[0.02] px-5 py-4">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-navy-100/40" />
                    <p className="text-[12px] leading-relaxed text-navy-100/50">{t.calc.disclaimer}</p>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <a href="#contacto" className="btn-solar group">
                      {t.calc.results.cta}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </a>
                    <button onClick={reset} className="btn-ghost-dark">
                      <RotateCcw className="h-3.5 w-3.5" /> {t.calc.results.restart}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Reveal>

        <Reveal delay={0.3}>
          <p className="mx-auto mt-6 max-w-3xl text-center text-[12px] leading-relaxed text-navy-100/35">{t.calc.disclaimer}</p>
        </Reveal>
      </div>
    </section>
  );
}
