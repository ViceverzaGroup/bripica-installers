'use client';
import { useEffect, useRef, useState } from 'react';

type Props = {
  to: number;
  decimals?: number;
  duration?: number;
  format?: (n: number) => string;
  className?: string;
};

/** Contador animado. Si el observer no responde, arranca igualmente. */
export default function Counter({ to, decimals = 0, duration = 1600, format, className }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const [start, setStart] = useState(false);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setStart(true);
      return;
    }
    let observerReplied = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        observerReplied = true;
        if (entry.isIntersecting) {
          setStart(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    const fallback = window.setTimeout(() => {
      if (!observerReplied) setStart(true);
    }, 1200);
    return () => {
      window.clearTimeout(fallback);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!start) return;

    let frame = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      setValue(to * eased);
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    // Estas cifras son el argumento de venta de la pagina. Si requestAnimationFrame
    // se congela (pestana en segundo plano, movil con ahorro de bateria), el visitante
    // veria un 0. Este temporizador garantiza el valor final pase lo que pase.
    const guard = window.setTimeout(() => setValue(to), duration + 400);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(guard);
    };
  }, [start, to, duration]);

  return (
    <span ref={ref} className={className}>
      {format ? format(value) : value.toFixed(decimals)}
    </span>
  );
}
