'use client';
import { motion, useReducedMotion } from 'framer-motion';

/** Esquinas del plano del tejado en perspectiva. */
const TL = { x: 96, y: 286 };
const TR = { x: 338, y: 214 };
const BR = { x: 484, y: 352 };
const BL = { x: 196, y: 452 };

const COLS = 5;
const ROWS = 4;
const GAP = 0.018;

/** Interpolación bilineal sobre el cuadrilátero para colocar cada panel en perspectiva. */
function point(u: number, v: number) {
  const top = { x: TL.x + (TR.x - TL.x) * u, y: TL.y + (TR.y - TL.y) * u };
  const bottom = { x: BL.x + (BR.x - BL.x) * u, y: BL.y + (BR.y - BL.y) * u };
  return { x: top.x + (bottom.x - top.x) * v, y: top.y + (bottom.y - top.y) * v };
}

function cellPath(col: number, row: number) {
  const u0 = col / COLS + GAP;
  const u1 = (col + 1) / COLS - GAP;
  const v0 = row / ROWS + GAP;
  const v1 = (row + 1) / ROWS - GAP;
  const a = point(u0, v0);
  const b = point(u1, v0);
  const c = point(u1, v1);
  const d = point(u0, v1);
  return `M${a.x} ${a.y}L${b.x} ${b.y}L${c.x} ${c.y}L${d.x} ${d.y}Z`;
}

const cells = Array.from({ length: ROWS }, (_, r) => Array.from({ length: COLS }, (_, c) => ({ r, c }))).flat();

