import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';

const TOTAL_FRAMES = 36;
const frameUrl = (index: number) =>
  `/images/hero-frames/frame-${String(index + 1).padStart(3, '0')}.webp`;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

interface HeroProps {
  onOpenInquiry: () => void;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasW: number,
  canvasH: number
) {
  const imgW = img.naturalWidth || 1920;
  const imgH = img.naturalHeight || 1080;
  const imgRatio = imgW / imgH;
  const canvasRatio = canvasW / canvasH;

  let drawW = canvasW;
  let drawH = canvasH;
  let offsetX = 0;
  let offsetY = 0;

  if (canvasRatio > imgRatio) {
    drawW = canvasW;
    drawH = canvasW / imgRatio;
    offsetY = (canvasH - drawH) * 0.5;
  } else {
    drawH = canvasH;
    drawW = canvasH * imgRatio;
    offsetX = (canvasW - drawW) * 0.5;
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

function HeroPortalDesktop({ onOpenInquiry }: HeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const runwayRef = useRef<HTMLDivElement>(null);
  const apertureRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const posterImgRef = useRef<HTMLImageElement>(null);
  const coverScrimRef = useRef<HTMLDivElement>(null);
  const coverCopyRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLParagraphElement>(null);
  const duskVeilRef = useRef<HTMLDivElement>(null);
  const statementRef = useRef<HTMLDivElement>(null);

  const framesRef = useRef<(HTMLImageElement | null)[]>(
    Array.from({ length: TOTAL_FRAMES }, () => null)
  );
  const preloadStartedRef = useRef(false);
  const targetProgressRef = useRef(0);
  const displayProgressRef = useRef(0);
  const lastDrawnFrameRef = useRef(-1);
  const rafRef = useRef(0);

  const getNearestLoadedFrame = useCallback((targetIdx: number): { img: HTMLImageElement; idx: number } | null => {
    const frames = framesRef.current;
    if (frames[targetIdx]) return { img: frames[targetIdx]!, idx: targetIdx };
    for (let d = 1; d < TOTAL_FRAMES; d++) {
      if (targetIdx - d >= 0 && frames[targetIdx - d]) return { img: frames[targetIdx - d]!, idx: targetIdx - d };
      if (targetIdx + d < TOTAL_FRAMES && frames[targetIdx + d]) return { img: frames[targetIdx + d]!, idx: targetIdx + d };
    }
    return null;
  }, []);

  const paintFrame = useCallback(
    (frameIdx: number, force = false) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const match = getNearestLoadedFrame(frameIdx);
      if (!match) return;
      if (!force && match.idx === lastDrawnFrameRef.current) return;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;
      drawCoverImage(ctx, match.img, canvas.width, canvas.height);
      lastDrawnFrameRef.current = match.idx;
    },
    [getNearestLoadedFrame]
  );

  const applyVisualState = useCallback(
    (p: number, forcePaint = false) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      // 1. Panoramic Gallery Passe-Partout opens cleanly to full-bleed 100vw
      const tAperture = smoothstep(0.01, 0.40, p);
      const padTop = lerp(78, 0, tAperture);
      const padX = lerp(Math.min(44, vw * 0.03), 0, tAperture);
      const padBottom = lerp(28, 0, tAperture);
      const radius = lerp(20, 0, tAperture);

      if (apertureRef.current) {
        apertureRef.current.style.top = `${padTop.toFixed(1)}px`;
        apertureRef.current.style.left = `${padX.toFixed(1)}px`;
        apertureRef.current.style.width = `${(vw - padX * 2).toFixed(1)}px`;
        apertureRef.current.style.height = `${(vh - padTop - padBottom).toFixed(1)}px`;
        apertureRef.current.style.borderRadius = `${radius.toFixed(1)}px`;
      }

      // 2. Scrub Google Flow 3D Camera Flight (Frames 0 -> 35 across p = 0.0 -> 0.80)
      const videoProgress = smoothstep(0.0, 0.80, p);
      const frameIdx = Math.min(
        TOTAL_FRAMES - 1,
        Math.max(0, Math.round(videoProgress * (TOTAL_FRAMES - 1)))
      );
      paintFrame(frameIdx, forcePaint);

      // 3. Minimal Cover Title & Single CTA lift out smoothly as flight begins
      const coverFade = 1 - smoothstep(0.01, 0.22, p);
      const coverShift = prefersReducedMotion ? 0 : lerp(0, -30, smoothstep(0.01, 0.22, p));
      if (coverCopyRef.current) {
        coverCopyRef.current.style.opacity = coverFade.toFixed(3);
        coverCopyRef.current.style.visibility = coverFade <= 0.01 ? 'hidden' : 'visible';
        coverCopyRef.current.style.transform = coverShift
          ? `translate3d(0, ${coverShift.toFixed(1)}px, 0)`
          : 'none';
      }
      if (coverScrimRef.current) {
        coverScrimRef.current.style.opacity = coverFade.toFixed(3);
      }
      if (scrollHintRef.current) {
        const hintFade = 1 - smoothstep(0.0, 0.08, p);
        scrollHintRef.current.style.opacity = hintFade.toFixed(3);
      }

      // 4. Dusk Scrim & Calm Inside-the-Conservatory Sentiment
      if (duskVeilRef.current) {
        const veilOpacity = lerp(0.0, 0.48, smoothstep(0.54, 0.78, p));
        duskVeilRef.current.style.opacity = veilOpacity.toFixed(3);
      }

      if (statementRef.current) {
        const stmtOpacity =
          p < 0.90 ? smoothstep(0.64, 0.78, p) : 1 - smoothstep(0.90, 0.99, p);
        const stmtY = prefersReducedMotion ? 0 : lerp(16, 0, smoothstep(0.64, 0.78, p));
        statementRef.current.style.opacity = stmtOpacity.toFixed(3);
        statementRef.current.style.visibility = stmtOpacity <= 0.01 ? 'hidden' : 'visible';
        statementRef.current.style.transform = stmtY
          ? `translate3d(0, ${stmtY.toFixed(1)}px, 0)`
          : 'none';
      }
    },
    [paintFrame, prefersReducedMotion]
  );

  // Lazy-on-interaction strided preloader: initial open downloads ONLY Frame 1 (~218 KB).
  // Remaining 35 frames stream progressively the instant the visitor scrolls, moves pointer, or touches.
  useEffect(() => {
    let cancelled = false;

    const startPreload = () => {
      if (preloadStartedRef.current || cancelled) return;
      preloadStartedRef.current = true;

      const queued = new Set<number>([0]);
      const order: number[] = [];

      const push = (idx: number) => {
        if (idx >= 0 && idx < TOTAL_FRAMES && !queued.has(idx)) {
          queued.add(idx);
          order.push(idx);
        }
      };

      push(TOTAL_FRAMES - 1);
      for (let i = 4; i < TOTAL_FRAMES; i += 4) push(i);
      for (let i = 2; i < TOTAL_FRAMES; i += 4) push(i);
      for (let i = 1; i < TOTAL_FRAMES; i += 2) push(i);

      let cursor = 0;
      const workers = 6;

      const loadNext = () => {
        if (cancelled || cursor >= order.length) return;
        const idx = order[cursor++];
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          if (cancelled) return;
          const commit = () => {
            if (cancelled) return;
            framesRef.current[idx] = img;
            const activeVideoP = smoothstep(0.0, 0.80, displayProgressRef.current);
            const activeIdx = Math.round(activeVideoP * (TOTAL_FRAMES - 1));
            paintFrame(activeIdx);
            loadNext();
          };
          if (typeof img.decode === 'function') {
            img.decode().then(commit, commit);
          } else {
            commit();
          }
        };
        img.onerror = () => {
          if (!cancelled) loadNext();
        };
        img.src = frameUrl(idx);
      };

      for (let w = 0; w < workers; w++) loadNext();
    };

    // Seed Frame 0 immediately from the poster <img> if already decoded
    if (posterImgRef.current?.complete && posterImgRef.current.naturalWidth > 0) {
      framesRef.current[0] = posterImgRef.current;
      paintFrame(0, true);
    }

    if (window.scrollY > 4) {
      startPreload();
    }

    const onTrigger = () => startPreload();
    window.addEventListener('scroll', onTrigger, { passive: true, once: true });
    window.addEventListener('wheel', onTrigger, { passive: true, once: true });
    window.addEventListener('touchstart', onTrigger, { passive: true, once: true });
    window.addEventListener('pointermove', onTrigger, { passive: true, once: true });
    window.addEventListener('keydown', onTrigger, { passive: true, once: true });

    return () => {
      cancelled = true;
      window.removeEventListener('scroll', onTrigger);
      window.removeEventListener('wheel', onTrigger);
      window.removeEventListener('touchstart', onTrigger);
      window.removeEventListener('pointermove', onTrigger);
      window.removeEventListener('keydown', onTrigger);
    };
  }, [paintFrame]);

  // Size canvas buffer once on mount & resize (never during scroll for 60fps zero-reallocation)
  useEffect(() => {
    const syncCanvasSize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(window.innerWidth * dpr));
      const h = Math.max(1, Math.round(window.innerHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      applyVisualState(displayProgressRef.current, true);
    };

    const readScrollTarget = () => {
      const outer = runwayRef.current;
      if (!outer) return 0;
      const rect = outer.getBoundingClientRect();
      const travel = Math.max(1, rect.height - window.innerHeight);
      return clamp01(-rect.top / travel);
    };

    const tick = () => {
      rafRef.current = 0;
      const target = targetProgressRef.current;
      const cur = displayProgressRef.current;
      const diff = target - cur;

      if (Math.abs(diff) < 0.0006 || Math.abs(diff) > 0.45) {
        displayProgressRef.current = target;
        applyVisualState(target);
        return;
      }

      const next = cur + diff * 0.22;
      displayProgressRef.current = next;
      applyVisualState(next);
      rafRef.current = window.requestAnimationFrame(tick);
    };

    const schedule = () => {
      targetProgressRef.current = readScrollTarget();
      if (!rafRef.current) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    syncCanvasSize();
    const initialP = readScrollTarget();
    targetProgressRef.current = initialP;
    displayProgressRef.current = initialP;
    applyVisualState(initialP, true);

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', syncCanvasSize, { passive: true });

    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', syncCanvasSize);
    };
  }, [applyVisualState]);

  return (
    <div ref={runwayRef} className="relative h-[250vh] w-full bg-alabaster">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-alabaster">
        {/* Panoramic Gallery Passe-Partout Aperture */}
        <div
          ref={apertureRef}
          style={{
            top: '78px',
            left: '40px',
            width: 'calc(100% - 80px)',
            height: 'calc(100% - 106px)',
            borderRadius: '20px',
          }}
          className="absolute z-10 overflow-hidden bg-obsidian shadow-[0_24px_70px_rgba(27,23,20,0.12)]"
        >
          {/* Full-Viewport Locked Media Plane (Zero Canvas Resize While Scrubbing) */}
          <div className="pointer-events-none absolute top-1/2 left-1/2 h-[100svh] w-[100vw] -translate-x-1/2 -translate-y-1/2">
            {/* Instant LCP First-Frame Poster Behind Canvas */}
            <img
              ref={posterImgRef}
              src="/images/hero-frames/frame-001.webp"
              alt="Open dark-iron French conservatory doors revealing a sunlit limestone and walnut wedding reception hall"
              width={1920}
              height={1080}
              onLoad={(e) => {
                framesRef.current[0] = e.currentTarget;
                paintFrame(0, true);
              }}
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            {/* 60FPS Scroll-Scrubbed Google Flow Cinema Canvas */}
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="absolute inset-0 h-full w-full"
            />
          </div>

          {/* Feathered Contrast Scrim at p=0 (tuned for crisp white serif contrast over bright glass skylight) */}
          <div
            ref={coverScrimRef}
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-obsidian/70 via-obsidian/25 to-obsidian/65"
          />

          {/* Minimal Cover Title & Single Iconic CTA */}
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

            <div className="pointer-events-auto flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={onOpenInquiry}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-alabaster px-8 py-3 text-sm font-medium text-espresso shadow-lg transition-colors hover:bg-champagne hover:text-obsidian"
              >
                Check Your Date
                <ArrowUpRight className="h-4 w-4" />
              </button>

              <p
                ref={scrollHintRef}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.2em] text-silk/80 uppercase drop-shadow-sm"
              >
                <span>Scroll to enter</span>
                <ArrowDown className="h-3 w-3" />
              </p>
            </div>
          </div>

          {/* Evening Dusk Scrim for Inside-the-Conservatory Sentiment */}
          <div
            ref={duskVeilRef}
            style={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-obsidian/35 via-obsidian/35 to-obsidian/65"
          />

          {/* Centered Sentiment Revealed Once Inside the Candlelit Conservatory */}
          <div
            ref={statementRef}
            data-testid="garden-statement"
            style={{ opacity: 0, visibility: 'hidden' }}
            className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-8 text-center"
          >
            <div
              className="rounded-full px-14 py-10"
              style={{
                background:
                  'radial-gradient(closest-side, rgba(19,16,14,0.74), rgba(19,16,14,0.36) 68%, transparent)',
              }}
            >
              <p className="max-w-2xl font-heading text-4xl font-normal italic leading-[1.12] text-silk drop-shadow-[0_4px_24px_rgba(19,16,14,0.65)] xl:text-6xl">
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

function HeroMobile({ onOpenInquiry }: HeroProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="mx-auto flex min-h-[100svh] max-w-2xl flex-col px-4 pt-[68px] pb-5 sm:px-6 sm:pt-20 sm:pb-6">
      <div className="relative flex min-h-[380px] flex-1 flex-col overflow-hidden rounded-2xl bg-obsidian shadow-[0_20px_50px_rgba(27,23,20,0.14)]">
        {prefersReducedMotion ? (
          <img
            src="/images/hero-frames/frame-001.webp"
            alt="Open dark-iron French conservatory doors revealing a sunlit limestone and walnut wedding reception hall"
            width={1920}
            height={1080}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        ) : (
          <video
            src="/images/atelier-hero-mobile.mp4"
            poster="/images/hero-frames/frame-001.webp"
            autoPlay
            muted
            loop
            playsInline
            aria-label="Cinematic camera glide through open French conservatory doors into a candlelit wedding reception hall"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-obsidian/70 via-obsidian/20 to-obsidian/70" />

        <div className="relative z-10 flex flex-1 flex-col items-center justify-between px-5 py-7 text-center sm:px-8 sm:py-10">
          <div className="mt-1">
            <h1 className="font-heading text-[clamp(2.25rem,10.2vw,3.1rem)] font-normal leading-[0.98] tracking-[-0.02em] text-silk drop-shadow-[0_4px_20px_rgba(19,16,14,0.55)]">
              <span className="block">Beautiful Events,</span>
              <span className="block italic">Effortlessly Planned.</span>
            </h1>
            <p className="mt-3 text-xs font-medium tracking-[0.16em] text-silk/95 uppercase drop-shadow-[0_2px_12px_rgba(19,16,14,0.75)]">
              Vancouver · 2027 &amp; 2028
            </p>
          </div>

          <p className="text-xs font-medium tracking-[0.14em] text-silk/90 uppercase drop-shadow-[0_2px_12px_rgba(19,16,14,0.75)]">
            Planning · Coordination · Emcee
          </p>
        </div>
      </div>

      <div className="mt-3.5 shrink-0">
        <button
          type="button"
          onClick={onOpenInquiry}
          className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-espresso px-6 py-3 text-sm font-medium text-silk shadow-sm transition-colors hover:bg-espressoSoft"
        >
          Check Your Date
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function Hero({ onOpenInquiry }: HeroProps) {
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

  return (
    <section id="home" className="relative bg-alabaster text-ink">
      {isDesktop ? (
        <HeroPortalDesktop onOpenInquiry={onOpenInquiry} />
      ) : (
        <HeroMobile onOpenInquiry={onOpenInquiry} />
      )}
    </section>
  );
}
