import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, useScroll, useTransform, useReducedMotion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Play, X } from 'lucide-react';

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [filmOpen, setFilmOpen] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const archImageY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const filmTileY = useTransform(scrollYProgress, [0, 1], ['0px', '-34px']);
  const headlineY = useTransform(scrollYProgress, [0, 1], ['0px', '28px']);

  useEffect(() => {
    if (!filmOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFilmOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [filmOpen]);

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative bg-ivory pt-24 pb-14 text-ink sm:pt-28 md:min-h-[100svh] md:pt-32 md:pb-20"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:px-14">
        {/* Left Monumental Typography Column */}
        <motion.div
          style={prefersReducedMotion ? undefined : { y: headlineY }}
          className="lg:col-span-6"
        >
          <p className="mb-5 inline-flex items-center gap-2.5 border border-brass/35 bg-linen/70 px-3.5 py-1.5 text-xs font-medium tracking-wide text-brass">
            <span className="h-1.5 w-1.5 rounded-full bg-brass" />
            Vancouver &amp; Lower Mainland · Booking 2027 / 2028
          </p>

          <h1 className="font-heading text-[2.85rem] font-normal leading-[0.95] tracking-[-0.025em] text-ink sm:text-[4rem] lg:text-[4.65rem]">
            <span className="block sm:whitespace-nowrap">Beautiful Events,</span>
            <span className="block italic text-brass">Effortlessly</span>
            <span className="block">Planned.</span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-relaxed text-mutedInk sm:text-lg">
            Bespoke wedding planning, day-of coordination, broadcast-poised emcee hosting, and editorial decor styling by Vancouver sister tandem Nina and Char.
          </p>

          <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-4">
            <a
              href="#quote"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 bg-obsidian px-7 py-3.5 text-sm font-medium text-silk transition-colors hover:bg-velvet"
            >
              Reserve Your Date
              <ArrowUpRight className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={() => setFilmOpen(true)}
              className="inline-flex min-h-[48px] items-center justify-center gap-2.5 border border-brass/45 bg-transparent px-6 py-3.5 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-linen/70"
            >
              <Play className="h-3.5 w-3.5 fill-brass text-brass" />
              Watch Real Wedding Film
            </button>
          </div>

          <div className="mt-10 grid grid-cols-3 gap-4 border-t border-ink/10 pt-6">
            <div>
              <p className="font-heading text-2xl text-ink sm:text-3xl tabular-figures">2-in-1</p>
              <p className="mt-0.5 text-xs text-mutedInk">Planner &amp; Host Char tandem</p>
            </div>
            <div>
              <p className="font-heading text-2xl text-ink sm:text-3xl tabular-figures">5.0 ★</p>
              <p className="mt-0.5 text-xs text-mutedInk">Couples &amp; family reviews</p>
            </div>
            <div>
              <p className="font-heading text-2xl text-ink sm:text-3xl tabular-figures">24–48h</p>
              <p className="mt-0.5 text-xs text-mutedInk">Direct proposal reply</p>
            </div>
          </div>
        </motion.div>

        {/* Right Architectural Champagne Archway + Floating Film Still Parallax */}
        <div className="relative mx-auto w-full max-w-md lg:col-span-6 lg:max-w-none lg:pl-6">
          {/* Outer 1px hairline brass arch frame */}
          <div className="relative maison-arch border border-brass/40 p-2.5 sm:p-3.5">
            <div className="relative maison-arch aspect-[4/5] w-full overflow-hidden bg-linen">
              <motion.img
                style={prefersReducedMotion ? undefined : { y: archImageY, scale: 1.12 }}
                src="/images/maison-hero-orchard.jpg"
                alt="Sunlit Pacific Northwest orchard long-table wedding reception styled in warm ivory linens, white garden roses, and taper candles"
                width={1024}
                height={1280}
                decoding="async"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>

          {/* Real Celebration Film Tile floating with subtle differential depth */}
          <motion.button
            type="button"
            onClick={() => setFilmOpen(true)}
            style={prefersReducedMotion ? undefined : { y: filmTileY }}
            aria-label="Play Jonathan and Maeann wedding highlight reel"
            className="group relative mt-4 flex w-full items-center gap-3.5 border border-ink/15 bg-ivory p-3.5 text-left shadow-[0_20px_50px_rgba(26,21,19,0.12)] transition-colors hover:border-brass md:absolute md:-left-10 md:bottom-8 md:mt-0 md:w-[320px]"
          >
            <div className="relative h-16 w-24 shrink-0 overflow-hidden bg-obsidian">
              <img
                src="/images/gallery/jonathan_and_mae_poster.jpg"
                alt="Jonathan and Maeann wedding highlight reel still"
                width={320}
                height={240}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute inset-0 flex items-center justify-center bg-obsidian/30">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ivory/95 text-ink">
                  <Play className="ml-0.5 h-3.5 w-3.5 fill-ink" />
                </span>
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-brass">Real Celebration Reel</p>
              <p className="font-heading text-xl leading-tight text-ink">Jonathan &amp; Maeann</p>
              <p className="mt-0.5 text-xs text-mutedInk">Coordination · Emcee · Decor →</p>
            </div>
          </motion.button>
        </div>
      </div>

      {/* Portaled Cinema Reel Lightbox */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {filmOpen && (
              <>
                <motion.button
                  type="button"
                  aria-label="Close wedding film"
                  onClick={() => setFilmOpen(false)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-[90] bg-obsidian/90 backdrop-blur-sm"
                />
                <div className="pointer-events-none fixed inset-4 z-[95] grid place-items-center md:inset-10">
                  <motion.div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Jonathan and Maeann wedding highlight film"
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    className="pointer-events-auto relative w-full max-w-4xl border border-champagne/30 bg-obsidian p-3 shadow-2xl sm:p-4"
                  >
                    <div className="mb-3 flex items-center justify-between px-1">
                      <div>
                        <p className="font-heading italic text-2xl text-silk">Jonathan &amp; Maeann</p>
                        <p className="text-xs text-silkMuted">Day-Of Coordination · Wedding Emcee · Decor Setup</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setFilmOpen(false)}
                        aria-label="Close wedding film"
                        className="flex h-11 w-11 items-center justify-center border border-silk/20 text-silk transition-colors hover:border-champagne hover:text-champagne"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>
                    <video
                      src="/images/gallery/jonathan_and_mae.mp4"
                      poster="/images/gallery/jonathan_and_mae_poster.jpg"
                      controls
                      autoPlay
                      playsInline
                      className="max-h-[75vh] w-full bg-black object-contain"
                    />
                  </motion.div>
                </div>
              </>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
