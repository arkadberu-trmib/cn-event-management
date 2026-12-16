import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Images,
  Instagram,
  Maximize2,
  Play,
  X,
} from 'lucide-react';
import { MaskedHeadline } from './MaskedHeadline';

type PortfolioCategory = 'all' | 'weddings' | 'behind-the-scenes' | 'celebrations';

type AlbumPhoto = {
  webp: string;
  fallback: string;
  caption: string;
};

type PortfolioItem = {
  id: string;
  type: 'image' | 'video' | 'album';
  webp: string;
  fallback: string;
  videoSrc?: string;
  album?: AlbumPhoto[];
  objectPosition?: 'top' | 'center';
  title: string;
  category: Exclude<PortfolioCategory, 'all'>;
  categoryLabel: string;
  caption: string;
};

const PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    id: 'janina-and-james',
    type: 'image',
    webp: '/images/gallery/janina_and_james.webp',
    fallback: '/images/gallery/janina_and_james.jpg',
    title: 'Janina & James',
    category: 'weddings',
    categoryLabel: 'Morgan Creek Golf Course',
    caption: 'Timeless garden wedding portraits framed by lush white hydrangeas at Morgan Creek Golf Course.',
  },
  {
    id: 'kristin-and-julia',
    type: 'image',
    webp: '/images/gallery/kristin_and_julia.webp',
    fallback: '/images/gallery/kristin_and_julia.jpg',
    objectPosition: 'center',
    title: 'Kristin & Julia',
    category: 'weddings',
    categoryLabel: 'Tipsy Squirrel · July 18, 2026',
    caption: 'Sunlit outdoor vows beneath weeping willows and a draped dusty-blue floral arch at Tipsy Squirrel.',
  },
  {
    id: 'decor-setup-collection',
    type: 'album',
    webp: '/images/gallery/decor_setup_03.webp',
    fallback: '/images/gallery/decor_setup_03.jpg',
    objectPosition: 'center',
    title: 'Decor Setup Collection',
    category: 'behind-the-scenes',
    categoryLabel: '13-Look Lookbook',
    caption: 'Full ceremony and reception styling: sweetheart table, lanterns, welcome signage, seating chart, and bespoke accents.',
    album: [
      {
        webp: '/images/gallery/decor_setup_03.webp',
        fallback: '/images/gallery/decor_setup_03.jpg',
        caption: 'Candlelit sweetheart table styled with draped tulle, greenery garland, and a stone-hearth backdrop.',
      },
      {
        webp: '/images/gallery/decor_setup_12.webp',
        fallback: '/images/gallery/decor_setup_12.jpg',
        caption: 'Full reception room reveal with warm wood ceilings, wagon-wheel chandelier, and glowing lantern tables.',
      },
      {
        webp: '/images/gallery/decor_setup_05.webp',
        fallback: '/images/gallery/decor_setup_05.jpg',
        caption: 'Outdoor ceremony aisle lined with white rose petals leading to a draped willow-tree arch.',
      },
      {
        webp: '/images/gallery/decor_setup_04.webp',
        fallback: '/images/gallery/decor_setup_04.jpg',
        caption: 'Rustic wood-slice centerpiece featuring a warm lantern, acrylic table number, and ivory-and-blue blooms.',
      },
      {
        webp: '/images/gallery/decor_setup_01.webp',
        fallback: '/images/gallery/decor_setup_01.jpg',
        caption: 'Beaded glass charger paired with a navy chiffon napkin, pearl ring, and delicate greenery sprig.',
      },
      {
        webp: '/images/gallery/decor_setup_08.webp',
        fallback: '/images/gallery/decor_setup_08.jpg',
        caption: 'Place-setting detail with handwritten calligraphy place cards and emcee microphone ready for the night.',
      },
      {
        webp: '/images/gallery/decor_setup_06.webp',
        fallback: '/images/gallery/decor_setup_06.jpg',
        caption: 'Acrylic ceremony welcome sign tucked beside a mossy willow tree with rustic candle crate and eucalyptus.',
      },
      {
        webp: '/images/gallery/decor_setup_13.webp',
        fallback: '/images/gallery/decor_setup_13.jpg',
        caption: 'Reception entrance vignette pairing floral acrylic welcome signage with a satin-ribbon couple portrait.',
      },
      {
        webp: '/images/gallery/decor_setup_11.webp',
        fallback: '/images/gallery/decor_setup_11.jpg',
        caption: 'Rustic oak wine barrel cards station paired with a custom floral-crowned seating chart.',
      },
      {
        webp: '/images/gallery/decor_setup_09.webp',
        fallback: '/images/gallery/decor_setup_09.jpg',
        caption: 'Bistro-lit entry display blending warm wood doors, cards box, candles, and seating chart.',
      },
      {
        webp: '/images/gallery/decor_setup_07.webp',
        fallback: '/images/gallery/decor_setup_07.jpg',
        caption: 'Close-up of the framed seating chart topped with navy, dusty-blue, and cream roses.',
      },
      {
        webp: '/images/gallery/decor_setup_02.webp',
        fallback: '/images/gallery/decor_setup_02.jpg',
        caption: 'Glass terrarium cards box, glowing pillar candles, and blue-and-white florals on a wine barrel.',
      },
      {
        webp: '/images/gallery/decor_setup_10.webp',
        fallback: '/images/gallery/decor_setup_10.jpg',
        caption: 'Live guest illustration station styled with fairy lights, mini wooden easels, and a custom chalkboard sign.',
      },
    ],
  },
  {
    id: 'c-and-r',
    type: 'image',
    webp: '/images/gallery/c_and_r.jpg',
    fallback: '/images/gallery/c_and_r.jpg',
    title: 'Christine & Raffy',
    category: 'weddings',
    categoryLabel: 'Conservatory Wedding',
    caption: 'Romantic reception portrait framed by glowing white blossom trees and candlelight.',
  },
  {
    id: 'arrianne-and-kevin',
    type: 'image',
    webp: '/images/gallery/arrianne_and_kevin.jpg',
    fallback: '/images/gallery/arrianne_and_kevin.jpg',
    title: 'Arrianne & Kevin',
    category: 'weddings',
    categoryLabel: 'Garden Ceremony',
    caption: 'Sunlit outdoor vows surrounded by vibrant pastel florals and lush greenery.',
  },
  {
    id: 'jonathan-and-mae',
    type: 'video',
    videoSrc: '/images/gallery/jonathan_and_mae.mp4',
    webp: '/images/gallery/jonathan_and_mae_poster.jpg',
    fallback: '/images/gallery/jonathan_and_mae_poster.jpg',
    title: 'Jonathan & Maeann',
    category: 'weddings',
    categoryLabel: 'Wedding Highlight Reel',
    caption: 'Press play to watch a joyful wedding moment with Jonathan & Maeann.',
  },
  {
    id: 'venice-and-kris',
    type: 'image',
    webp: '/images/gallery/venice_and_kris.jpg',
    fallback: '/images/gallery/venice_and_kris.jpg',
    title: 'Venice & Kris',
    category: 'weddings',
    categoryLabel: 'Cultural Garden Wedding',
    caption: 'Hand-embroidered Filipiniana & Barong recessional showered in flower petals.',
  },
  {
    id: 'bride-arrianne',
    type: 'image',
    webp: '/images/gallery/bride_arrianne.jpg',
    fallback: '/images/gallery/bride_arrianne.jpg',
    title: 'Bride Arrianne',
    category: 'weddings',
    categoryLabel: 'Bridal Portrait',
    caption: 'Radiant bridal moment beneath blush-pink ceiling draping before walking down the aisle.',
  },
  {
    id: 'sister-duo',
    type: 'image',
    webp: '/images/gallery/sister_duo.jpg',
    fallback: '/images/gallery/sister_duo.jpg',
    title: 'The Sister Duo',
    category: 'behind-the-scenes',
    categoryLabel: 'Nina & Char On-Site',
    caption: 'Back-to-back and ready to bring another fairytale celebration to life.',
  },
  {
    id: 'sparkler',
    type: 'image',
    webp: '/images/optimized/portfolio2.webp',
    fallback: '/images/optimized/portfolio2.jpg',
    title: 'Midnight Sparkler Exit',
    category: 'weddings',
    categoryLabel: 'Wedding Emcee',
    caption: 'Guiding guests together to give the newlyweds an unforgettable sparkler send-off.',
  },
  {
    id: 'carmina-and-adrianne',
    type: 'image',
    webp: '/images/gallery/carmina_and_adrianne.jpg',
    fallback: '/images/gallery/carmina_and_adrianne.jpg',
    title: 'Carmina & Adrian',
    category: 'weddings',
    categoryLabel: 'Church Ceremony',
    caption: 'Timeless cathedral veil and classic church ceremony moments.',
  },
  {
    id: 'christine-and-raffy-altar',
    type: 'image',
    webp: '/images/gallery/christine_and_raffy.jpg',
    fallback: '/images/gallery/christine_and_raffy.jpg',
    title: 'Christine & Raffy · Altar',
    category: 'weddings',
    categoryLabel: 'Church Wedding',
    caption: 'Sealed with a kiss at the altar surrounded by timeless white florals.',
  },
  {
    id: 'mat-and-cam',
    type: 'image',
    webp: '/images/gallery/mat_and_cam.jpg',
    fallback: '/images/gallery/mat_and_cam.jpg',
    title: 'Matthew & Camille + C&N',
    category: 'behind-the-scenes',
    categoryLabel: 'Couple & Coordinators',
    caption: 'Celebrating a seamless, joyful night together in the reception photobooth.',
  },
  {
    id: 'church-ootd',
    type: 'image',
    webp: '/images/gallery/church_ootd.jpg',
    fallback: '/images/gallery/church_ootd.jpg',
    title: 'The C&N Crew',
    category: 'behind-the-scenes',
    categoryLabel: 'Ceremony Ready',
    caption: 'Our full coordination team arriving ceremony-ready in coordinated Filipiniana neutrals.',
  },
  {
    id: 'orchard-venue',
    type: 'image',
    webp: '/images/gallery/orchard_venue.jpg',
    fallback: '/images/gallery/orchard_venue.jpg',
    title: 'Orchard Venue Team',
    category: 'behind-the-scenes',
    categoryLabel: 'On-Site Team',
    caption: 'All smiles in front of the stone hearth before welcoming reception guests.',
  },
  {
    id: 'rehearsals-m-and-c',
    type: 'image',
    webp: '/images/gallery/rehearsals_m_and_c.jpg',
    fallback: '/images/gallery/rehearsals_m_and_c.jpg',
    title: 'Ceremony Rehearsal',
    category: 'behind-the-scenes',
    categoryLabel: 'Rehearsal Prep',
    caption: 'Walking through every cue with the couple and officiant so wedding day flows effortlessly.',
  },
  {
    id: 'church-decor-setup',
    type: 'image',
    webp: '/images/gallery/church_decor_set_up.jpg',
    fallback: '/images/gallery/church_decor_set_up.jpg',
    title: 'Church Decor Setup',
    category: 'behind-the-scenes',
    categoryLabel: 'Decor Styling',
    caption: 'Fine-tuning every welcome sign and floral touch before guests arrive.',
  },
  {
    id: 'the-assistants',
    type: 'image',
    webp: '/images/gallery/the_assistants.jpg',
    fallback: '/images/gallery/the_assistants.jpg',
    title: 'The Assistants',
    category: 'behind-the-scenes',
    categoryLabel: 'Behind the Scenes',
    caption: 'Bringing good vibes and hustle to outdoor garden setup on a sunny wedding morning.',
  },
  {
    id: 'dancefloor',
    type: 'image',
    webp: '/images/optimized/portfolio3.webp',
    fallback: '/images/optimized/portfolio3.jpg',
    title: 'Milestone Celebration & Hosting',
    category: 'celebrations',
    categoryLabel: 'Emcee & Event Flow',
    caption: 'High-energy crowd hosting, interactive games, and seamless DJ handoffs all night.',
  },
  {
    id: 'birthday',
    type: 'image',
    webp: '/images/optimized/portfolio1.webp',
    fallback: '/images/optimized/portfolio1.jpg',
    title: 'Family Birthday Celebration',
    category: 'celebrations',
    categoryLabel: 'Private Party Hosting',
    caption: 'Bringing multi-generational families together with laughter, warmth, and effortless pacing.',
  },
];

