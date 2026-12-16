import { motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from 'framer-motion';

const RIBBON_ITEMS = [
  'Morgan Creek Golf Course',
  'Tipsy Squirrel',
  'Vancouver & Lower Mainland',
  'Filipino & Multicultural Traditions',
  'Shaw TV Broadcast Hosting',
  'Booking 2027 & 2028',
];

export function VelocityRibbon() {
  const prefersReducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 45, stiffness: 320 });
  const driftX = useTransform(smoothVelocity, [-1800, 0, 1800], [-64, 0, 64]);

  const ribbonContent = (
    <div className="flex shrink-0 items-center gap-8 px-4 text-xs tracking-[0.2em] text-mutedInk uppercase">
      {RIBBON_ITEMS.map((item, idx) => (
        <span key={`${item}-${idx}`} className="inline-flex items-center gap-8 whitespace-nowrap">
          <span className={idx % 2 === 1 ? 'font-heading text-base italic tracking-normal text-brass lowercase first-letter:uppercase' : ''}>
            {item}
          </span>
          <span aria-hidden="true" className="text-brass/60">
            ·
          </span>
        </span>
      ))}
    </div>
  );

  if (prefersReducedMotion) {
    return (
      <div className="overflow-hidden border-y border-ink/10 bg-ivory py-3.5 select-none">
        <div className="mx-auto flex max-w-7xl items-center justify-center overflow-hidden">
          {ribbonContent}
        </div>
      </div>
    );
  }

  return (
    <div
      aria-label="Featured venues and specialties"
      className="overflow-hidden border-y border-ink/10 bg-ivory py-3.5 select-none"
    >
      <motion.div style={{ x: driftX }} className="flex w-max items-center">
        {ribbonContent}
        {ribbonContent}
      </motion.div>
    </div>
  );
}