export default function HeroArt() {
  const reduce = useReducedMotion();

  return (
    <svg viewBox="0 0 560 560" className="h-full w-full" role="img" aria-label="Ilustración de un tejado con paneles solares">
      <defs>
        <linearGradient id="panelFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2A6299" />
          <stop offset="55%" stopColor="#144063" />
          <stop offset="100%" stopColor="#0A2138" />
        </linearGradient>
        <linearGradient id="panelHot" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFD166" />
          <stop offset="100%" stopColor="#E87A2C" />
        </linearGradient>
        <radialGradient id="sunCore" cx="50%" cy="50%">
          <stop offset="0%" stopColor="#FFF3D0" />
          <stop offset="45%" stopColor="#FFD166" />
          <stop offset="100%" stopColor="#F7B733" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="roofEdge" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#F7B733" />
          <stop offset="100%" stopColor="#E87A2C" />
        </linearGradient>
        <filter id="soften" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
      </defs>

      {/* halo solar */}
      <circle cx="418" cy="120" r="150" fill="url(#sunCore)" opacity="0.5" filter="url(#soften)" />

      {/* rayos */}
      <g stroke="#F7B733" strokeWidth="2.4" strokeLinecap="round" opacity="0.55">
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i * Math.PI * 2) / 12;
          const inner = 62;
          const outer = i % 2 === 0 ? 92 : 78;
          return (
            <motion.line
              key={i}
              x1={418 + Math.cos(angle) * inner}
              y1={120 + Math.sin(angle) * inner}
              x2={418 + Math.cos(angle) * outer}
              y2={120 + Math.sin(angle) * outer}
              initial={false}
              animate={reduce ? {} : { opacity: [0.25, 0.85, 0.25] }}
              transition={{ duration: 3.2, repeat: Infinity, delay: i * 0.16, ease: 'easeInOut' }}
            />
          );
        })}
      </g>
      <circle cx="418" cy="120" r="44" fill="#FFD166" />
      <circle cx="418" cy="120" r="44" fill="none" stroke="#FFF3D0" strokeWidth="1.5" opacity="0.6" />

      {/* haces de luz hacia el tejado */}
      <g stroke="#FFD166" strokeWidth="1.6" strokeDasharray="5 12" opacity="0.4">
        {[
          [396, 160, 250, 300],
          [430, 164, 340, 320],
          [408, 162, 300, 268],
        ].map(([x1, y1, x2, y2], i) => (
          <motion.line
            key={i}
            x1={x1} y1={y1} x2={x2} y2={y2}
            initial={false}
            animate={reduce ? {} : { strokeDashoffset: [0, -34] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'linear', delay: i * 0.3 }}
          />
        ))}
      </g>

      {/* fachada de la casa */}
      <path d={`M${BL.x} ${BL.y}L${BL.x} ${BL.y + 74}L${BR.x} ${BR.y + 74}L${BR.x} ${BR.y}Z`} fill="#061726" />
      <path d={`M${BR.x} ${BR.y}L${BR.x} ${BR.y + 74}L${TR.x + 146} ${TR.y + 132}L${TR.x + 146} ${TR.y + 58}Z`} fill="#0A2138" opacity="0.75" />
      {/* ventanas iluminadas */}
      {[0, 1, 2].map((i) => (
        <motion.rect
          key={i}
          x={236 + i * 62} y={BL.y + 20 + i * 12} width="30" height="26" rx="4"
          fill="#F7B733"
          initial={false}
          animate={reduce ? { opacity: 0.35 } : { opacity: [0.18, 0.5, 0.18] }}
          transition={{ duration: 4.5, repeat: Infinity, delay: i * 0.9 }}
        />
      ))}

      {/* plano del tejado */}
      <path
        d={`M${TL.x} ${TL.y}L${TR.x} ${TR.y}L${BR.x} ${BR.y}L${BL.x} ${BL.y}Z`}
        fill="#0A2138"
        stroke="url(#roofEdge)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* paneles */}
      <g>
        {cells.map(({ r, c }, i) => {
          const hot = (r * COLS + c) % 7 === 3;
          return (
            <motion.path
              key={`${r}-${c}`}
              d={cellPath(c, r)}
              fill={hot ? 'url(#panelHot)' : 'url(#panelFill)'}
              stroke="#4B7DB4"
              strokeWidth="0.8"
              strokeOpacity="0.5"
              initial={reduce ? false : { opacity: 0, scale: 0.7 }}
              animate={{ opacity: hot ? 0.95 : 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.35 + i * 0.035, ease: 'backOut' }}
              style={{ transformOrigin: '280px 330px' }}
            />
          );
        })}
      </g>

      {/* barrido de luz sobre los paneles */}
      {!reduce && (
        <motion.path
          d={`M${TL.x} ${TL.y}L${TR.x} ${TR.y}L${BR.x} ${BR.y}L${BL.x} ${BL.y}Z`}
          fill="#FFF3D0"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.13, 0] }}
          transition={{ duration: 3.6, repeat: Infinity, repeatDelay: 2.4, ease: 'easeInOut' }}
        />
      )}

      {/* cable de energía hacia el contador */}
      <motion.path
        d="M196 452 C 150 486, 122 500, 92 494"
        stroke="#E87A2C"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.1, delay: 1.5 }}
      />
      <g>
        <circle cx="82" cy="492" r="17" fill="#0E2E4C" stroke="#E87A2C" strokeWidth="2.5" />
        <motion.circle
          cx="82" cy="492" r="6" fill="#F7B733"
          initial={false}
          animate={reduce ? {} : { opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.8, repeat: Infinity }}
        />
      </g>

      {/* partículas de energía subiendo por el cable */}
      {!reduce &&
        [0, 1, 2].map((i) => (
          <circle key={i} r="3.4" fill="#FFD166">
            <animateMotion
              dur="2.2s"
              repeatCount="indefinite"
              begin={`${i * 0.7}s`}
              path="M196 452 C 150 486, 122 500, 92 494"
            />
            <animate
              attributeName="opacity"
              values="0;1;1;0"
              dur="2.2s"
              repeatCount="indefinite"
              begin={`${i * 0.7}s`}
            />
          </circle>
        ))}
    </svg>
  );
}
