import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Compass, Mic } from 'lucide-react';
import { MaskedHeadline } from './MaskedHeadline';

interface DayChapter {
  id: string;
  time: string;
  title: string;
  summary: string;
  image: string;
  imageWebp?: string;
  alt: string;
  ninaCue: string;
  charCue: string;
}

const WEDDING_DAY_CHAPTERS: DayChapter[] = [
  {
    id: 'morning-prep',
    time: '09:30 AM',
    title: 'Design Styling & Program Lock',
    summary: 'While the wedding party is still getting ready, the C&N team builds out every visual detail and audits the run-of-show.',
    image: '/images/gallery/decor_setup_03.jpg',
    imageWebp: '/images/gallery/decor_setup_03.webp',
    alt: 'Candlelit sweetheart table styled with drapery and greenery prior to guest arrival',
    ninaCue: 'Inspects floral arrivals, styles acrylic welcome signage, card boxes, seating chart, and sweetheart table linens down to every place card.',
    charCue: 'Audits final reception script, verifies name pronunciations for parents and entourages, and syncs walk-out audio cues with the DJ.',
  },
  {
    id: 'ceremony-traditions',
    time: '01:30 PM',
    title: 'Ceremony & Cultural Traditions',
    summary: 'Calm direction through aisle spacing, officiant cues, and traditional Filipino veil, cord, coin, and candle sponsorships.',
    image: '/images/gallery/venice_and_kris.jpg',
    alt: 'Couple walking down a flower-lined aisle wearing embroidered Filipiniana and Barong',
    ninaCue: 'Lines up principal sponsors, oversees candle lighting and veil-and-cord placement timing cleanly without rushing the couple.',
    charCue: 'Guides guests gracefully into their seats, announces cultural symbolism clearly for blended families, and sets a serene tone.',
  },
  {
    id: 'room-reveal',
    time: '04:30 PM',
    title: 'The Grand Room Flip & Reveal',
    summary: 'Behind closed ballroom doors, ceremony pieces repurpose into the reception while cocktail hour runs smoothly outside.',
    image: '/images/gallery/decor_setup_12.jpg',
    imageWebp: '/images/gallery/decor_setup_12.webp',
    alt: 'Warm reception ballroom reveal with timber ceilings and glowing lantern tables',
    ninaCue: 'Relocates ceremony florals, lights taper candles across head and guest tables, and stages a private room peek for the newlyweds.',
    charCue: 'Keeps cocktail hour warm and moving, cues guestbook and polaroid moments, and organizes the wedding party behind closed doors.',
  },
  {
    id: 'grand-entrance',
    time: '06:15 PM',
    title: 'Grand Entrance & Dinner Pacing',
    summary: 'Zero awkward dead air. Every toast, kitchen plate drop, and camera angle lands on cue.',
    image: '/images/optimized/portfolio3.jpg',
    imageWebp: '/images/optimized/portfolio3.webp',
    alt: 'High-energy reception entrance and celebration flow led by Host Char',
    ninaCue: 'Holds visual contact from the wings so caterers, photographers, and videographers are positioned two minutes before every cue.',
    charCue: 'Brings Shaw TV broadcast confidence to the mic, introducing entrances and toasts with crisp warmth and infectious energy.',
  },
  {
    id: 'games-and-speeches',
    time: '08:00 PM',
    title: 'Toasts, Games & Family Energy',
    summary: 'Blending Filipino hospitality, multi-generational warmth, and clean pacing so no table gets restless or left out.',
    image: '/images/optimized/portfolio1.jpg',
    imageWebp: '/images/optimized/portfolio1.webp',
    alt: 'Multi-generational guests laughing together during reception program',
    ninaCue: 'Tracks dinner tables quietly, troubleshoots mic batteries or timeline shifts invisibly, and cares for elders and parents on-site.',
    charCue: 'Reads the room effortlessly, paces heart-felt speeches alongside interactive games, and hands seamlessly into open dance.',
  },
  {
    id: 'sparkler-exit',
    time: '10:45 PM',
    title: 'Sparkler Send-Off & Pack-Down',
    summary: 'An unforgettable cinematic exit outside while your gifts, cards box, and heirloom decor are safely wrapped inside.',
    image: '/images/optimized/portfolio2.jpg',
    imageWebp: '/images/optimized/portfolio2.webp',
    alt: 'Newlyweds walking through a celebratory sparkler send-off lined by cheering guests',
    ninaCue: 'Secures envelopes, personal keepsakes, and rental returns directly with venue staff and designated family pickups.',
    charCue: 'Coordinates every guest and sparkler evenly down the exit tunnel on a 3-2-1 cue so your photographer captures the hero frame.',
  },
];

