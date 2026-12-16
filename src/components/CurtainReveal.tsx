import { PointerEvent, KeyboardEvent, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { MaskedHeadline } from './MaskedHeadline';

const INITIAL_SPLIT = 54;

export function CurtainReveal() {
  const frameRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<number>(INITIAL_SPLIT);
  const [isDragging, setIsDragging] = useState(false);

  const clampPosition = (next: number) => Math.max(6, Math.min(94, next));

  const updateFromClientX = (clientX: number) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(clampPosition(rawPct));
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPosition((prev) => clampPosition(prev - 5));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPosition((prev) => clampPosition(prev + 5));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setPosition(10);
    } else if (e.key === 'End') {
      e.preventDefault();
      setPosition(90);
    }
  };

  return (
    <section id="curtain" className="scroll-mt-20 bg-ivory py-16 text-ink md:py-28">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-14">
        {/* Left Editorial Narrative & Architectural Timing Notes */}
        <div className="lg:col-span-5">
          <p className="mb-3 text-xs font-medium tracking-[0.18em] text-brass uppercase">
            Behind the Calm
          </p>
          <MaskedHeadline
            text="The Unseen"
            accentText="vs. The Moment."
            className="font-heading text-4xl font-normal leading-[1.04] text-ink sm:text-5xl lg:text-6xl"
          />

          <p className="mt-6 text-base leading-relaxed text-mutedInk">
            Guests only ever feel an unhurried, candlelit evening. What separates an effortless wedding from backstage stress happens hours earlier, quietly guided by Nina and Char before the doors ever open.
          </p>

          <div className="mt-8 space-y-5">
            <div className="border-t border-ink/12 pt-4">
              <div className="flex items-baseline gap-4">
                <span className="text-xs font-medium tracking-[0.14em] text-brass tabular-figures">01</span>
                <div>
                  <h3 className="font-heading text-2xl text-ink">Floor Plan &amp; Vendor Load-In</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-mutedInk">
                    Directing florals, linen steaming, stationery spacing, and catering staging hours ahead of cocktail hour.
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-ink/12 pt-4">
              <div className="flex items-baseline gap-4">
                <span className="text-xs font-medium tracking-[0.14em] text-brass tabular-figures">02</span>
                <div>
                  <h3 className="font-heading text-2xl text-ink">Ceremony Rehearsal &amp; Cultural Cue Sync</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-mutedInk">
                    Briefing sponsors, family readers, musicians, and AV teams so every walk-in lands calmly on cue.
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-ink/12 pt-4">
              <div className="flex items-baseline gap-4">
                <span className="text-xs font-medium tracking-[0.14em] text-brass tabular-figures">03</span>
                <div>
                  <h3 className="font-heading text-2xl text-ink">Candlelight &amp; Final Walkthrough</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-mutedInk">
                    Lighting tapers, tucking signage sightlines, and opening the room first to the newlyweds in private.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setPosition(18)}
              className={`min-h-[44px] border px-5 py-2.5 text-sm font-medium transition-colors ${
                position <= 30
                  ? 'border-obsidian bg-obsidian text-silk'
                  : 'border-ink/20 bg-transparent text-ink hover:border-obsidian'
              }`}
            >
              Backstage Craft
            </button>
            <button
              type="button"
              onClick={() => setPosition(84)}
              className={`min-h-[44px] border px-5 py-2.5 text-sm font-medium transition-colors ${
                position >= 70
                  ? 'border-obsidian bg-obsidian text-silk'
                  : 'border-ink/20 bg-transparent text-ink hover:border-obsidian'
              }`}
            >
              The Room Reveal
            </button>
          </div>
        </div>

        {/* Right Interactive Curtain Reveal Frame */}
        <div className="lg:col-span-7">
          <div
            ref={frameRef}
            data-cursor="Drag"
            role="slider"
            tabIndex={0}
            aria-label="Compare backstage preparation with final wedding room reveal"
            aria-valuemin={6}
            aria-valuemax={94}
            aria-valuenow={Math.round(position)}
            onKeyDown={handleKeyDown}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative mx-auto aspect-[4/5] max-h-[680px] w-full cursor-ew-resize overflow-hidden bg-obsidian select-none touch-pan-y focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brass"
          >
            {/* Base Layer (Right Side): Real Backstage Setup */}
            <img
              src="/images/gallery/church_decor_set_up.jpg"
              alt="C&N coordination team preparing floral and ceremony signage behind the scenes"
              loading="lazy"
              decoding="async"
              draggable={false}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
            />

            {/* Revealed Layer (Left Side): Finished Reception Ballroom */}
            <div
              style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <picture className="block h-full w-full">
                <source srcSet="/images/gallery/decor_setup_12.webp" type="image/webp" />
                <img
                  src="/images/gallery/decor_setup_12.jpg"
                  alt="Candlelit reception reveal with timber ceilings and glowing lantern tables"
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="h-full w-full object-cover object-center"
                />
              </picture>
            </div>

            {/* Quiet Corner Labels */}
            <span className="pointer-events-none absolute top-4 left-4 border border-silk/25 bg-obsidian/75 px-3 py-1.5 text-xs font-medium tracking-wide text-silk backdrop-blur-sm">
              The Reveal · Guests Arrive
            </span>
            <span className="pointer-events-none absolute top-4 right-4 border border-silk/25 bg-obsidian/75 px-3 py-1.5 text-xs font-medium tracking-wide text-silk backdrop-blur-sm">
              Backstage · C&amp;N Setup
            </span>

            {/* Champagne Hairline Divider + Medallion Handle */}
            <div
              style={{ left: `${position}%` }}
              className="pointer-events-none absolute inset-y-0 z-10 w-px -translate-x-1/2 bg-champagne/95 shadow-[0_0_16px_rgba(200,160,104,0.65)]"
            >
              <div className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-champagne bg-obsidian/92 text-champagne shadow-xl">
                <MoveHorizontal className="h-4 w-4" />
              </div>
            </div>
          </div>

          <p className="mt-3 flex items-center justify-between text-xs text-mutedInk">
            <span>Drag across the curtain or use Left / Right keys to inspect both stages.</span>
            <span className="font-medium text-brass tabular-figures">{Math.round(position)}% Reveal</span>
          </p>
        </div>
      </div>
    </section>
  );
}
