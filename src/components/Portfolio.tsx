import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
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
import { useModalFocusTrap } from '../hooks/useModalFocusTrap';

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
    id: 'jonathan-and-mae',
    type: 'video',
    videoSrc: '/images/gallery/jonathan_and_mae.mp4',
    webp: '/images/gallery/jonathan_and_mae_poster.jpg',
    fallback: '/images/gallery/jonathan_and_mae_poster.jpg',
    title: 'Jonathan & Maeann',
    category: 'weddings',
    categoryLabel: 'Wedding Highlight Film',
    caption: 'Press play to watch a joyful wedding highlight with Jonathan and Maeann.',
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
    caption: 'Full ceremony and reception styling: sweetheart table, lanterns, welcome signage, seating chart, and personal touches.',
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
    id: 'venice-and-kris',
    type: 'image',
    webp: '/images/gallery/venice_and_kris.jpg',
    fallback: '/images/gallery/venice_and_kris.jpg',
    title: 'Venice & Kris',
    category: 'weddings',
    categoryLabel: 'Cultural Garden Wedding',
    caption: 'Hand-embroidered Filipiniana and Barong recessional showered in flower petals.',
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
    caption: 'Sunlit outdoor vows surrounded by pastel florals and lush greenery.',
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
    caption: 'Back-to-back and ready to bring another celebration to life.',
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
    caption: 'Walking through every cue with the couple and officiant so wedding day flows smoothly.',
  },
  {
    id: 'church-decor-setup',
    type: 'image',
    webp: '/images/gallery/church_decor_set_up.jpg',
    fallback: '/images/gallery/church_decor_set_up.jpg',
    title: 'Church Decor Setup',
    category: 'behind-the-scenes',
    categoryLabel: 'Decor Styling',
    caption: 'Fine-tuning welcome signage and floral touches before guests arrive.',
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
    caption: 'Bringing multi-generational families together with laughter, warmth, and smooth pacing.',
  },
];

const FILTERS: { id: PortfolioCategory; label: string }[] = [
  { id: 'all', label: `All (${PORTFOLIO_ITEMS.length})` },
  { id: 'weddings', label: 'Weddings' },
  { id: 'behind-the-scenes', label: 'Decor & Behind the Scenes' },
  { id: 'celebrations', label: 'Hosting' },
];

