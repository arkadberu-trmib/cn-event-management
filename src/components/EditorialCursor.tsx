import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion, AnimatePresence } from 'framer-motion';

export function EditorialCursor() {
  const prefersReducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState<string | null>(null);

  const rawX = useMotionValue(-120);
  const rawY = useMotionValue(-120);
  const smoothX = useSpring(rawX, { stiffness: 380, damping: 32, mass: 0.4 });
  const smoothY = useSpring(rawY, { stiffness: 380, damping: 32, mass: 0.4 });

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)');
    if (!finePointer.matches) return;

    setEnabled(true);

    const onPointerMove = (e: PointerEvent) => {
      rawX.set(e.clientX + 16);
      rawY.set(e.clientY + 16);
    };

    const onPointerOver = (e: PointerEvent) => {
      const target = (e.target as HTMLElement | null)?.closest('[data-cursor]') as HTMLElement | null;
      if (target) {
        const nextLabel = target.getAttribute('data-cursor');
        if (nextLabel) setLabel(nextLabel);
      }
    };

    const onPointerOut = (e: PointerEvent) => {
      const target = (e.target as HTMLElement | null)?.closest('[data-cursor]');
      if (!target) return;
      const related = (e.relatedTarget as HTMLElement | null)?.closest('[data-cursor]');
      if (!related) {
        setLabel(null);
      } else {
        setLabel(related.getAttribute('data-cursor'));
      }
    };

    const onBlur = () => setLabel(null);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerover', onPointerOver, { passive: true });
    document.addEventListener('pointerout', onPointerOut, { passive: true });
    window.addEventListener('blur', onBlur);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('pointerout', onPointerOut);
      window.removeEventListener('blur', onBlur);
    };
  }, [prefersReducedMotion, rawX, rawY]);

  if (!enabled || prefersReducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ x: smoothX, y: smoothY }}
      className="pointer-events-none fixed top-0 left-0 z-[100]"
    >
      <AnimatePresence>
        {label && (
          <motion.span
            key={label}
            initial={{ opacity: 0, scale: 0.78 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.78 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center border border-champagne/45 bg-obsidian/92 px-3.5 py-1.5 text-[11px] font-medium tracking-[0.16em] text-silk uppercase shadow-lg backdrop-blur-sm"
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
