import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  motion,
  useReducedMotion,
  AnimatePresence,
} from 'framer-motion';
import { ArrowUpRight, Flame, Play, Sun, X } from 'lucide-react';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

function HeroPortalDesktop({
  manualMood,
  setManualMood,
  onOpenFilm,
}: {
  manualMood: number;
  setManualMood: (val: number) => void;
  onOpenFilm: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const portalRef = useRef<HTMLDivElement>(null);
  const portalCanvasRef = useRef<HTMLDivElement>(null);
  const gardenZoomRef = useRef<HTMLDivElement>(null);
  const candleRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const archOutlineRef = useRef<HTMLDivElement>(null);
  const leftFlankRef = useRef<HTMLDivElement>(null);
  const rightFlankRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const whisperRef = useRef<HTMLDivElement>(null);
  const manualMoodRef = useRef<number>(manualMood);

  manualMoodRef.current = manualMood;

  const syncPortal = useCallback(() => {
    const outer = portalRef.current;
    if (!outer) return;

    const rect = outer.getBoundingClientRect();
    const travel = Math.max(1, rect.height - window.innerHeight);
    const p = clamp01(-rect.top / travel);

    // Portal expands smoothly from centered arch (0.04) to full-bleed orchard (0.68)
    const tPortal = smoothstep(0.04, 0.68, p);
    const insetTop = lerp(11, 0, tPortal);
    const insetX = lerp(35, 0, tPortal);
    const insetBottom = lerp(13, 0, tPortal);
    const archRadius = lerp(240, 0, tPortal);

    if (portalCanvasRef.current) {
      portalCanvasRef.current.style.clipPath = `inset(${insetTop.toFixed(2)}% ${insetX.toFixed(2)}% ${insetBottom.toFixed(2)}% ${insetX.toFixed(2)}% round ${archRadius.toFixed(1)}px ${archRadius.toFixed(1)}px 0px 0px)`;
    }

    if (archOutlineRef.current) {
      const outlineOpacity = 1 - smoothstep(0.02, 0.2, p);
      archOutlineRef.current.style.opacity = outlineOpacity.toFixed(3);
      archOutlineRef.current.style.visibility = outlineOpacity <= 0.01 ? 'hidden' : 'visible';
    }

    if (gardenZoomRef.current) {
      gardenZoomRef.current.style.transform = prefersReducedMotion
        ? 'none'
        : `scale(${lerp(1.02, 1.12, p).toFixed(4)})`;
    }

    if (candleRef.current) {
      const candleOpacity = Math.max(manualMoodRef.current / 100, smoothstep(0.14, 0.68, p));
      candleRef.current.style.opacity = candleOpacity.toFixed(3);
    }

    if (veilRef.current) {
      const veilOpacity =
        p < 0.78
          ? lerp(0.08, 0.56, smoothstep(0.35, 0.78, p))
          : lerp(0.56, 0.94, smoothstep(0.78, 1.0, p));
      veilRef.current.style.opacity = veilOpacity.toFixed(3);
    }

    const flankFade = 1 - smoothstep(0.02, 0.24, p);
    const flankHidden = flankFade <= 0.01 ? 'hidden' : 'visible';
    const drift = prefersReducedMotion ? 0 : lerp(0, 28, smoothstep(0.02, 0.24, p));

    if (leftFlankRef.current) {
      leftFlankRef.current.style.opacity = flankFade.toFixed(3);
      leftFlankRef.current.style.visibility = flankHidden;
      leftFlankRef.current.style.transform = drift ? `translate3d(-${drift.toFixed(1)}px, 0, 0)` : 'none';
    }

    if (rightFlankRef.current) {
      rightFlankRef.current.style.opacity = flankFade.toFixed(3);
      rightFlankRef.current.style.visibility = flankHidden;
      rightFlankRef.current.style.transform = drift ? `translate3d(${drift.toFixed(1)}px, 0, 0)` : 'none';
    }

    if (controlsRef.current) {
      const ctrlOpacity = 1 - smoothstep(0.02, 0.2, p);
      controlsRef.current.style.opacity = ctrlOpacity.toFixed(3);
      controlsRef.current.style.visibility = ctrlOpacity <= 0.01 ? 'hidden' : 'visible';
    }

    if (whisperRef.current) {
      const whisperOpacity =
        p < 0.88
          ? smoothstep(0.46, 0.66, p)
          : 1 - 0.75 * smoothstep(0.88, 1.0, p);
      const whisperY = prefersReducedMotion ? 0 : lerp(18, 0, smoothstep(0.46, 0.66, p));
      whisperRef.current.style.opacity = whisperOpacity.toFixed(3);
      whisperRef.current.style.visibility = whisperOpacity <= 0.01 ? 'hidden' : 'visible';
      whisperRef.current.style.transform = whisperY ? `translate3d(0, ${whisperY.toFixed(1)}px, 0)` : 'none';
    }
  }, [prefersReducedMotion]);

  useEffect(() => {
    syncPortal();
    let rafId = 0;
    const onScrollOrResize = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(() => {
          rafId = 0;
          syncPortal();
        });
      }
    };

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [syncPortal]);

  useEffect(() => {
    syncPortal();
  }, [manualMood, syncPortal]);

  return (
    <div
      ref={portalRef}
      className="relative h-[215vh] w-full bg-ivory"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-ivory">
        {/* Full-Bleed Orchard Portal Canvas Clipped to Centered Champagne Arch at Rest */}
        <div
          ref={portalCanvasRef}
          style={{ clipPath: 'inset(11% 35% 13% 35% round 240px 240px 0px 0px)' }}
          className="absolute inset-0 z-10 overflow-hidden bg-linen"
        >
          <div
            ref={gardenZoomRef}
            className="relative h-full w-full will-change-transform"
          >
            {/* Base Daylight Orchard Master */}
            <picture className="block h-full w-full">
              <source srcSet="/images/maison-hero-orchard.webp" type="image/webp" />
              <img
                src="/images/maison-hero-orchard.jpg"
                alt="Symmetrical wooden wedding reception table under sunlit Pacific Northwest orchard trees"
                width={1600}
                height={900}
                decoding="async"
                className="h-full w-full object-cover object-center"
              />
            </picture>

            {/* Pixel-Aligned Candlelight Twilight Twin */}
            <div
              ref={candleRef}
              style={{ opacity: manualMood / 100 }}
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <picture className="block h-full w-full">
                <source srcSet="/images/maison-hero-orchard-candlelight.webp" type="image/webp" />
                <img
                  src="/images/maison-hero-orchard-candlelight.jpg"
                  alt=""
                  width={1600}
                  height={900}
                  decoding="async"
                  className="h-full w-full object-cover object-center"
                />
              </picture>
            </div>

            {/* Warm Evening Vignette blending smoothly into Obsidian #tandem below */}
            <div
              ref={veilRef}
              style={{ opacity: 0.08 }}
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-obsidian/35 via-obsidian/45 to-obsidian"
            />
          </div>
        </div>

        {/* Outer Synchronized 1px Champagne Arch Hairline */}
        <div
          ref={archOutlineRef}
          aria-hidden="true"
          style={{
            left: '34.3%',
            right: '34.3%',
            top: '9.8%',
            bottom: '11.8%',
          }}
          className="pointer-events-none absolute z-10 maison-arch border border-brass/45"
        />

        {/* Monumental Flanking Editorial Stage (Fades cleanly before portal expands) */}
        <div className="relative z-20 mx-auto grid h-full max-w-[1440px] grid-cols-12 items-center px-8 xl:px-14 pointer-events-none">
          {/* Left Flank: Primary Positioning & CTAs */}
          <div
            ref={leftFlankRef}
            className="pointer-events-auto col-span-4 pr-6 xl:pr-10"
          >
            <p className="mb-5 inline-flex items-center gap-2.5 border border-brass/35 bg-linen/80 px-3.5 py-1.5 text-xs font-medium tracking-wide text-brass">
              <span className="h-1.5 w-1.5 rounded-full bg-brass" />
              Vancouver &amp; Lower Mainland · Booking 2027 / 2028
            </p>

            <h1 className="font-heading text-[clamp(2.5rem,3.6vw,4.35rem)] font-normal leading-[0.95] tracking-[-0.025em] text-ink">
              <span className="block">Beautiful</span>
              <span className="block">Events,</span>
              <span className="sr-only">Effortlessly Planned.</span>
            </h1>

            <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-mutedInk xl:text-base">
              Bespoke wedding planning, day-of coordination, broadcast-poised hosting, and decor styling by sister tandem Nina &amp; Char.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#quote"
                data-cursor="Reserve"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 bg-obsidian px-6 py-3 text-sm font-medium text-silk transition-colors hover:bg-velvet"
              >
                Reserve Your Date
                <ArrowUpRight className="h-4 w-4" />
              </a>

              <button
                type="button"
                onClick={onOpenFilm}
                data-cursor="Play Film"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 border border-brass/45 bg-ivory/80 px-5 py-3 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-linen"
              >
                <Play className="h-3.5 w-3.5 fill-brass text-brass" />
                Watch Film
              </button>
            </div>
          </div>

          {/* Center Spacer + Daylight <-> Candlelight Atmospheric Dimmer Below Arch */}
          <div
            ref={controlsRef}
            className="pointer-events-none col-span-4 flex h-full flex-col items-center justify-end pb-5"
          >
            <div className="pointer-events-auto flex items-center gap-3 border border-brass/30 bg-ivory/92 px-4 py-2 backdrop-blur-sm">
              <button
                type="button"
                onClick={() => setManualMood(0)}
                className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors ${
                  manualMood < 50 ? 'text-ink' : 'text-mutedInk hover:text-ink'
                }`}
              >
                <Sun className="h-3.5 w-3.5 text-brass" />
                Daylight
              </button>

              <input
                type="range"
                min={0}
                max={100}
                value={manualMood}
                onChange={(e) => setManualMood(Number(e.target.value))}
                aria-label="Dim orchard lighting from daylight to candlelight"
                className="maison-dimmer-range w-24 xl:w-28"
              />

              <button
                type="button"
                onClick={() => setManualMood(100)}
                className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors ${
                  manualMood >= 50 ? 'text-brass' : 'text-mutedInk hover:text-ink'
                }`}
              >
                <Flame className="h-3.5 w-3.5 text-brass" />
                Candlelight
              </button>
            </div>
          </div>

          {/* Right Flank: Italic Continuation + Real Film Reel + Scroll Cue */}
          <div
            ref={rightFlankRef}
            className="pointer-events-auto col-span-4 pl-6 xl:pl-10"
          >
            <p
              aria-hidden="true"
              className="font-heading text-[clamp(2.5rem,3.6vw,4.35rem)] italic font-normal leading-[0.95] tracking-[-0.025em] text-brass"
            >
              <span className="block">Effortlessly</span>
              <span className="block">Planned.</span>
            </p>

            {/* Minimal Floating Film Strip */}
            <button
              type="button"
              onClick={onOpenFilm}
              data-cursor="Play Film"
              aria-label="Play Jonathan and Maeann wedding highlight reel"
              className="group mt-7 flex w-full max-w-xs items-center gap-3.5 border-y border-ink/15 py-3.5 text-left transition-colors hover:border-brass"
            >
              <div className="relative h-14 w-20 shrink-0 overflow-hidden bg-obsidian">
                <img
                  src="/images/gallery/jonathan_and_mae_poster.jpg"
                  alt="Jonathan and Maeann wedding highlight reel still"
                  width={320}
                  height={240}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-obsidian/25">
                  <Play className="h-3.5 w-3.5 fill-ivory text-ivory" />
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-brass">Real Celebration Reel</p>
                <p className="font-heading text-xl leading-tight text-ink">Jonathan &amp; Maeann</p>
                <p className="text-xs text-mutedInk">Coordination · Emcee · Decor →</p>
              </div>
            </button>

            <div className="mt-5 grid grid-cols-3 gap-3 text-left">
              <div>
                <p className="font-heading text-xl text-ink tabular-figures">2-in-1</p>
                <p className="text-xs text-mutedInk">Sister tandem</p>
              </div>
              <div>
                <p className="font-heading text-xl text-ink tabular-figures">5.0 ★</p>
                <p className="text-xs text-mutedInk">Couple reviews</p>
              </div>
              <div>
                <p className="font-heading text-xl text-ink tabular-figures">24–48h</p>
                <p className="text-xs text-mutedInk">Direct reply</p>
              </div>
            </div>

            <p className="mt-7 text-[11px] font-medium tracking-[0.18em] text-brass uppercase">
              Scroll to step inside the orchard ↓
            </p>
          </div>
        </div>

        {/* Inside-the-Garden Editorial Whisper (Visible as Arch Opens Full-Bleed) */}
        <div
          ref={whisperRef}
          data-testid="garden-whisper"
          style={{ opacity: 0, visibility: 'hidden' }}
          className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-8 text-center"
        >
          <p className="mb-3 text-xs font-medium tracking-[0.24em] text-champagne uppercase">
            The C&amp;N Standard
          </p>
          <p className="max-w-2xl font-heading text-4xl italic leading-tight text-silk drop-shadow-md xl:text-6xl">
            You live every unrepeatable moment. We quietly hold the room.
          </p>
        </div>
      </div>
    </div>
  );
}

