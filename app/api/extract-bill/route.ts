import Anthropic from '@anthropic-ai/sdk';
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const maxDuration = 60;

const MODEL = process.env.EXTRACT_MODEL || 'claude-haiku-4-5';
const MAX_BYTES = 8 * 1024 * 1024;

const EXTRACTION_PROMPT = `Eres un extractor de datos de facturas de electricidad de Estados Unidos, especializado en compañías de Florida (FPL, Duke Energy Florida, TECO, OUC, Lakeland Electric, Clay Electric, Withlacoochee River Electric...).

Analiza la factura adjunta y devuelve EXCLUSIVAMENTE un objeto JSON válido, sin texto antes ni después, sin bloques de código, con esta forma exacta:

{
  "monthlyKwh": number|null,
  "monthlyCost": number|null,
  "ratePerKwh": number|null,
  "utility": string|null,
  "billingPeriod": string|null,
  "isElectricBill": boolean,
  "confidence": "high"|"medium"|"low",
  "notes": string|null
}

Reglas:
- "monthlyKwh": consumo del periodo facturado en kWh. Busca etiquetas como "kWh Used", "Energy Usage", "Total kWh", "Consumo". Si el periodo no es de un mes completo, normaliza a 30 días y anótalo en "notes".
- "monthlyCost": importe total a pagar del periodo, en dólares, solo el número (sin símbolo ni comas). Busca "Total Amount Due", "Amount Due", "Total Current Charges".
- "ratePerKwh": monthlyCost dividido entre monthlyKwh, redondeado a 4 decimales. null si falta alguno de los dos.
- "utility": nombre de la compañía eléctrica tal y como aparece.
- "billingPeriod": el periodo de facturación tal y como aparece.
- "isElectricBill": false si el documento no es una factura de electricidad.
- "confidence": "high" si has leído los números con nitidez; "medium" si has tenido que interpretar; "low" si la imagen está borrosa, cortada o dudas del valor.
- Si un dato no aparece, ponlo a null. NUNCA inventes ni estimes cifras que no estén en el documento.`;

type Extracted = {
  monthlyKwh: number | null;
  monthlyCost: number | null;
  ratePerKwh: number | null;
  utility: string | null;
  billingPeriod: string | null;
  isElectricBill: boolean;
  confidence: 'high' | 'medium' | 'low';
  notes: string | null;
};

function parseJson(raw: string): Extracted | null {
  const cleaned = raw.replace(/```json/gi, '').replace(/```/g, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1)) as Extracted;
  } catch {
    return null;
  }
}

const toNumber = (v: unknown): number | null => {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string') {
    const n = Number(v.replace(/[^0-9.]/g, ''));
    return Number.isFinite(n) && n > 0 ? n : null;
  }
  return null;
};

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: 'missing-api-key' }, { status: 503 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: 'bad-request' }, { status: 400 });
  }

  const file = form.get('file');
  if (!(file instanceof File)) return NextResponse.json({ error: 'no-file' }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: 'too-large' }, { status: 413 });

  const buffer = Buffer.from(await file.arrayBuffer());
  const base64 = buffer.toString('base64');
  const type = file.type || '';
  const isPdf = type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  const imageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

  if (!isPdf && !imageTypes.includes(type)) {
    return NextResponse.json({ error: 'unsupported-type' }, { status: 415 });
  }

  const source = isPdf
    ? ({ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: base64 } } as const)
    : ({ type: 'image', source: { type: 'base64', media_type: type as 'image/jpeg', data: base64 } } as const);

  try {
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 700,
      messages: [
        {
          role: 'user',
          // El documento va primero: mejora notablemente la precisión de lectura.
          content: [source as never, { type: 'text', text: EXTRACTION_PROMPT }],
        },
      ],
    });

    const text = response.content
      .filter((b): b is Anthropic.TextBlock => b.type === 'text')
      .map((b) => b.text)
      .join('\n');

    const parsed = parseJson(text);
    if (!parsed) return NextResponse.json({ error: 'unreadable' }, { status: 422 });

    const monthlyKwh = toNumber(parsed.monthlyKwh);
    const monthlyCost = toNumber(parsed.monthlyCost);

    if (parsed.isElectricBill === false) {
      return NextResponse.json({ error: 'not-a-bill' }, { status: 422 });
    }
    if (!monthlyKwh && !monthlyCost) {
      return NextResponse.json({ error: 'unreadable' }, { status: 422 });
    }

    return NextResponse.json({
      monthlyKwh,
      monthlyCost,
      ratePerKwh: monthlyKwh && monthlyCost ? Number((monthlyCost / monthlyKwh).toFixed(4)) : null,
      utility: typeof parsed.utility === 'string' ? parsed.utility.slice(0, 80) : null,
      billingPeriod: typeof parsed.billingPeriod === 'string' ? parsed.billingPeriod.slice(0, 60) : null,
      confidence: ['high', 'medium', 'low'].includes(parsed.confidence) ? parsed.confidence : 'low',
      notes: typeof parsed.notes === 'string' ? parsed.notes.slice(0, 200) : null,
    });
  } catch (err) {
    console.error('[extract-bill]', err);
    return NextResponse.json({ error: 'provider-error' }, { status: 502 });
  }
}
