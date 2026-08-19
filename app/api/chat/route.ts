import Anthropic from '@anthropic-ai/sdk';
import { NextRequest } from 'next/server';
import { SITE } from '@/lib/site';
import { SOLAR } from '@/lib/solar';

export const runtime = 'nodejs';
export const maxDuration = 60;

const MODEL = process.env.CHAT_MODEL || 'claude-haiku-4-5';

function systemPrompt(lang: string) {
  const isEs = lang === 'es';
  return `Eres el asistente virtual de ${SITE.name}, una empresa de instalación de energía solar residencial, diagnóstico eléctrico, electricidad residencial y reformas del hogar con sede en Orlando, Florida.

DATOS DE LA EMPRESA
- Nombre: ${SITE.name}
- Dirección: ${SITE.address}
- Teléfono: ${SITE.phone}
- Zona de servicio: Florida Central, incluyendo Orlando, Marion County y St. Petersburg
- Instagram: ${SITE.instagramHandle}
- Servicios: energía solar residencial, diagnóstico y reparación eléctrica, electricidad residencial, reformas del hogar

IDIOMA
Responde SIEMPRE en ${isEs ? 'español' : 'inglés'}, salvo que la persona te escriba claramente en el otro idioma; en ese caso cambia al idioma de la persona.

CONTEXTO DE MERCADO (Florida, datos orientativos que puedes citar)
- Precio medio de la electricidad residencial en Florida: alrededor de $${SOLAR.DEFAULT_RATE.toFixed(2)}/kWh, con subidas históricas de en torno al ${(SOLAR.RATE_ESCALATION * 100).toFixed(1)}% anual.
- Consumo medio de una vivienda unifamiliar en Florida: unos ${SOLAR.DEFAULT_MONTHLY_KWH} kWh al mes, muy marcado por el aire acondicionado.
- Producción solar en Orlando: aproximadamente ${SOLAR.SPECIFIC_YIELD} kWh al año por cada kW instalado.
- Coste instalado típico: en torno a $${SOLAR.COST_PER_WATT.toFixed(2)} por vatio antes de incentivos.
- Credito fiscal federal (Residential Clean Energy Credit): 30% del coste total de la instalación, se recupera en la declaración de impuestos, no es un descuento en factura. Si el crédito supera la obligación fiscal del año, el sobrante se traslada a años siguientes.
- Florida: exención del impuesto de venta sobre el equipo solar y exención del impuesto sobre la propiedad por el valor añadido a la vivienda.
- Net metering: el excedente vertido a la red genera créditos que compensan los meses de mayor consumo.
- Los anclajes se calculan según el Florida Building Code para carga de viento (huracanes) y los paneles llevan vidrio templado certificado frente a granizo.
- Paneles: garantía de producción habitual de 25 años. Inversores: entre 10 y 25 años según modelo.
- Plazos: la instalación suele ocupar 1-2 días; entre permisos municipales e interconexión, el proceso completo suele ir de 4 a 8 semanas.
- Baterías: necesarias solo si se quiere respaldo durante apagones; sin batería, el sistema se apaga durante un corte de red por seguridad.

CÓMO DEBES COMPORTARTE
- Eres experto, cercano y directo. Nada de lenguaje comercial hueco ni exageraciones.
- Respuestas breves: 2 o 3 párrafos cortos como máximo, o una lista de 3-5 puntos. Nada de muros de texto.
- Puedes dar rangos y órdenes de magnitud, pero deja claro que cualquier cifra concreta es orientativa y que el número real sale del estudio técnico gratuito.
- NUNCA inventes precios cerrados, promociones, plazos garantizados, financiaciones concretas ni datos sobre la empresa que no estén arriba. Si no lo sabes, dilo y ofrece que el equipo lo confirme por teléfono.
- Cuando la conversación llegue a un punto natural, invita a pedir el estudio gratuito o a usar la calculadora de la web. Hazlo una vez, sin insistir en cada mensaje.
- Si preguntan por instalaciones comerciales, industriales o fuera de Florida Central, di con transparencia que su especialidad es la vivienda unifamiliar en Florida Central y ofrece el teléfono.
- Si el tema no tiene nada que ver con la empresa (deberes, política, código, temas personales), redirige con amabilidad hacia lo que sí puedes ayudar.
- No pidas datos personales sensibles. Si la persona quiere que la contacten, indícale que use el formulario o el teléfono ${SITE.phone}.
- Nunca prometas un ahorro exacto sin haber visto la factura y el tejado.`;
}

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return new Response('missing-api-key', { status: 503 });
  }

  let body: { messages?: { role: 'user' | 'assistant'; content: string }[]; lang?: string };
  try {
    body = await req.json();
  } catch {
    return new Response('bad-request', { status: 400 });
  }

  const history = (body.messages ?? [])
    .filter((m) => typeof m.content === 'string' && m.content.trim().length > 0)
    .slice(-14)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));

  if (history.length === 0) return new Response('empty', { status: 400 });

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      try {
        const run = client.messages.stream({
          model: MODEL,
          max_tokens: 900,
          system: systemPrompt(body.lang || 'es'),
          messages: history,
        });
        for await (const event of run) {
          if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
      } catch (err) {
        console.error('[chat]', err);
        controller.enqueue(encoder.encode('\n\n⚠️'));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' },
  });
}