const CURATED_EXHIBITION_IDS = [
  'janina-and-james',
  'jonathan-and-mae',
  'kristin-and-julia',
  'decor-setup-collection',
  'venice-and-kris',
  'c-and-r',
  'arrianne-and-kevin',
] as const;

const CURATED_EXHIBITION: PortfolioItem[] = CURATED_EXHIBITION_IDS.map((id) =>
  PORTFOLIO_ITEMS.find((item) => item.id === id)
).filter((item): item is PortfolioItem => Boolean(item));

const FILTERS: { id: PortfolioCategory; label: string }[] = [
  { id: 'all', label: `All Moments (${PORTFOLIO_ITEMS.length})` },
  { id: 'weddings', label: `Weddings (${PORTFOLIO_ITEMS.filter((i) => i.category === 'weddings').length})` },
  {
    id: 'behind-the-scenes',
    label: `Decor & Behind the Scenes (${PORTFOLIO_ITEMS.filter((i) => i.category === 'behind-the-scenes').length})`,
  },
  {
    id: 'celebrations',
    label: `Celebrations & Emcee (${PORTFOLIO_ITEMS.filter((i) => i.category === 'celebrations').length})`,
  },
];

const PRINT_SHAPES = [
  { widthClass: 'w-[34vw] max-w-[500px]', heightClass: 'h-[52vh] max-h-[520px]' },
  { widthClass: 'w-[27vw] max-w-[400px]', heightClass: 'h-[58vh] max-h-[580px]' },
  { widthClass: 'w-[38vw] max-w-[540px]', heightClass: 'h-[47vh] max-h-[470px]' },
  { widthClass: 'w-[31vw] max-w-[460px]', heightClass: 'h-[55vh] max-h-[550px]' },
  { widthClass: 'w-[34vw] max-w-[490px]', heightClass: 'h-[49vh] max-h-[490px]' },
  { widthClass: 'w-[28vw] max-w-[410px]', heightClass: 'h-[56vh] max-h-[560px]' },
  { widthClass: 'w-[36vw] max-w-[520px]', heightClass: 'h-[50vh] max-h-[500px]' },
];

