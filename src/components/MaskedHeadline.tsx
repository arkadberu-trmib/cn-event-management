import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface MaskedHeadlineProps {
  text: string;
  accentText?: string;
  accentClassName?: string;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
}

export function MaskedHeadline({
  text,
  accentText,
  accentClassName = 'italic text-brass',
  as = 'h2',
  className = '',
}: MaskedHeadlineProps) {
  const prefersReducedMotion = useReducedMotion();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [revealed, setRevealed] = useState(() => Boolean(prefersReducedMotion));

  useEffect(() => {
    if (prefersReducedMotion) {
      setRevealed(true);
      return undefined;
    }
    if (revealed) return undefined;

    const el = headingRef.current;
    if (!el) {
      setRevealed(true);
      return undefined;
    }

    const revealIfInReach = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= window.innerHeight + 160) {
        setRevealed(true);
        return true;
      }
      return false;
    };

    if (revealIfInReach()) return undefined;

    let io: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            setRevealed(true);
            io?.disconnect();
          }
        },
        { rootMargin: '160px 0px 160px 0px', threshold: 0 }
      );
      io.observe(el);
    } else {
      setRevealed(true);
    }

    const rafId = window.requestAnimationFrame(revealIfInReach);
    const onViewportChange = () => {
      revealIfInReach();
    };

    window.addEventListener('scroll', onViewportChange, { passive: true });
    window.addEventListener('resize', onViewportChange, { passive: true });
    window.addEventListener('hashchange', onViewportChange);

    return () => {
      window.cancelAnimationFrame(rafId);
      io?.disconnect();
      window.removeEventListener('scroll', onViewportChange);
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('hashchange', onViewportChange);
    };
  }, [prefersReducedMotion, revealed]);

  const baseWords = text.trim().split(/\s+/).filter(Boolean);
  const accentWords = accentText ? accentText.trim().split(/\s+/).filter(Boolean) : [];
  const fullLabel = accentText ? `${text.trim()} ${accentText.trim()}` : text.trim();

  const Tag = as;

  if (prefersReducedMotion) {
    return (
      <Tag ref={headingRef} className={className}>
        {text}
        {accentText && (
          <>
            {' '}
            <span className={accentClassName}>{accentText}</span>
          </>
        )}
      </Tag>
    );
  }

  return (
    <Tag ref={headingRef} aria-label={fullLabel} className={className}>
      {baseWords.map((word, idx) => (
        <span key={`b-${idx}-${word}`} aria-hidden="true" className="inline-block overflow-hidden align-top">
          <motion.span
            className="inline-block will-change-transform"
            initial={{ y: '108%', opacity: 0 }}
            animate={revealed ? { y: '0%', opacity: 1 } : { y: '108%', opacity: 0 }}
            transition={{
              duration: 0.78,
              ease: [0.16, 1, 0.3, 1],
              delay: idx * 0.065,
            }}
          >
            {word}
          </motion.span>
          {idx < baseWords.length - 1 || accentWords.length > 0 ? '\u00A0' : ''}
        </span>
      ))}

      {accentWords.map((word, idx) => {
        const globalIdx = baseWords.length + idx;
        return (
          <span
            key={`a-${idx}-${word}`}
            aria-hidden="true"
            className={`inline-block overflow-hidden align-top ${accentClassName}`}
          >
            <motion.span
              className="inline-block will-change-transform"
              initial={{ y: '108%', opacity: 0 }}
              animate={revealed ? { y: '0%', opacity: 1 } : { y: '108%', opacity: 0 }}
              transition={{
                duration: 0.78,
                ease: [0.16, 1, 0.3, 1],
                delay: globalIdx * 0.065,
              }}
            >
              {word}
            </motion.span>
            {idx < accentWords.length - 1 ? '\u00A0' : ''}
          </span>
        );
      })}
    </Tag>
  );
}
