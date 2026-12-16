import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion, AnimatePresence } from 'framer-motion';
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
  const runwayRef = useRef<HTMLDivElement>(null);
  const headerCopyRef = useRef<HTMLDivElement>(null);
  const archPortalRef = useRef<HTMLDivElement>(null);
  const layerStageRef = useRef<HTMLDivElement>(null);
  const sceneZoomRef = useRef<HTMLDivElement>(null);
  const candleRef = useRef<HTMLDivElement>(null);
  const midLeftRef = useRef<HTMLImageElement>(null);
  const midRightRef = useRef<HTMLImageElement>(null);
  const nearLeftRef = useRef<HTMLImageElement>(null);
  const nearRightRef = useRef<HTMLImageElement>(null);
  const duskVeilRef = useRef<HTMLDivElement>(null);
  const statementRef = useRef<HTMLDivElement>(null);

  const manualMoodRef = useRef<number>(manualMood);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const baseCopyBottomRef = useRef<number>(360);

  const measureHeader = useCallback(() => {
    const el = headerCopyRef.current;
    if (!el) return;
    // Measure natural bottom independent of scroll translate
    baseCopyBottomRef.current = el.offsetTop + el.offsetHeight;
  }, []);

  const syncPortal = useCallback(() => {
    const outer = runwayRef.current;
    if (!outer) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const rect = outer.getBoundingClientRect();
    const travel = Math.max(1, rect.height - vh);
    const p = clamp01(-rect.top / travel);

    // 1. Header copy glides cleanly up and out before archway expands
    const copyFade = 1 - smoothstep(0.01, 0.22, p);
    const copyShift = prefersReducedMotion ? 0 : lerp(0, -48, smoothstep(0.01, 0.22, p));
    if (headerCopyRef.current) {
      headerCopyRef.current.style.opacity = copyFade.toFixed(3);
      headerCopyRef.current.style.visibility = copyFade <= 0.01 ? 'hidden' : 'visible';
      headerCopyRef.current.style.transform = copyShift ? `translate3d(0, ${copyShift.toFixed(1)}px, 0)` : 'none';
    }

    // 2. Single-element Cathedral Archway geometry (guaranteed 0 overlap at 1280px..4K)
    const startTop = Math.min(Math.max(baseCopyBottomRef.current + 18, vh * 0.36), vh * 0.50);
    const startWidth = Math.min(Math.max(vw * 0.72, 680), 1040);
    const startLeft = (vw - startWidth) / 2;
    const startHeight = Math.max(280, vh - startTop);
    const startRadius = Math.round(startWidth / 2);

    const tPortal = smoothstep(0.02, 0.66, p);
    const curTop = lerp(startTop, 0, tPortal);
    const curLeft = lerp(startLeft, 0, tPortal);
    const curWidth = lerp(startWidth, vw, tPortal);
    const curHeight = lerp(startHeight, vh, tPortal);
    const curRadius = lerp(startRadius, 0, tPortal);

    if (archPortalRef.current) {
      archPortalRef.current.style.top = `${curTop.toFixed(1)}px`;
      archPortalRef.current.style.left = `${curLeft.toFixed(1)}px`;
      archPortalRef.current.style.width = `${curWidth.toFixed(1)}px`;
      archPortalRef.current.style.height = `${curHeight.toFixed(1)}px`;
      archPortalRef.current.style.borderTopLeftRadius = `${curRadius.toFixed(1)}px`;
      archPortalRef.current.style.borderTopRightRadius = `${curRadius.toFixed(1)}px`;
    }

    // 3. Shared 16:9 stage scales smoothly from arch-framed (so roses & canopy frame Frame 1 at 1920px+) to full-bleed cover
    if (layerStageRef.current) {
      const startStageW = Math.max(startWidth * 1.04, (startHeight * 16) / 9);
      const endStageW = Math.max(vw, (vh * 16) / 9) * 1.04;
      const stageW = lerp(startStageW, endStageW, tPortal);
      const stageH = (stageW * 9) / 16;
      layerStageRef.current.style.width = `${stageW.toFixed(1)}px`;
      layerStageRef.current.style.height = `${stageH.toFixed(1)}px`;
    }

    // Subtle pointer depth at rest (fades gently as scroll flight begins)
    const pointerStrength = prefersReducedMotion ? 0 : 1 - smoothstep(0.0, 0.35, p);
    const mx = pointerRef.current.x * pointerStrength;
    const my = pointerRef.current.y * pointerStrength;

    // 4. Candlelight twilight crossfade completes by p=0.50 before the inside-the-garden sentiment appears
    const candle = Math.max(manualMoodRef.current / 100, smoothstep(0.10, 0.50, p));
    if (candleRef.current) {
      candleRef.current.style.opacity = candle.toFixed(3);
    }

    // 5. z-scene (Orchard Banquet Table): smooth aerial dolly-in
    if (sceneZoomRef.current) {
      const sceneScale = prefersReducedMotion ? 1.02 : lerp(1.02, 1.15, p);
      const tx = mx * 6;
      const ty = my * 4;
      sceneZoomRef.current.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${sceneScale.toFixed(4)})`;
    }

    // 6. z-mid (White-Rose Floral Arch Pillars): part smoothly left & right as you glide through
    const tMid = smoothstep(0.04, 0.68, p);
    const midOpacity = 1 - smoothstep(0.46, 0.72, p);
    const midBright = lerp(1, 0.72, candle);
    const midScale = 1 + tMid * 0.5;
    const midX = tMid * 22;
    const midY = tMid * 4;
    const midFilter = midBright < 0.995 ? `brightness(${midBright.toFixed(2)})` : 'none';

    if (midLeftRef.current) {
      midLeftRef.current.style.opacity = midOpacity.toFixed(3);
      midLeftRef.current.style.visibility = midOpacity <= 0.01 ? 'hidden' : 'visible';
      midLeftRef.current.style.transform = `translate3d(${(-midX - mx * 1.4).toFixed(2)}%, ${(midY - my * 0.8).toFixed(2)}%, 0) scale(${midScale.toFixed(4)})`;
      midLeftRef.current.style.filter = midOpacity <= 0.01 ? 'none' : midFilter;
    }

    if (midRightRef.current) {
      midRightRef.current.style.opacity = midOpacity.toFixed(3);
      midRightRef.current.style.visibility = midOpacity <= 0.01 ? 'hidden' : 'visible';
      midRightRef.current.style.transform = `translate3d(${(midX - mx * 1.4).toFixed(2)}%, ${(midY - my * 0.8).toFixed(2)}%, 0) scale(${midScale.toFixed(4)})`;
      midRightRef.current.style.filter = midOpacity <= 0.01 ? 'none' : midFilter;
    }

    // 7. z-near (Close Overhanging Orchard Boughs): sweep rapidly past the camera lens (bird-flight POV)
    const tNear = smoothstep(0.02, 0.56, p);
    const nearOpacity = 1 - smoothstep(0.32, 0.58, p);
    const nearBright = lerp(1, 0.68, candle);
    const nearBlur = prefersReducedMotion ? 0 : tNear * 2.8;
    const nearScale = 1 + tNear * 0.82;
    const nearX = tNear * 26;
    const nearY = tNear * 20;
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

    // 8. Soft natural dusk vignette + inside-the-garden sentiment
    if (duskVeilRef.current) {
      const veilOpacity = lerp(0.04, 0.62, smoothstep(0.32, 0.64, p));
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
    manualMoodRef.current = manualMood;
    syncPortal();
  }, [manualMood, syncPortal]);

  useEffect(() => {
    measureHeader();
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

    const onResize = () => {
      measureHeader();
      syncPortal();
    };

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

    // Re-measure cleanly once web fonts finish loading
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        measureHeader();
        syncPortal();
      });
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [measureHeader, syncPortal, prefersReducedMotion]);

  return (
    <div ref={runwayRef} className="relative h-[230vh] w-full bg-alabaster">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-alabaster">
        {/* Upper Single-Axis Centered Editorial Monument (Strictly Above Archway) */}
        <div
          ref={headerCopyRef}
          className="relative z-20 mx-auto max-w-4xl px-8 pt-20 pb-2 text-center xl:pt-24"
        >
          <p className="text-xs font-medium tracking-[0.18em] text-sage uppercase">
            Vancouver &amp; Lower Mainland · Now Booking 2027 &amp; 2028
          </p>

          <h1 className="mt-3 font-heading text-[clamp(2.55rem,min(4.2vw,5.8vh),4.45rem)] font-normal leading-[1.02] tracking-[-0.02em] text-ink">
            Beautiful Events,{' '}
            <span className="italic text-sage whitespace-nowrap">Effortlessly Planned.</span>
          </h1>

          <p className="mx-auto mt-3.5 max-w-2xl text-[15px] leading-relaxed text-mutedInk xl:text-base">
            Bespoke wedding planning, day-of coordination, broadcast-poised hosting, and decor styling by Vancouver sister tandem Nina and Char.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#quote"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-sage px-7 py-2.5 text-sm font-medium text-silk transition-colors hover:bg-sageDark"
            >
              Reserve Your Date
              <ArrowUpRight className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={onOpenFilm}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-ink/18 bg-alabaster px-6 py-2.5 text-sm font-medium text-ink transition-colors hover:border-sage hover:text-sage"
            >
              <Play className="h-3.5 w-3.5 fill-sage text-sage" />
              Watch Real Wedding Film
            </button>

            <div
              role="group"
              aria-label="Orchard lighting atmosphere"
              className="inline-flex min-h-[46px] items-center rounded-full border border-ink/12 bg-linen/75 p-1"
            >
              <button
                type="button"
                onClick={() => setManualMood(0)}
                aria-pressed={manualMood < 50}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-colors ${
                  manualMood < 50
                    ? 'bg-alabaster text-ink shadow-sm'
                    : 'text-mutedInk hover:text-ink'
                }`}
              >
                <Sun className="h-3.5 w-3.5 text-brass" />
                Daylight
              </button>
              <button
                type="button"
                onClick={() => setManualMood(100)}
                aria-pressed={manualMood >= 50}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-colors ${
                  manualMood >= 50
                    ? 'bg-obsidian text-champagne shadow-sm'
                    : 'text-mutedInk hover:text-ink'
                }`}
              >
                <Flame className="h-3.5 w-3.5 text-champagne" />
                Candlelight
              </button>
            </div>
          </div>
        </div>

        {/* Single-Element Cathedral Arch Portal (Exact Locked Semicircle Dome + 3 Optical Depth Planes) */}
        <div
          ref={archPortalRef}
          className="absolute z-10 overflow-hidden bg-linen shadow-[0_24px_70px_rgba(28,25,23,0.12)] ring-1 ring-inset ring-champagne/35"
        >
          {/* Shared 16:9 Stage keeping all 3 parallax planes pixel-aligned at every aspect ratio */}
          <div
            ref={layerStageRef}
            className="absolute top-1/2 left-1/2 h-full w-full -translate-x-1/2 -translate-y-1/2"
          >
            {/* Plane 3 (z-scene): Orchard Banquet Table Daylight + Candlelight */}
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
                    className="h-full w-full object-cover object-center"
                  />
                </picture>
              </div>
            </div>

            {/* Plane 2 (z-mid): Twin White-Rose Garden Entrance Pillars */}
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

          {/* Subtle Dusk Scrim for Inside-the-Garden Reading Clarity */}
          <div
            ref={duskVeilRef}
            style={{ opacity: 0.04 }}
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-obsidian/45 via-obsidian/35 to-obsidian/65"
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
                background: 'radial-gradient(closest-side, rgba(21,19,17,0.68), rgba(21,19,17,0.28) 65%, transparent)',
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
    <div className="mx-auto max-w-2xl px-5 pt-24 pb-12 sm:px-8 sm:pt-28">
      <p className="text-xs font-medium tracking-[0.16em] text-sage uppercase">
        Vancouver &amp; Lower Mainland · 2027 &amp; 2028
      </p>

      <h1 className="mt-3 font-heading text-[2.75rem] font-normal leading-[0.98] tracking-[-0.02em] text-ink sm:text-[3.6rem]">
        <span className="block">Beautiful Events,</span>
        <span className="block italic text-sage">Effortlessly Planned.</span>
      </h1>

      <p className="mt-4 text-base leading-relaxed text-mutedInk">
        Bespoke wedding planning, day-of coordination, broadcast-poised emcee hosting, and decor styling by sister tandem Nina and Char.
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <a
          href="#quote"
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-sage px-6 py-3 text-sm font-medium text-silk transition-colors hover:bg-sageDark"
        >
          Reserve Your Date
          <ArrowUpRight className="h-4 w-4" />
        </a>

        <button
          type="button"
          onClick={onOpenFilm}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-ink/18 bg-alabaster px-6 py-3 text-sm font-medium text-ink transition-colors hover:border-sage hover:text-sage"
        >
          <Play className="h-3.5 w-3.5 fill-sage text-sage" />
          Watch Real Wedding Film
        </button>
      </div>

      {/* Single-Element Cathedral Arch with Daylight / Candlelight Switch */}
      <div className="mt-8">
        <div className="relative mx-auto aspect-[4/5] max-w-md overflow-hidden atelier-arch bg-linen shadow-[0_18px_48px_rgba(28,25,23,0.12)] ring-1 ring-inset ring-champagne/35">
          <picture className="block h-full w-full">
            <source srcSet="/images/maison-hero-orchard.webp" type="image/webp" />
            <img
              src="/images/maison-hero-orchard.jpg"
              alt="Sunlit Pacific Northwest orchard long-table wedding reception"
              width={1600}
              height={900}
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
                className="h-full w-full object-cover object-center"
              />
            </picture>
          </div>
        </div>

        <div className="mx-auto mt-4 flex max-w-md items-center justify-center">
          <div
            role="group"
            aria-label="Orchard lighting atmosphere"
            className="inline-flex w-full items-center justify-between rounded-full border border-ink/12 bg-linen/80 p-1"
          >
            <button
              type="button"
              onClick={() => setManualMood(0)}
              aria-pressed={manualMood < 50}
              className={`flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full text-sm font-medium transition-colors ${
                manualMood < 50 ? 'bg-alabaster text-ink shadow-sm' : 'text-mutedInk'
              }`}
            >
              <Sun className="h-4 w-4 text-brass" />
              Daylight
            </button>
            <button
              type="button"
              onClick={() => setManualMood(100)}
              aria-pressed={manualMood >= 50}
              className={`flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full text-sm font-medium transition-colors ${
                manualMood >= 50 ? 'bg-obsidian text-champagne shadow-sm' : 'text-mutedInk'
              }`}
            >
              <Flame className="h-4 w-4 text-champagne" />
              Candlelight
            </button>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-4 border-t border-ink/10 pt-6">
        <div>
          <p className="font-heading text-2xl text-ink tabular-figures">2-in-1</p>
          <p className="mt-0.5 text-xs text-mutedInk">Planner &amp; Host duo</p>
        </div>
        <div>
          <p className="font-heading text-2xl text-ink tabular-figures">5.0 ★</p>
          <p className="mt-0.5 text-xs text-mutedInk">Couple reviews</p>
        </div>
        <div>
          <p className="font-heading text-2xl text-ink tabular-figures">24-48h</p>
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
    <section id="home" className="relative bg-alabaster text-ink">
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