export function Portfolio() {
  const galleryRunwayRef = useRef<HTMLDivElement>(null);

  const [activeFilter, setActiveFilter] = useState<PortfolioCategory>('all');
  const [showArchive, setShowArchive] = useState(false);
  const [lightboxList, setLightboxList] = useState<PortfolioItem[]>(PORTFOLIO_ITEMS);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [albumIndex, setAlbumIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: galleryRunwayRef,
    offset: ['start start', 'end end'],
  });

  const galleryX = useTransform(scrollYProgress, [0.04, 0.96], ['0%', '-58%']);
  const progressScaleX = useTransform(scrollYProgress, [0.04, 0.96], [0.08, 1]);

  const filteredItems =
    activeFilter === 'all' ? PORTFOLIO_ITEMS : PORTFOLIO_ITEMS.filter((item) => item.category === activeFilter);
  const archiveItems = showArchive || activeFilter !== 'all' ? filteredItems : filteredItems.slice(0, 6);
  const hiddenCount = filteredItems.length - archiveItems.length;

  const activeItem = lightboxIndex !== null ? lightboxList[lightboxIndex] : null;
  const activeAlbumPhoto = activeItem?.album ? activeItem.album[albumIndex] : null;

  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        const current = lightboxList[lightboxIndex];
        if (current?.album) {
          setAlbumIndex((prev) => (prev + 1) % current.album!.length);
        } else {
          setAlbumIndex(0);
          setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % lightboxList.length));
        }
      } else if (e.key === 'ArrowLeft') {
        const current = lightboxList[lightboxIndex];
        if (current?.album) {
          setAlbumIndex((prev) => (prev === 0 ? current.album!.length - 1 : prev - 1));
        } else {
          setAlbumIndex(0);
          setLightboxIndex((prev) => (prev === null ? null : prev === 0 ? lightboxList.length - 1 : prev - 1));
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIndex, lightboxList]);

  const openFromList = (list: PortfolioItem[], index: number) => {
    setLightboxList(list);
    setAlbumIndex(0);
    setLightboxIndex(index);
  };

  const getCursorLabel = (item: PortfolioItem) => {
    if (item.type === 'video') return 'Play Film';
    if (item.album) return `${item.album.length} Looks`;
    return 'View';
  };

  return (
    <section id="portfolio" className="scroll-mt-20 border-t border-ink/10 bg-ivory text-ink">
      {/* Desktop Pinned Horizontal "Paris Gallery" Walk (>= 1024px) */}
      <div
        ref={galleryRunwayRef}
        className="relative hidden h-[270vh] lg:block"
      >
        <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
          {/* Exhibition Top Placard */}
          <div className="mx-auto mb-8 flex w-full max-w-7xl items-end justify-between gap-8 px-14">
            <div>
              <p className="mb-2 text-xs font-medium tracking-[0.18em] text-brass uppercase">
                Curated Exhibition
              </p>
              <MaskedHeadline
                text="Real Celebrations"
                accentText="& Details."
                className="font-heading text-5xl font-normal leading-tight text-ink xl:text-6xl"
              />
            </div>

            <div className="flex max-w-sm flex-col items-end gap-3 text-right">
              <p className="text-sm leading-relaxed text-mutedInk">
                Every frame belongs to real Metro Vancouver couples and families celebrated with Nina &amp; Char.
              </p>
              <div className="flex items-center gap-3 text-xs tracking-[0.14em] text-mutedInk uppercase tabular-figures">
                <span>Gallery Walk · 07 Highlights</span>
                <span className="relative h-px w-24 overflow-hidden bg-ink/15">
                  <motion.span
                    style={{ scaleX: progressScaleX }}
                    className="absolute inset-0 origin-left bg-brass"
                  />
                </span>
              </div>
            </div>
          </div>

          {/* Horizontal Translation Strip */}
          <div className="w-full overflow-visible pl-14">
            <motion.div style={{ x: galleryX }} className="flex w-max items-end gap-10 pr-24">
              {CURATED_EXHIBITION.map((item, idx) => {
                const shape = PRINT_SHAPES[idx % PRINT_SHAPES.length];
                return (
                  <article key={item.id} className={`group shrink-0 ${shape.widthClass}`}>
                    <button
                      type="button"
                      data-cursor={getCursorLabel(item)}
                      onClick={() => openFromList(CURATED_EXHIBITION, idx)}
                      className="block w-full text-left focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-brass"
                    >
                      <div className={`relative w-full overflow-hidden bg-linen ${shape.heightClass}`}>
                        {item.type === 'video' && item.videoSrc ? (
                          <video
                            src={item.videoSrc}
                            poster={item.fallback}
                            muted
                            loop
                            autoPlay
                            playsInline
                            className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <picture className="block h-full w-full">
                            <source srcSet={item.webp} type="image/webp" />
                            <img
                              src={item.fallback}
                              alt={`${item.title} — ${item.categoryLabel}`}
                              loading="eager"
                              decoding="async"
                              className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] ${
                                item.objectPosition === 'center' ? 'object-center' : 'object-top'
                              }`}
                            />
                          </picture>
                        )}

                        <span className="absolute right-3.5 bottom-3.5 flex h-10 w-10 items-center justify-center border border-silk/30 bg-obsidian/75 text-silk opacity-90 transition-colors group-hover:border-champagne group-hover:bg-brass">
                          {item.type === 'video' ? (
                            <Play className="h-4 w-4 fill-current" />
                          ) : item.album ? (
                            <Images className="h-4 w-4" />
                          ) : (
                            <Maximize2 className="h-4 w-4" />
                          )}
                        </span>
                      </div>

                      <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-ink/12 pt-3">
                        <div className="flex items-baseline gap-3">
                          <span className="text-xs font-medium text-brass tabular-figures">
                            0{idx + 1}
                          </span>
                          <h3 className="font-heading text-2xl text-ink xl:text-[1.75rem]">
                            {item.title}
                          </h3>
                        </div>
                        <span className="shrink-0 text-xs text-mutedInk">
                          {item.categoryLabel}
                        </span>
                      </div>
                    </button>
                  </article>
                );
              })}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Horizontal Touch-Snap Reel (< 1024px — Zero Sticky Traps) */}
      <div className="pt-16 pb-6 lg:hidden">
        <div className="mb-8 px-5 sm:px-8">
          <p className="mb-2 text-xs font-medium tracking-[0.18em] text-brass uppercase">
            Curated Exhibition
          </p>
          <MaskedHeadline
            text="Real Celebrations"
            accentText="& Details."
            className="font-heading text-4xl font-normal leading-tight text-ink sm:text-5xl"
          />
          <p className="mt-3 text-base leading-relaxed text-mutedInk">
            Swipe sideways to walk through featured weddings and our 13-look decor collection.
          </p>
        </div>

        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 sm:px-8">
          {CURATED_EXHIBITION.map((item, idx) => (
            <article key={item.id} className="w-[82vw] max-w-[360px] shrink-0 snap-center">
              <button
                type="button"
                onClick={() => openFromList(CURATED_EXHIBITION, idx)}
                className="block w-full text-left"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-linen">
                  {item.type === 'video' && item.videoSrc ? (
                    <video
                      src={item.videoSrc}
                      poster={item.fallback}
                      muted
                      loop
                      autoPlay
                      playsInline
                      className="h-full w-full object-cover object-center"
                    />
                  ) : (
                    <picture className="block h-full w-full">
                      <source srcSet={item.webp} type="image/webp" />
                      <img
                        src={item.fallback}
                        alt={`${item.title} — ${item.categoryLabel}`}
                        loading={idx < 2 ? 'eager' : 'lazy'}
                        decoding="async"
                        className={`h-full w-full object-cover ${
                          item.objectPosition === 'center' ? 'object-center' : 'object-top'
                        }`}
                      />
                    </picture>
                  )}

                  <span className="absolute right-3 bottom-3 flex h-11 w-11 items-center justify-center border border-silk/30 bg-obsidian/80 text-silk">
                    {item.type === 'video' ? (
                      <Play className="h-4 w-4 fill-current" />
                    ) : item.album ? (
                      <Images className="h-4 w-4" />
                    ) : (
                      <Maximize2 className="h-4 w-4" />
                    )}
                  </span>
                </div>

                <div className="mt-3 flex items-baseline justify-between gap-2 border-t border-ink/12 pt-2.5">
                  <h3 className="font-heading text-2xl text-ink">{item.title}</h3>
                  <span className="text-xs text-mutedInk">{item.categoryLabel}</span>
                </div>
              </button>
            </article>
          ))}
        </div>
      </div>

      {/* Complete 20-Moment Archive Index & Filters (All Devices) */}
      <div className="mx-auto max-w-7xl px-5 pt-10 pb-16 sm:px-8 md:pb-24 lg:px-14 lg:pt-8">
        <div className="mb-8 flex flex-col justify-between gap-5 border-t border-ink/10 pt-10 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] text-brass uppercase">
              Complete Visual Archive
            </p>
            <h3 className="mt-1 font-heading text-3xl text-ink sm:text-4xl">
              Explore All {PORTFOLIO_ITEMS.length} Moments
            </h3>
          </div>

          <div
            role="tablist"
            aria-label="Filter archive moments"
            className="flex flex-wrap gap-2"
          >
            {FILTERS.map((f) => {
              const active = activeFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveFilter(f.id);
                    setShowArchive(false);
                    setLightboxIndex(null);
                  }}
                  className={`min-h-[44px] border px-4 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'border-obsidian bg-obsidian text-silk'
                      : 'border-ink/15 bg-transparent text-mutedInk hover:border-ink/40 hover:text-ink'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Borderless Archive Grid */}
        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {archiveItems.map((item, idx) => (
            <article key={item.id} className="group">
              <button
                type="button"
                data-cursor={getCursorLabel(item)}
                onClick={() => openFromList(filteredItems, idx)}
                className="block w-full text-left focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-brass"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-linen">
                  {item.type === 'video' && item.videoSrc ? (
                    <video
                      src={item.videoSrc}
                      poster={item.fallback}
                      muted
                      loop
                      autoPlay
                      playsInline
                      className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <picture className="block h-full w-full">
                      <source srcSet={item.webp} type="image/webp" />
                      <img
                        src={item.fallback}
                        alt={`${item.title} — ${item.categoryLabel}`}
                        loading="lazy"
                        decoding="async"
                        className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] ${
                          item.objectPosition === 'center' ? 'object-center' : 'object-top'
                        }`}
                      />
                    </picture>
                  )}

                  <span className="absolute top-3 left-3 border border-silk/20 bg-obsidian/70 px-2.5 py-1 text-xs font-medium text-silk backdrop-blur-sm">
                    {item.categoryLabel}
                  </span>
                </div>

                <div className="mt-3.5 border-b border-ink/12 pb-3.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="font-heading text-2xl text-ink">{item.title}</h4>
                    {item.album && (
                      <span className="shrink-0 text-xs font-medium text-brass tabular-figures">
                        {item.album.length} looks →
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[15px] leading-relaxed text-mutedInk">{item.caption}</p>
                </div>
              </button>
            </article>
          ))}
        </div>

        {/* Archive Toggle + Instagram Credit */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 pt-2 sm:flex-row">
          {hiddenCount > 0 ? (
            <button
              type="button"
              onClick={() => setShowArchive(true)}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 border border-obsidian bg-obsidian px-7 py-3 text-sm font-medium text-silk transition-colors hover:bg-velvet sm:w-auto"
            >
              View Full Archive ({filteredItems.length} Celebrations &amp; Setups)
              <ArrowUpRight className="h-4 w-4" />
            </button>
          ) : activeFilter === 'all' && showArchive ? (
            <button
              type="button"
              onClick={() => setShowArchive(false)}
              className="inline-flex min-h-[44px] items-center gap-2 border border-ink/20 px-6 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink"
            >
              Condense Archive
              <ChevronUp className="h-4 w-4" />
            </button>
          ) : (
            <span className="text-sm text-mutedInk">Showing {filteredItems.length} moments</span>
          )}

          <a
            href="https://www.instagram.com/eventmanagement.cn?igsh=Z3d3djlocGthNTI5"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-ink underline-offset-4 transition-colors hover:text-brass hover:underline"
          >
            <Instagram className="h-4 w-4 text-brass" />
            Follow @eventmanagement.cn on Instagram
          </a>
        </div>
      </div>

      {/* Museum Lightbox Modal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {activeItem && (
              <>
                <motion.button
                  type="button"
                  aria-label="Close gallery viewer"
                  onClick={() => setLightboxIndex(null)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-[90] bg-obsidian/92 backdrop-blur-sm"
                />
                <div className="pointer-events-none fixed inset-3 z-[95] grid place-items-center sm:inset-6 md:inset-10">
                  <motion.div
                    role="dialog"
                    aria-modal="true"
                    aria-label={activeItem.title}
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    className="pointer-events-auto relative flex max-h-[92vh] w-full max-w-5xl flex-col border border-champagne/30 bg-obsidian text-silk shadow-2xl"
                  >
                    <div className="flex items-center justify-between border-b border-silk/15 px-5 py-4">
                      <div>
                        <p className="text-xs font-medium tracking-[0.14em] text-champagne uppercase">
                          {activeItem.categoryLabel}
                          {activeItem.album ? ` · Photo ${albumIndex + 1} of ${activeItem.album.length}` : ''}
                        </p>
                        <h3 className="font-heading text-2xl text-silk sm:text-3xl">{activeItem.title}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setLightboxIndex(null)}
                        aria-label="Close viewer"
                        className="flex h-11 w-11 items-center justify-center border border-silk/20 text-silk transition-colors hover:border-champagne hover:text-champagne"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>

                    <div className="relative flex min-h-0 flex-1 items-center justify-center bg-black p-2 sm:p-4">
                      {activeItem.type === 'video' && activeItem.videoSrc ? (
                        <video
                          src={activeItem.videoSrc}
                          poster={activeItem.fallback}
                          controls
                          autoPlay
                          playsInline
                          className="max-h-[66vh] w-full object-contain"
                        />
                      ) : activeAlbumPhoto ? (
                        <picture className="flex max-h-[66vh] items-center justify-center">
                          <source srcSet={activeAlbumPhoto.webp} type="image/webp" />
                          <img
                            src={activeAlbumPhoto.fallback}
                            alt={activeAlbumPhoto.caption}
                            className="max-h-[66vh] w-auto object-contain"
                          />
                        </picture>
                      ) : (
                        <picture className="flex max-h-[66vh] items-center justify-center">
                          <source srcSet={activeItem.webp} type="image/webp" />
                          <img
                            src={activeItem.fallback}
                            alt={activeItem.title}
                            className="max-h-[66vh] w-auto object-contain"
                          />
                        </picture>
                      )}

                      <button
                        type="button"
                        aria-label="Previous image"
                        onClick={() => {
                          if (activeItem.album) {
                            setAlbumIndex((prev) => (prev === 0 ? activeItem.album!.length - 1 : prev - 1));
                          } else {
                            setAlbumIndex(0);
                            setLightboxIndex((prev) =>
                              prev === null ? null : prev === 0 ? lightboxList.length - 1 : prev - 1
                            );
                          }
                        }}
                        className="absolute top-1/2 left-3 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-silk/25 bg-obsidian/80 text-silk transition-colors hover:border-champagne hover:text-champagne"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>

                      <button
                        type="button"
                        aria-label="Next image"
                        onClick={() => {
                          if (activeItem.album) {
                            setAlbumIndex((prev) => (prev + 1) % activeItem.album!.length);
                          } else {
                            setAlbumIndex(0);
                            setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % lightboxList.length));
                          }
                        }}
                        className="absolute top-1/2 right-3 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-silk/25 bg-obsidian/80 text-silk transition-colors hover:border-champagne hover:text-champagne"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </div>

                    <div className="border-t border-silk/15 px-5 py-4 text-sm text-silk/85">
                      {activeAlbumPhoto ? activeAlbumPhoto.caption : activeItem.caption}
                    </div>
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