function HeroMobile({
  manualMood,
  setManualMood,
  onOpenFilm,
}: {
  manualMood: number;
  setManualMood: (val: number) => void;
  onOpenFilm: () => void;
}) {
  return (
    <div className="mx-auto max-w-2xl px-5 pt-24 pb-14 sm:px-8 sm:pt-28">
      <p className="mb-4 inline-flex items-center gap-2 border border-brass/35 bg-linen/75 px-3.5 py-1.5 text-xs font-medium tracking-wide text-brass">
        <span className="h-1.5 w-1.5 rounded-full bg-brass" />
        Vancouver &amp; Lower Mainland · Booking 2027 / 2028
      </p>

      <h1 className="font-heading text-[2.85rem] font-normal leading-[0.95] tracking-[-0.025em] text-ink sm:text-[3.75rem]">
        <span className="block">Beautiful Events,</span>
        <span className="block italic text-brass">Effortlessly</span>
        <span className="block">Planned.</span>
      </h1>

      <p className="mt-5 text-base leading-relaxed text-mutedInk">
        Bespoke wedding planning, day-of coordination, broadcast-poised emcee hosting, and editorial decor styling by Vancouver sister tandem Nina and Char.
      </p>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <a
          href="#quote"
          className="inline-flex min-h-[48px] items-center justify-center gap-2 bg-obsidian px-6 py-3.5 text-sm font-medium text-silk transition-colors hover:bg-velvet"
        >
          Reserve Your Date
          <ArrowUpRight className="h-4 w-4" />
        </a>

        <button
          type="button"
          onClick={onOpenFilm}
          className="inline-flex min-h-[48px] items-center justify-center gap-2.5 border border-brass/45 bg-transparent px-6 py-3.5 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-linen/70"
        >
          <Play className="h-3.5 w-3.5 fill-brass text-brass" />
          Watch Real Wedding Film
        </button>
      </div>

      {/* Centered Champagne Archway + Daylight/Candlelight Interactive Dimmer */}
      <div className="mt-9">
        <div className="relative mx-auto max-w-md maison-arch border border-brass/40 p-2.5">
          <div className="relative aspect-[4/5] w-full overflow-hidden maison-arch bg-linen">
            <picture className="block h-full w-full">
              <source srcSet="/images/maison-hero-orchard.webp" type="image/webp" />
              <img
                src="/images/maison-hero-orchard.jpg"
                alt="Sunlit Pacific Northwest orchard long-table wedding reception"
                width={1600}
                height={900}
                decoding="async"
                className="h-full w-full object-cover object-center"
              />
            </picture>
            <div
              style={{ opacity: manualMood / 100 }}
              className="pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-300"
            >
              <picture className="block h-full w-full">
                <source srcSet="/images/maison-hero-orchard-candlelight.webp" type="image/webp" />
                <img
                  src="/images/maison-hero-orchard-candlelight.jpg"
                  alt=""
                  width={1600}
                  height={900}
                  decoding="async"
                  className="h-full w-full object-cover object-center"
                />
              </picture>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-4 flex max-w-md items-center justify-between gap-2 border border-ink/15 bg-linen/60 px-3 py-2">
          <button
            type="button"
            onClick={() => setManualMood(0)}
            className={`inline-flex min-h-[44px] items-center gap-1.5 px-2 text-xs font-medium ${
              manualMood < 50 ? 'text-ink' : 'text-mutedInk'
            }`}
          >
            <Sun className="h-3.5 w-3.5 text-brass" />
            Daylight
          </button>

          <input
            type="range"
            min={0}
            max={100}
            value={manualMood}
            onChange={(e) => setManualMood(Number(e.target.value))}
            aria-label="Dim orchard lighting from daylight to candlelight"
            className="maison-dimmer-range w-28"
          />

          <button
            type="button"
            onClick={() => setManualMood(100)}
            className={`inline-flex min-h-[44px] items-center gap-1.5 px-2 text-xs font-medium ${
              manualMood >= 50 ? 'text-brass' : 'text-mutedInk'
            }`}
          >
            <Flame className="h-3.5 w-3.5 text-brass" />
            Candlelight
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-4 border-t border-ink/10 pt-6">
        <div>
          <p className="font-heading text-2xl text-ink tabular-figures">2-in-1</p>
          <p className="mt-0.5 text-xs text-mutedInk">Planner &amp; Host tandem</p>
        </div>
        <div>
          <p className="font-heading text-2xl text-ink tabular-figures">5.0 ★</p>
          <p className="mt-0.5 text-xs text-mutedInk">Couple reviews</p>
        </div>
        <div>
          <p className="font-heading text-2xl text-ink tabular-figures">24–48h</p>
          <p className="mt-0.5 text-xs text-mutedInk">Proposal reply</p>
        </div>
      </div>
    </div>
  );
}

export function Hero() {
  const [filmOpen, setFilmOpen] = useState(false);
  const [manualMood, setManualMood] = useState(0);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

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
    <section id="home" className="relative bg-ivory text-ink">
      {isDesktop ? (
        <HeroPortalDesktop
          manualMood={manualMood}
          setManualMood={setManualMood}
          onOpenFilm={() => setFilmOpen(true)}
        />
      ) : (
        <HeroMobile
          manualMood={manualMood}
          setManualMood={setManualMood}
          onOpenFilm={() => setFilmOpen(true)}
        />
      )}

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