export function TandemTimeline() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = WEDDING_DAY_CHAPTERS[activeIndex];

  return (
    <section id="tandem" className="maison-dark scroll-mt-20 py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-14">
        <div className="mb-10 flex flex-col justify-between gap-6 border-b border-silk/15 pb-8 md:mb-14 lg:flex-row lg:items-end">
          <div>
            <p className="mb-3 text-xs font-medium tracking-[0.18em] text-champagne uppercase">
              Anatomy of a Wedding Day
            </p>
            <MaskedHeadline
              text="Two Sisters."
              accentText="One Synchronized Pulse."
              accentClassName="italic text-champagne"
              className="font-heading text-4xl font-normal leading-tight text-silk sm:text-5xl lg:text-6xl"
            />
          </div>
          <p className="max-w-md text-base leading-relaxed text-silkMuted">
            Most events stumble when the coordinator and the emcee work off separate playbooks. Tap any hour below to see how Nina and Char run backstage and stage side by side.
          </p>
        </div>

        {/* Mobile Hour Selector (< 768px) */}
        <div
          role="tablist"
          aria-label="Wedding day timeline hours"
          className="mb-6 flex gap-2 overflow-x-auto pb-2 md:hidden"
        >
          {WEDDING_DAY_CHAPTERS.map((chapter, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={chapter.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveIndex(idx)}
                className={`min-h-[44px] shrink-0 border px-4 py-2 text-sm font-medium transition-colors tabular-figures ${
                  active
                    ? 'border-champagne bg-champagne text-obsidian'
                    : 'border-silk/20 bg-velvet text-silk/85 hover:border-silk/40'
                }`}
              >
                {chapter.time}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Desktop Numbered Timeline Scrubber */}
          <div className="hidden md:grid md:grid-cols-2 md:gap-2.5 lg:col-span-5 lg:grid-cols-1 lg:gap-0 lg:divide-y lg:divide-silk/10 lg:border-y lg:border-silk/10">
            {WEDDING_DAY_CHAPTERS.map((chapter, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`group flex w-full items-center justify-between gap-4 px-4 py-4 text-left transition-colors lg:px-5 lg:py-5 ${
                    active ? 'bg-velvet text-silk' : 'bg-transparent text-silkMuted hover:bg-velvet/60 hover:text-silk'
                  }`}
                >
                  <div className="flex items-baseline gap-4">
                    <span
                      className={`text-sm font-medium tabular-figures ${
                        active ? 'text-champagne' : 'text-silkMuted'
                      }`}
                    >
                      {chapter.time}
                    </span>
                    <span className="font-heading text-2xl leading-tight">{chapter.title}</span>
                  </div>
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full transition-colors ${
                      active ? 'bg-champagne' : 'bg-silk/20 group-hover:bg-silk/45'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Synchronized Active Moment Display */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.24, ease: 'easeOut' }}
                className="border border-silk/10 bg-velvet/75"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-obsidian">
                  <picture className="block h-full w-full">
                    {current.imageWebp && <source srcSet={current.imageWebp} type="image/webp" />}
                    <img
                      src={current.image}
                      alt={current.alt}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-center"
                    />
                  </picture>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-obsidian/90 via-obsidian/45 to-transparent p-5 sm:p-7">
                    <p className="text-xs font-medium tracking-[0.16em] text-champagne uppercase tabular-figures">
                      {current.time}
                    </p>
                    <h3 className="mt-1 font-heading text-3xl text-silk sm:text-4xl">
                      {current.title}
                    </h3>
                    <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-silk/85 sm:text-base">
                      {current.summary}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 divide-y divide-silk/15 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                  <div className="p-5 sm:p-6">
                    <div className="mb-2.5 flex items-center gap-2 text-champagne">
                      <Compass className="h-4 w-4" />
                      <span className="text-xs font-medium tracking-[0.14em] uppercase">
                        Nina · Backstage Precision
                      </span>
                    </div>
                    <p className="text-[15px] leading-relaxed text-silk/90">{current.ninaCue}</p>
                  </div>
                  <div className="p-5 sm:p-6">
                    <div className="mb-2.5 flex items-center gap-2 text-champagne">
                      <Mic className="h-4 w-4" />
                      <span className="text-xs font-medium tracking-[0.14em] uppercase">
                        Host Char · Center Stage
                      </span>
                    </div>
                    <p className="text-[15px] leading-relaxed text-silk/90">{current.charCue}</p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
