'use client';
import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode } from 'react';

type Props = {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
};

/**
 * Aparición al hacer scroll.
 * Regla de oro: el contenido NUNCA puede quedarse invisible. Si el navegador no
 * soporta IntersectionObserver o este no llega a dispararse, se muestra igual.
 */
export default function Reveal({ children, delay = 0, y = 26, className }: Props) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return;
    }

    let observerReplied = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        observerReplied = true;
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -6% 0px' },
    );
    observer.observe(el);

    // Red de seguridad: si el observer no contesta, mostramos el contenido.
    const fallback = window.setTimeout(() => {
      if (!observerReplied) setShown(true);
    }, 1200);

    return () => {
      window.clearTimeout(fallback);
      observer.disconnect();
    };
  }, []);

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      animate={shown ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.75, delay, ease: [0.21, 0.65, 0.32, 1] }}
    >
      {children}
    </motion.div>
  );
}
