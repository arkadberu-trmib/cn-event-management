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
  const baseWords = text.trim().split(/\s+/).filter(Boolean);
  const accentWords = accentText ? accentText.trim().split(/\s+/).filter(Boolean) : [];
  const fullLabel = accentText ? `${text.trim()} ${accentText.trim()}` : text.trim();

  const Tag = as;

  if (prefersReducedMotion) {
    return (
      <Tag className={className}>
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
    <Tag aria-label={fullLabel} className={className}>
      {baseWords.map((word, idx) => (
        <span key={`b-${idx}-${word}`} aria-hidden="true" className="inline-block overflow-hidden align-top">
          <motion.span
            className="inline-block will-change-transform"
            initial={{ y: '108%', opacity: 0 }}
            whileInView={{ y: '0%', opacity: 1 }}
            viewport={{ once: true, amount: 'some' }}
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
              whileInView={{ y: '0%', opacity: 1 }}
              viewport={{ once: true, amount: 'some' }}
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
