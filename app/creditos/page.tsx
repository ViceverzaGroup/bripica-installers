import Link from 'next/link';

const credits = [
  { file: 'roof-aerial.jpg', author: 'Benlisquare', license: 'CC BY-SA 4.0', title: 'Suburban rooftop solar power generation in Canberra, Australia' },
  { file: 'panels-detail.jpg', author: 'Labraun90', license: 'CC BY-SA 3.0', title: 'Rooftop Photovoltaic Array' },
  { file: 'install-crew.jpg', author: 'SAgbley', license: 'CC BY-SA 4.0', title: 'Solar technicians' },
  { file: 'interior.jpg', author: 'Jeremy Levine Design', license: 'CC BY 2.0', title: 'Sustainable Kitchen' },
];

export const metadata = { title: 'Créditos de imágenes | Bripica Installers', robots: { index: false } };

export default function CreditosPage() {
  return (
    <main className="min-h-screen bg-navy-950 px-5 py-20">
      <div className="mx-auto max-w-2xl">
        <Link href="/" className="text-[13px] font-semibold text-solar-400 hover:text-solar-300">
          ← Bripica Installers
        </Link>
        <h1 className="mt-6 font-display text-3xl font-extrabold text-cream">Créditos de imágenes</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-navy-100/60">
          Las fotografías de esta web proceden de Wikimedia Commons y se usan bajo licencia Creative Commons,
          con atribución a sus autores.
        </p>
        <ul className="mt-8 divide-y divide-white/10 border-y border-white/10">
          {credits.map((c) => (
            <li key={c.file} className="py-5">
              <p className="font-display text-[15px] font-bold text-cream">{c.title}</p>
              <p className="mt-1 text-[13px] text-navy-100/55">
                {c.author} · {c.license} · Wikimedia Commons
              </p>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
