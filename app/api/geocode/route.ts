import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

/** Proxy de geocodificación (Nominatim/OpenStreetMap). No necesita API key. */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q')?.trim();
  if (!q || q.length < 4) return NextResponse.json({ results: [] });

  async function lookup(term: string) {
    const url = new URL('https://nominatim.openstreetmap.org/search');
    url.searchParams.set('q', term);
    url.searchParams.set('format', 'json');
    url.searchParams.set('limit', '5');
    url.searchParams.set('countrycodes', 'us');
    url.searchParams.set('addressdetails', '1');

    const res = await fetch(url, {
      headers: { 'User-Agent': 'BripicaInstallers/1.0 (solar calculator)', 'Accept-Language': 'en' },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { lat: string; lon: string; display_name: string }[];
    return data.map((r) => ({ lat: Number(r.lat), lng: Number(r.lon), label: r.display_name }));
  }

  /**
   * Muchas direcciones residenciales de Florida no estan mapeadas en OpenStreetMap.
   * Si la busqueda exacta falla, vamos ampliando: sin numero de portal y, por ultimo,
   * solo ciudad y estado. Asi el usuario siempre acaba viendo su barrio en el mapa.
   */
  const fallbacks = [q, q.replace(/^\s*\d+\s+/, ''), q.split(',').slice(-2).join(',').trim()]
    .map((v) => v.trim())
    .filter((v, i, arr) => v.length >= 4 && arr.indexOf(v) === i);

  try {
    for (const term of fallbacks) {
      const results = await lookup(term);
      if (results.length) return NextResponse.json({ results, approximate: term !== q });
    }
    return NextResponse.json({ results: [] });
  } catch (err) {
    console.error('[geocode]', err);
    return NextResponse.json({ results: [] }, { status: 502 });
  }
}
