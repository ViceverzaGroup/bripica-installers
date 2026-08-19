'use client';
import { Download, Loader2, Lock, RefreshCw } from 'lucide-react';
import { useState } from 'react';

type Lead = {
  id: string; createdAt: string; source: string; email: string;
  name?: string; phone?: string; address?: string; service?: string; message?: string;
  study?: { annualSavings?: number; paybackYears?: number; systemKw?: number; panels?: number };
};

export default function AdminPage() {
  const [token, setToken] = useState('');
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  async function load(t = token) {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch(`/api/leads?token=${encodeURIComponent(t)}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setLeads(data.leads);
    } catch {
      setError(true);
      setLeads(null);
    } finally {
      setLoading(false);
    }
  }

  if (!leads) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-navy-950 px-5">
        <form
          onSubmit={(e) => { e.preventDefault(); load(); }}
          className="w-full max-w-sm rounded-3xl border border-white/10 bg-white/[0.04] p-8 backdrop-blur-xl"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-solar-500 text-navy-950">
            <Lock className="h-5 w-5" />
          </span>
          <h1 className="mt-6 font-display text-2xl font-bold text-cream">Panel de leads</h1>
          <p className="mt-2 text-[14px] text-navy-100/55">Introduce la contraseña de administración.</p>
          <input
            type="password"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="field-dark mt-6"
            placeholder="ADMIN_TOKEN"
            autoFocus
          />
          {error && <p className="mt-3 text-[13px] font-semibold text-ember-400">Contraseña incorrecta.</p>}
          <button type="submit" disabled={loading} className="btn-solar mt-5 w-full">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Entrar'}
          </button>
        </form>
      </main>
    );
  }

  const totalSavings = leads.reduce((sum, l) => sum + (l.study?.annualSavings ?? 0), 0);

  return (
    <main className="min-h-screen bg-navy-950 px-5 py-10 sm:px-10">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-cream">Leads</h1>
            <p className="mt-1 text-[14px] text-navy-100/55">
              {leads.length} contactos · {Math.round(totalSavings).toLocaleString('en-US')} $ de ahorro anual estimado en total
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => load()} className="btn-ghost-dark !py-2.5 !text-[13px]">
              <RefreshCw className="h-3.5 w-3.5" /> Actualizar
            </button>
            <a href={`/api/leads?format=csv&token=${encodeURIComponent(token)}`} className="btn-solar !py-2.5 !text-[13px]">
              <Download className="h-3.5 w-3.5" /> CSV
            </a>
          </div>
        </header>

        <div className="mt-8 overflow-x-auto rounded-3xl border border-white/10">
          <table className="w-full min-w-[900px] text-left text-[13px]">
            <thead className="bg-white/[0.04] text-[11px] uppercase tracking-[0.1em] text-navy-100/45">
              <tr>
                {['Fecha', 'Origen', 'Email', 'Nombre', 'Teléfono', 'Ahorro/año', 'Amortiz.', 'Sistema', 'Notas'].map((h) => (
                  <th key={h} className="whitespace-nowrap px-4 py-3.5 font-bold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07] text-navy-100/75">
              {leads.map((l) => (
                <tr key={l.id} className="transition hover:bg-white/[0.03]">
                  <td className="whitespace-nowrap px-4 py-3.5 text-navy-100/50">
                    {new Date(l.createdAt).toLocaleString('es-US', { dateStyle: 'short', timeStyle: 'short' })}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${l.source === 'calculator' ? 'bg-solar-500/15 text-solar-400' : 'bg-navy-400/15 text-navy-200'}`}>
                      {l.source}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-cream">{l.email}</td>
                  <td className="px-4 py-3.5">{l.name || '—'}</td>
                  <td className="whitespace-nowrap px-4 py-3.5">{l.phone || '—'}</td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-bold text-solar-400">
                    {l.study?.annualSavings ? `$${Math.round(l.study.annualSavings).toLocaleString('en-US')}` : '—'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">{l.study?.paybackYears ? `${l.study.paybackYears} a` : '—'}</td>
                  <td className="whitespace-nowrap px-4 py-3.5">{l.study?.systemKw ? `${l.study.systemKw} kW · ${l.study.panels}p` : '—'}</td>
                  <td className="max-w-[240px] truncate px-4 py-3.5 text-navy-100/50">{l.service || l.message || l.address || '—'}</td>
                </tr>
              ))}
              {leads.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-14 text-center text-navy-100/40">Todavía no hay leads.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
