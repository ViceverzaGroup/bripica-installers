import { promises as fs } from 'fs';
import path from 'path';

export type Lead = {
  id: string;
  createdAt: string;
  source: 'calculator' | 'contact' | 'chat';
  email: string;
  name?: string;
  phone?: string;
  address?: string;
  service?: string;
  message?: string;
  lang?: string;
  study?: Record<string, unknown>;
};

const FILE = path.join(process.cwd(), 'data', 'leads.json');

async function readAll(): Promise<Lead[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, 'utf8')) as Lead[];
  } catch {
    return [];
  }
}

export async function saveLead(lead: Omit<Lead, 'id' | 'createdAt'>): Promise<Lead> {
  const all = await readAll();
  const entry: Lead = { ...lead, id: `L${Date.now().toString(36).toUpperCase()}`, createdAt: new Date().toISOString() };
  all.unshift(entry);
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(all, null, 2), 'utf8');
  return entry;
}

export async function listLeads(): Promise<Lead[]> {
  return readAll();
}

export function leadsToCsv(leads: Lead[]): string {
  const head = ['id', 'fecha', 'origen', 'email', 'nombre', 'telefono', 'direccion', 'servicio', 'mensaje', 'idioma', 'ahorro_anual', 'amortizacion_anos', 'sistema_kw'];
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = leads.map((l) => {
    const s = (l.study ?? {}) as Record<string, number>;
    return [l.id, l.createdAt, l.source, l.email, l.name, l.phone, l.address, l.service, l.message, l.lang, s.annualSavings, s.paybackYears, s.systemKw].map(esc).join(',');
  });
  return [head.join(','), ...rows].join('\n');
}
