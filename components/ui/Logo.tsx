/**
 * Marca de Bripica Installers en SVG: tejado + sol + enchufe + monograma BI.
 * Reproduce el concepto del logo original para que escale sin perder nitidez.
 * Si prefieres el archivo original, sustituye este componente por <Image src="/logo.png" />.
 */
export default function Logo({ className = 'h-11 w-11', mono = false }: { className?: string; mono?: boolean }) {
  const navy = mono ? 'currentColor' : '#1B4A7A';
  const solar = mono ? 'currentColor' : '#F7B733';
  const ember = mono ? 'currentColor' : '#E87A2C';

  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" aria-hidden="true">
      {/* sol */}
      <g stroke={solar} strokeWidth="3.2" strokeLinecap="round">
        <path d="M74 22.5v-7M85.5 27.5l4.8-5M89 39.5h7M63.5 27l-4.4-4.6" />
      </g>
      <path d="M62 42a13 13 0 0 1 26 0" stroke={solar} strokeWidth="3.4" strokeLinecap="round" />
      {/* tejado */}
      <path d="M11 46 50 17l39 29" stroke={solar} strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
      {/* alero */}
      <path d="M23 34 40 21" stroke={navy} strokeWidth="4.2" strokeLinecap="round" />
      {/* cuerpo de la casa */}
      <path d="M22 44v25a10 10 0 0 0 10 10h36a10 10 0 0 0 10-10V51" stroke={ember} strokeWidth="4" strokeLinecap="round" />
      {/* enchufe */}
      <g stroke={ember} strokeWidth="3.2" strokeLinecap="round">
        <path d="M74 40v5M80.5 40v5" />
        <path d="M71 45h13v4a6.5 6.5 0 0 1-13 0z" strokeLinejoin="round" />
      </g>
      {/* monograma */}
      <text
        x="50" y="68" textAnchor="middle"
        fill={navy} fontFamily="var(--font-display), system-ui, sans-serif"
        fontSize="30" fontWeight="800" letterSpacing="-1"
      >
        BI
      </text>
    </svg>
  );
}