function LazyPortfolioVideo({ src, poster, title }: { src: string; poster: string; title: string }) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setShouldLoad(true);
            videoRef.current?.play().catch(() => {});
          } else {
            videoRef.current?.pause();
          }
        });
      },
      { rootMargin: '180px 0px' }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [prefersReducedMotion]);

  return (
    <div ref={containerRef} className="relative h-full w-full">
      <img
        src={poster}
        alt={`${title} highlight film preview`}
        loading="eager"
        decoding="async"
        className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
      />
      {!prefersReducedMotion && shouldLoad && (
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          onCanPlay={() => setVideoReady(true)}
          aria-label={`${title} highlight film preview`}
          className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-500 group-hover:scale-[1.03] ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
}

export function Portfolio() {
  const [activeFilter, setActiveFilter] = useState<PortfolioCategory>('all');
  const [showAll, setShowAll] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [albumIndex, setAlbumIndex] = useState(0);
  const lightboxRef = useRef<HTMLDivElement>(null);

  const filteredItems =
    activeFilter === 'all' ? PORTFOLIO_ITEMS : PORTFOLIO_ITEMS.filter((item) => item.category === activeFilter);
  const visibleItems = showAll || activeFilter !== 'all' ? filteredItems : filteredItems.slice(0, 5);
  const hiddenCount = filteredItems.length - visibleItems.length;

  const activeItem = lightboxIndex !== null ? filteredItems[lightboxIndex] : null;
  const activeAlbumPhoto = activeItem?.album ? activeItem.album[albumIndex] : null;

  useModalFocusTrap(Boolean(activeItem), lightboxRef);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        const current = filteredItems[lightboxIndex];
        if (current?.album) {
          setAlbumIndex((prev) => (prev + 1) % current.album!.length);
        } else {
          setAlbumIndex(0);
          setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % filteredItems.length));
        }
      } else if (e.key === 'ArrowLeft') {
        const current = filteredItems[lightboxIndex];
        if (current?.album) {
          setAlbumIndex((prev) => (prev === 0 ? current.album!.length - 1 : prev - 1));
        } else {
          setAlbumIndex(0);
          setLightboxIndex((prev) => (prev === null ? null : prev === 0 ? filteredItems.length - 1 : prev - 1));
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIndex, filteredItems]);

  const openItem = (index: number) => {
    setAlbumIndex(0);
    setLightboxIndex(index);
  };

  return (
    <section id="portfolio" className="scroll-mt-[var(--header-h,64px)] border-t border-ink/10 bg-alabaster py-12 text-ink md:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-14">
        <div className="mb-7 flex flex-col justify-between gap-4 md:mb-12 md:gap-6 lg:flex-row lg:items-end">
          <MaskedHeadline
            text="Selected"
            accentText="Celebrations."
            accentClassName="italic text-brass"
            className="font-heading text-4xl font-normal leading-tight text-ink sm:text-5xl lg:text-[3.75rem]"
          />

          <div
            role="tablist"
            aria-label="Filter celebrations"
            className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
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
                    setShowAll(false);
                    setLightboxIndex(null);
                  }}
                  className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'border-espresso bg-espresso text-silk'
                      : 'border-ink/15 bg-transparent text-mutedInk hover:border-ink/35 hover:text-ink'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Unified Editorial Lookbook Grid (compact 2-col lookbook on mobile, 5-card flush spreads on desktop) */}
        <div
          className={
            activeFilter === 'all'
              ? 'grid grid-cols-2 gap-x-3.5 gap-y-6 sm:gap-x-6 sm:gap-y-8 md:grid-cols-2 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-12'
              : 'grid grid-cols-2 gap-x-3.5 gap-y-6 sm:gap-x-6 sm:gap-y-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12'
          }
        >
          {visibleItems.map((item, idx) => {
            const colSpan =
              activeFilter !== 'all'
                ? ''
                : idx % 5 === 0
                  ? 'col-span-2 md:col-span-1 lg:col-span-7'
                  : idx % 5 === 1
                    ? 'lg:col-span-5'
                    : 'lg:col-span-4';

            const aspectClass =
              activeFilter !== 'all'
                ? 'aspect-[4/5]'
                : idx % 5 === 0
                  ? 'aspect-[16/10] sm:aspect-[16/11]'
                  : idx % 5 === 1
                    ? 'aspect-[4/5] lg:aspect-[4/3]'
                    : 'aspect-[4/5]';

            return (
              <article key={item.id} className={`group ${colSpan}`}>
                <button
                  type="button"
                  onClick={() => openItem(idx)}
                  className="block w-full text-left focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-brass"
                >
                  <div className={`relative w-full overflow-hidden rounded-sm bg-linen ${aspectClass}`}>
                    {item.type === 'video' && item.videoSrc ? (
                      <LazyPortfolioVideo
                        src={item.videoSrc}
                        poster={item.fallback}
                        title={item.title}
                      />
                    ) : (
                      <picture className="block h-full w-full">
                        <source srcSet={item.webp} type="image/webp" />
                        <img
                          src={item.fallback}
                          alt={`${item.title}, ${item.categoryLabel}`}
                          loading={idx < 5 ? 'eager' : 'lazy'}
                          decoding="async"
                          className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] ${
                            item.objectPosition === 'center' ? 'object-center' : 'object-top'
                          }`}
                        />
                      </picture>
                    )}

                    <span className="absolute right-2.5 bottom-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-silk/35 bg-obsidian/70 text-silk backdrop-blur-sm transition-colors group-hover:border-champagne group-hover:bg-espresso sm:right-3.5 sm:bottom-3.5 sm:h-10 sm:w-10">
                      {item.type === 'video' ? (
                        <Play className="ml-0.5 h-3.5 w-3.5 fill-current sm:h-4 sm:w-4" />
                      ) : item.album ? (
                        <Images className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      ) : (
                        <Maximize2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      )}
                    </span>
                  </div>

                  <div className="mt-2.5 flex flex-col gap-0.5 border-b border-ink/10 pb-2.5 sm:mt-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4 sm:pb-3">
                    <h3 className="font-heading text-lg leading-snug text-ink sm:text-2xl">{item.title}</h3>
                    <span className="text-xs font-medium text-mutedInk sm:shrink-0">
                      {item.categoryLabel}
                    </span>
                  </div>
                </button>
              </article>
            );
          })}
        </div>

        {/* Clean Expand + Instagram Row */}
        <div className="mt-8 flex flex-col items-center justify-between gap-3 pt-1 sm:mt-12 sm:flex-row sm:gap-4 sm:pt-2">
          {hiddenCount > 0 ? (
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-espresso px-7 py-3 text-sm font-medium text-silk transition-colors hover:bg-espressoSoft sm:w-auto"
            >
              View All {filteredItems.length} Moments
              <ArrowUpRight className="h-4 w-4" />
            </button>
          ) : activeFilter === 'all' && showAll ? (
            <button
              type="button"
              onClick={() => setShowAll(false)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-ink/20 px-6 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink"
            >
              Show Highlights
              <ChevronUp className="h-4 w-4" />
            </button>
          ) : (
            <span className="text-sm text-mutedInk">Showing {filteredItems.length} moments</span>
          )}

          <a
            href="https://www.instagram.com/eventmanagement.cn?igsh=Z3d3djlocGthNTI5"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-ink transition-colors hover:text-brass"
          >
            <Instagram className="h-4 w-4 text-brass" />
            @eventmanagement.cn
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
                  className="fixed inset-0 z-[90] bg-obsidian/90 backdrop-blur-sm"
                />
                <div className="pointer-events-none fixed inset-3 z-[95] grid place-items-center sm:inset-6 md:inset-10">
                  <motion.div
                    ref={lightboxRef}
                    tabIndex={-1}
                    role="dialog"
                    aria-modal="true"
                    aria-label={activeItem.title}
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    className="pointer-events-auto relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-lg border border-champagne/25 bg-obsidian text-silk shadow-2xl focus:outline-none"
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
                        className="flex h-11 w-11 items-center justify-center rounded-full border border-silk/20 text-silk transition-colors hover:border-champagne hover:text-champagne"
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
                              prev === null ? null : prev === 0 ? filteredItems.length - 1 : prev - 1
                            );
                          }
                        }}
                        className="absolute top-1/2 left-3 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-silk/25 bg-obsidian/80 text-silk transition-colors hover:border-champagne hover:text-champagne"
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
                            setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % filteredItems.length));
                          }
                        }}
                        className="absolute top-1/2 right-3 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-silk/25 bg-obsidian/80 text-silk transition-colors hover:border-champagne hover:text-champagne"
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
