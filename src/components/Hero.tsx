import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

interface HeroProps {
  onOpenInquiry: () => void;
}

function HeroPortalDesktop({ onOpenInquiry }: HeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const runwayRef = useRef<HTMLDivElement>(null);
  const apertureRef = useRef<HTMLDivElement>(null);
  const layerStageRef = useRef<HTMLDivElement>(null);
  const daylightRef = useRef<HTMLDivElement>(null);
  const candleRef = useRef<HTMLDivElement>(null);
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

    // 1. Panoramic Gallery Passe-Partout opens cleanly to full-bleed 100vw
    const tAperture = smoothstep(0.02, 0.54, p);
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

    // 2. Shared 16:9 optical cover frame
    if (layerStageRef.current) {
      const stageW = Math.max(curW, (curH * 16) / 9) * 1.02;
      const stageH = (stageW * 9) / 16;
      layerStageRef.current.style.width = `${stageW.toFixed(1)}px`;
      layerStageRef.current.style.height = `${stageH.toFixed(1)}px`;
    }

    const pointerStrength = prefersReducedMotion ? 0 : 1 - smoothstep(0.0, 0.3, p);
    const mx = pointerRef.current.x * pointerStrength;
    const my = pointerRef.current.y * pointerStrength;

    // 3. Minimal Cover Title & Single CTA lift out gently as glide begins
    const coverFade = 1 - smoothstep(0.01, 0.24, p);
    const coverShift = prefersReducedMotion ? 0 : lerp(0, -32, smoothstep(0.01, 0.24, p));
    if (coverCopyRef.current) {
      coverCopyRef.current.style.opacity = coverFade.toFixed(3);
      coverCopyRef.current.style.visibility = coverFade <= 0.01 ? 'hidden' : 'visible';
      coverCopyRef.current.style.transform = coverShift ? `translate3d(0, ${coverShift.toFixed(1)}px, 0)` : 'none';
    }
    if (coverScrimRef.current) {
      coverScrimRef.current.style.opacity = coverFade.toFixed(3);
    }

    // 4. Coherent Single-Camera Forward Push Through the Floral Arbor (Zero Cutout Seams)
    if (daylightRef.current) {
      const dayScale = prefersReducedMotion ? 1.01 : lerp(1.01, 1.24, smoothstep(0.0, 0.64, p));
      const tx = mx * 6;
      const ty = my * 4;
      daylightRef.current.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${dayScale.toFixed(4)})`;
    }

    // 5. Seamless Arrival Inside the Candlelit Orchard Table
    const candle = smoothstep(0.14, 0.56, p);
    if (candleRef.current) {
      const candleScale = prefersReducedMotion ? 1.01 : lerp(1.0, 1.09, smoothstep(0.14, 1.0, p));
      candleRef.current.style.opacity = candle.toFixed(3);
      candleRef.current.style.transform = `scale(${candleScale.toFixed(4)})`;
    }

    // 6. Dusk Scrim & Calm Inside-the-Orchard Sentiment
    if (duskVeilRef.current) {
      const veilOpacity = lerp(0.0, 0.52, smoothstep(0.36, 0.66, p));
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
    <div ref={runwayRef} className="relative h-[225vh] w-full bg-alabaster">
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
          {/* Coherent Single-Camera 16:9 Stage (Ready for Google Flow Frame-Sequence Upgrade) */}
          <div
            ref={layerStageRef}
            className="absolute top-1/2 left-1/2 h-full w-full -translate-x-1/2 -translate-y-1/2"
          >
            <div ref={daylightRef} className="relative h-full w-full will-change-transform">
              <picture className="block h-full w-full">
                <source srcSet="/images/atelier-hero-daylight.webp" type="image/webp" />
                <img
                  src="/images/atelier-hero-daylight.jpg"
                  alt="Rustic floral ceremony arbor opening onto a sunlit wooden wedding banquet table in a Pacific Northwest orchard"
                  width={1600}
                  height={900}
                  className="h-full w-full object-cover object-center"
                />
              </picture>
            </div>

            <div
              ref={candleRef}
              style={{ opacity: 0 }}
              className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
            >
              <picture className="block h-full w-full">
                <source srcSet="/images/atelier-hero-candlelight.webp" type="image/webp" />
                <img
                  src="/images/atelier-hero-candlelight.jpg"
                  alt=""
                  width={1600}
                  height={900}
                  className="h-full w-full object-cover object-center"
                />
              </picture>
            </div>
          </div>

          {/* Feathered Contrast Scrim at p=0 */}
          <div
            ref={coverScrimRef}
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-obsidian/55 via-obsidian/18 to-obsidian/60"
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

            <div className="pointer-events-auto">
              <button
                type="button"
                onClick={onOpenInquiry}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-alabaster px-8 py-3 text-sm font-medium text-espresso shadow-lg transition-colors hover:bg-champagne hover:text-obsidian"
              >
                Reserve Your Date
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Evening Dusk Scrim for Inside-the-Orchard Sentiment */}
          <div
            ref={duskVeilRef}
            style={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-obsidian/35 via-obsidian/30 to-obsidian/60"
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

function HeroMobile({ onOpenInquiry }: HeroProps) {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-20 pb-10 sm:px-6 sm:pt-24">
      <div className="relative overflow-hidden rounded-2xl bg-obsidian shadow-[0_20px_50px_rgba(27,23,20,0.14)]">
        <div className="relative aspect-[4/5] w-full overflow-hidden">
          <picture className="block h-full w-full">
            <source srcSet="/images/atelier-hero-daylight.webp" type="image/webp" />
            <img
              src="/images/atelier-hero-daylight.jpg"
              alt="Rustic floral ceremony arbor opening onto a sunlit wooden wedding banquet table in a Pacific Northwest orchard"
              width={1600}
              height={900}
              className="h-full w-full object-cover object-center"
            />
          </picture>

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-obsidian/65 via-obsidian/18 to-obsidian/65" />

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

      <div className="mt-5">
        <button
          type="button"
          onClick={onOpenInquiry}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-espresso px-6 py-3 text-sm font-medium text-silk transition-colors hover:bg-espressoSoft"
        >
          Reserve Your Date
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
