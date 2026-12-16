import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Play, X } from 'lucide-react';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

function HeroPortalDesktop({ onOpenFilm }: { onOpenFilm: () => void }) {
  const prefersReducedMotion = useReducedMotion();
  const runwayRef = useRef<HTMLDivElement>(null);
  const apertureRef = useRef<HTMLDivElement>(null);
  const layerStageRef = useRef<HTMLDivElement>(null);
  const sceneZoomRef = useRef<HTMLDivElement>(null);
  const candleRef = useRef<HTMLDivElement>(null);
  const midLeftRef = useRef<HTMLImageElement>(null);
  const midRightRef = useRef<HTMLImageElement>(null);
  const nearLeftRef = useRef<HTMLImageElement>(null);
  const nearRightRef = useRef<HTMLImageElement>(null);
  const coverScrimRef = useRef<HTMLDivElement>(null);
  const coverCopyRef = useRef<HTMLDivElement>(null);
  const duskVeilRef = useRef<HTMLDivElement>(null);
  const statementRef = useRef<HTMLDivElement>(null);

  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const syncPortal = useCallback(() => {
    const outer = runwayRef.current;
    if (!outer) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const rect = outer.getBoundingClientRect();
    const travel = Math.max(1, rect.height - vh);
    const p = clamp01(-rect.top / travel);

    // 1. Panoramic Gallery Passe-Partout Aperture opens seamlessly edge-to-edge
    const tAperture = smoothstep(0.02, 0.56, p);
    const padTop = lerp(78, 0, tAperture);
    const padX = lerp(Math.min(44, vw * 0.03), 0, tAperture);
    const padBottom = lerp(28, 0, tAperture);
    const radius = lerp(20, 0, tAperture);

    const curW = vw - padX * 2;
    const curH = vh - padTop - padBottom;

    if (apertureRef.current) {
      apertureRef.current.style.top = `${padTop.toFixed(1)}px`;
      apertureRef.current.style.left = `${padX.toFixed(1)}px`;
      apertureRef.current.style.width = `${curW.toFixed(1)}px`;
      apertureRef.current.style.height = `${curH.toFixed(1)}px`;
      apertureRef.current.style.borderRadius = `${radius.toFixed(1)}px`;
    }

    // 2. Shared 16:9 cover stage inside aperture keeping all 3 planes pixel-locked
    if (layerStageRef.current) {
      const stageW = Math.max(curW, (curH * 16) / 9) * 1.03;
      const stageH = (stageW * 9) / 16;
      layerStageRef.current.style.width = `${stageW.toFixed(1)}px`;
      layerStageRef.current.style.height = `${stageH.toFixed(1)}px`;
    }

    // Subtle opposing pointer parallax at rest
    const pointerStrength = prefersReducedMotion ? 0 : 1 - smoothstep(0.0, 0.32, p);
    const mx = pointerRef.current.x * pointerStrength;
    const my = pointerRef.current.y * pointerStrength;

    // 3. Cover title & bottom action pair lift out smoothly as flight begins
    const coverFade = 1 - smoothstep(0.01, 0.24, p);
    const coverShift = prefersReducedMotion ? 0 : lerp(0, -34, smoothstep(0.01, 0.24, p));
    if (coverCopyRef.current) {
      coverCopyRef.current.style.opacity = coverFade.toFixed(3);
      coverCopyRef.current.style.visibility = coverFade <= 0.01 ? 'hidden' : 'visible';
      coverCopyRef.current.style.transform = coverShift ? `translate3d(0, ${coverShift.toFixed(1)}px, 0)` : 'none';
    }
    if (coverScrimRef.current) {
      coverScrimRef.current.style.opacity = coverFade.toFixed(3);
    }

    // 4. Automatic Daylight -> Candlelight Twilight warming during flight
    const candle = smoothstep(0.12, 0.54, p);
    if (candleRef.current) {
      candleRef.current.style.opacity = candle.toFixed(3);
    }

    // 5. z-scene (Orchard Banquet Table): smooth aerial dolly-in
    if (sceneZoomRef.current) {
      const sceneScale = prefersReducedMotion ? 1.02 : lerp(1.02, 1.16, p);
      const tx = mx * 6;
      const ty = my * 4;
      sceneZoomRef.current.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${sceneScale.toFixed(4)})`;
    }

    // 6. z-mid (Twin White-Rose Ceremony Pillars): glide wide past both shoulders
    const tMid = smoothstep(0.04, 0.66, p);
    const midOpacity = 1 - smoothstep(0.46, 0.70, p);
    const midBright = lerp(1, 0.72, candle);
    const midScale = 1 + tMid * 0.56;
    const midX = tMid * 24;
    const midY = tMid * 4;
    const midFilter = midOpacity <= 0.01 ? 'none' : midBright < 0.995 ? `brightness(${midBright.toFixed(2)})` : 'none';

    if (midLeftRef.current) {
      midLeftRef.current.style.opacity = midOpacity.toFixed(3);
      midLeftRef.current.style.visibility = midOpacity <= 0.01 ? 'hidden' : 'visible';
      midLeftRef.current.style.transform = `translate3d(${(-midX - mx * 1.4).toFixed(2)}%, ${(midY - my * 0.8).toFixed(2)}%, 0) scale(${midScale.toFixed(4)})`;
      midLeftRef.current.style.filter = midFilter;
    }

    if (midRightRef.current) {
      midRightRef.current.style.opacity = midOpacity.toFixed(3);
      midRightRef.current.style.visibility = midOpacity <= 0.01 ? 'hidden' : 'visible';
      midRightRef.current.style.transform = `translate3d(${(midX - mx * 1.4).toFixed(2)}%, ${(midY - my * 0.8).toFixed(2)}%, 0) scale(${midScale.toFixed(4)})`;
      midRightRef.current.style.filter = midFilter;
    }

    // 7. z-near (Overhanging Orchard Boughs): sweep rapidly past the camera lens
    const tNear = smoothstep(0.02, 0.54, p);
    const nearOpacity = 1 - smoothstep(0.32, 0.56, p);
    const nearBright = lerp(1, 0.68, candle);
    const nearBlur = prefersReducedMotion ? 0 : tNear * 2.8;
    const nearScale = 1 + tNear * 0.88;
    const nearX = tNear * 28;
    const nearY = tNear * 22;
    const nearFilter =
      nearOpacity <= 0.01
        ? 'none'
        : nearBlur > 0.15
          ? `brightness(${nearBright.toFixed(2)}) blur(${nearBlur.toFixed(1)}px)`
          : nearBright < 0.995
            ? `brightness(${nearBright.toFixed(2)})`
            : 'none';

    if (nearLeftRef.current) {
      nearLeftRef.current.style.opacity = nearOpacity.toFixed(3);
      nearLeftRef.current.style.visibility = nearOpacity <= 0.01 ? 'hidden' : 'visible';
      nearLeftRef.current.style.transform = `translate3d(${(-nearX - mx * 2.4).toFixed(2)}%, ${(-nearY - my * 1.6).toFixed(2)}%, 0) scale(${nearScale.toFixed(4)})`;
      nearLeftRef.current.style.filter = nearFilter;
    }

    if (nearRightRef.current) {
      nearRightRef.current.style.opacity = nearOpacity.toFixed(3);
      nearRightRef.current.style.visibility = nearOpacity <= 0.01 ? 'hidden' : 'visible';
      nearRightRef.current.style.transform = `translate3d(${(nearX - mx * 2.4).toFixed(2)}%, ${(-nearY - my * 1.6).toFixed(2)}%, 0) scale(${nearScale.toFixed(4)})`;
      nearRightRef.current.style.filter = nearFilter;
    }

    // 8. Evening dusk scrim & calm inside-the-orchard statement
    if (duskVeilRef.current) {
      const veilOpacity = lerp(0.0, 0.58, smoothstep(0.34, 0.64, p));
      duskVeilRef.current.style.opacity = veilOpacity.toFixed(3);
    }

    if (statementRef.current) {
      const stmtOpacity =
        p < 0.86
          ? smoothstep(0.50, 0.66, p)
          : 1 - smoothstep(0.86, 0.98, p);
      const stmtY = prefersReducedMotion ? 0 : lerp(18, 0, smoothstep(0.50, 0.66, p));
      statementRef.current.style.opacity = stmtOpacity.toFixed(3);
      statementRef.current.style.visibility = stmtOpacity <= 0.01 ? 'hidden' : 'visible';
      statementRef.current.style.transform = stmtY ? `translate3d(0, ${stmtY.toFixed(1)}px, 0)` : 'none';
    }
  }, [prefersReducedMotion]);

  useEffect(() => {
    syncPortal();

    let rafId = 0;
    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(() => {
          rafId = 0;
          syncPortal();
        });
      }
    };

    const onResize = () => syncPortal();

    const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)').matches;
    const onPointerMove = (e: PointerEvent) => {
      if (!finePointer || prefersReducedMotion) return;
      pointerRef.current = {
        x: (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2,
        y: (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2,
      };
      schedule();
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [syncPortal, prefersReducedMotion]);

  return (
    <div ref={runwayRef} className="relative h-[235vh] w-full bg-alabaster">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-alabaster">
        {/* Panoramic Architectural Passe-Partout Aperture */}
        <div
          ref={apertureRef}
          style={{ top: '78px', left: '40px', width: 'calc(100% - 80px)', height: 'calc(100% - 106px)', borderRadius: '20px' }}
          className="absolute z-10 overflow-hidden bg-obsidian shadow-[0_24px_70px_rgba(27,23,20,0.12)]"
        >
          {/* Shared 16:9 Multi-Plane Optical Stage */}
          <div
            ref={layerStageRef}
            className="absolute top-1/2 left-1/2 h-full w-full -translate-x-1/2 -translate-y-1/2"
          >
            {/* Plane 3 (z-scene): Orchard Banquet Table Daylight -> Candlelight */}
            <div ref={sceneZoomRef} className="relative h-full w-full will-change-transform">
              <picture className="block h-full w-full">
                <source srcSet="/images/maison-hero-orchard.webp" type="image/webp" />
                <img
                  src="/images/maison-hero-orchard.jpg"
                  alt="Long wooden wedding reception table under sunlit Pacific Northwest orchard trees"
                  width={1600}
                  height={900}
                  className="h-full w-full object-cover object-center"
                />
              </picture>

              <div
                ref={candleRef}
                style={{ opacity: 0 }}
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <picture className="block h-full w-full">
                  <source srcSet="/images/maison-hero-orchard-candlelight.webp" type="image/webp" />
                  <img
                    src="/images/maison-hero-orchard-candlelight.jpg"
                    alt=""
                    width={1600}
                    height={900}
                    className="h-full w-full object-cover object-center"
                  />
                </picture>
              </div>
            </div>

            {/* Plane 2 (z-mid): Twin White-Rose Garden Ceremony Pillars */}
            <img
              ref={midLeftRef}
              src="/images/atelier-mid-left.webp"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 h-full w-1/2 origin-left object-fill will-change-transform"
            />
            <img
              ref={midRightRef}
              src="/images/atelier-mid-right.webp"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 h-full w-1/2 origin-right object-fill will-change-transform"
            />

            {/* Plane 1 (z-near): Close Overhanging Orchard Foliage (Bird-Glide POV) */}
            <img
              ref={nearLeftRef}
              src="/images/atelier-near-left.webp"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 h-full w-1/2 origin-top-left object-fill will-change-transform"
            />
            <img
              ref={nearRightRef}
              src="/images/atelier-near-right.webp"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 h-full w-1/2 origin-top-right object-fill will-change-transform"
            />
          </div>

          {/* Feathered Optical Cover Gradient for Crisp White Display Contrast at p=0 */}
          <div
            ref={coverScrimRef}
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-obsidian/55 via-obsidian/22 to-obsidian/65"
          />

          {/* Ultra-Minimal Cover Title & Bottom Action Pair (13 Words Total) */}
          <div
            ref={coverCopyRef}
            className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-between px-8 py-12 text-center xl:py-16"
          >
            <div className="mt-4 flex flex-col items-center xl:mt-8">
              <h1 className="font-heading text-[clamp(3rem,min(5.4vw,7.4vh),5.4rem)] font-normal leading-[0.98] tracking-[-0.02em] text-silk drop-shadow-[0_4px_24px_rgba(19,16,14,0.45)]">
                <span className="block">Beautiful Events,</span>
                <span className="block italic text-silk">Effortlessly Planned.</span>
              </h1>

              <p className="mt-4 text-xs font-medium tracking-[0.2em] text-silk/90 uppercase drop-shadow-sm">
                Vancouver · Planning, Coordination &amp; Emcee
              </p>
            </div>

            <div className="pointer-events-auto flex items-center gap-3">
              <a
                href="#quote"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-alabaster px-7 py-3 text-sm font-medium text-espresso shadow-lg transition-colors hover:bg-champagne hover:text-obsidian"
              >
                Reserve Your Date
                <ArrowUpRight className="h-4 w-4" />
              </a>

              <button
                type="button"
                onClick={onOpenFilm}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-silk/45 bg-obsidian/35 px-6 py-3 text-sm font-medium text-silk backdrop-blur-sm transition-colors hover:border-silk hover:bg-obsidian/55"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                Watch Film
              </button>
            </div>
          </div>

          {/* Evening Dusk Scrim for Inside-the-Orchard Sentiment */}
          <div
            ref={duskVeilRef}
            style={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-obsidian/40 via-obsidian/35 to-obsidian/65"
          />

          {/* Centered Sentiment Revealed Once Inside the Candlelit Orchard */}
          <div
            ref={statementRef}
            data-testid="garden-statement"
            style={{ opacity: 0, visibility: 'hidden' }}
            className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-8 text-center"
          >
            <div
              className="rounded-full px-10 py-8"
              style={{
                background: 'radial-gradient(closest-side, rgba(19,16,14,0.68), rgba(19,16,14,0.28) 65%, transparent)',
              }}
            >
              <p className="max-w-2xl font-heading text-4xl font-normal italic leading-[1.12] text-silk drop-shadow-md xl:text-6xl">
                You live every moment.
                <span className="mt-1.5 block not-italic text-silk">We hold the room.</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function HeroMobile({ onOpenFilm }: { onOpenFilm: () => void }) {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-20 pb-10 sm:px-6 sm:pt-24">
      {/* Tall Architectural Cinema Window */}
      <div className="relative overflow-hidden rounded-2xl bg-obsidian shadow-[0_20px_50px_rgba(27,23,20,0.14)]">
        <div className="relative aspect-[4/5] w-full overflow-hidden">
          <picture className="block h-full w-full">
            <source srcSet="/images/maison-hero-orchard.webp" type="image/webp" />
            <img
              src="/images/maison-hero-orchard.jpg"
              alt="Long wooden wedding reception table under sunlit Pacific Northwest orchard trees"
              width={1600}
              height={900}
              className="h-full w-full object-cover object-center"
            />
          </picture>

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-obsidian/65 via-obsidian/20 to-obsidian/65" />

          <div className="absolute inset-0 flex flex-col items-center justify-between px-5 py-8 text-center">
            <div className="mt-2">
              <h1 className="font-heading text-[2.65rem] font-normal leading-[0.98] tracking-[-0.02em] text-silk drop-shadow-md sm:text-5xl">
                <span className="block">Beautiful Events,</span>
                <span className="block italic">Effortlessly Planned.</span>
              </h1>
              <p className="mt-3 text-xs font-medium tracking-[0.16em] text-silk/90 uppercase">
                Vancouver · 2027 &amp; 2028
              </p>
            </div>

            <p className="text-xs font-medium tracking-[0.14em] text-silk/85 uppercase">
              Planning · Coordination · Emcee
            </p>
          </div>
        </div>
      </div>

      {/* Clean Minimal Action Pair Below Frame */}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <a
          href="#quote"
          className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-espresso px-6 py-3 text-sm font-medium text-silk transition-colors hover:bg-espressoSoft"
        >
          Reserve Your Date
          <ArrowUpRight className="h-4 w-4" />
        </a>

        <button
          type="button"
          onClick={onOpenFilm}
          className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full border border-ink/20 bg-alabaster px-6 py-3 text-sm font-medium text-ink transition-colors hover:border-espresso"
        >
          <Play className="h-3.5 w-3.5 fill-espresso text-espresso" />
          Watch Real Film
        </button>
      </div>
    </div>
  );
}

export function Hero() {
  const [filmOpen, setFilmOpen] = useState(false);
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
    <section id="home" className="relative bg-alabaster text-ink">
      {isDesktop ? (
        <HeroPortalDesktop onOpenFilm={() => setFilmOpen(true)} />
      ) : (
        <HeroMobile onOpenFilm={() => setFilmOpen(true)} />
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
                    className="pointer-events-auto relative w-full max-w-4xl overflow-hidden rounded-lg border border-champagne/25 bg-obsidian p-3 shadow-2xl sm:p-4"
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
                        className="flex h-11 w-11 items-center justify-center rounded-full border border-silk/20 text-silk transition-colors hover:border-champagne hover:text-champagne"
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
