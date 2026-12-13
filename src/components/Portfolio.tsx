import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, ChevronUp, Images, Instagram, Maximize2, Play, X } from 'lucide-react';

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
    categoryLabel: 'Decor Styling',
    caption: 'Full ceremony & reception styling — sweetheart table, lanterns, welcome signage, seating chart, and custom details.',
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

const FILTERS: { id: PortfolioCategory; label: string }[] = [
  { id: 'all', label: `All Moments (${PORTFOLIO_ITEMS.length})` },
  { id: 'weddings', label: `Weddings (${PORTFOLIO_ITEMS.filter((i) => i.category === 'weddings').length})` },
  {
    id: 'behind-the-scenes',
    label: `Team & Behind the Scenes (${PORTFOLIO_ITEMS.filter((i) => i.category === 'behind-the-scenes').length})`,
  },
  {
    id: 'celebrations',
    label: `Celebrations & Emcee (${PORTFOLIO_ITEMS.filter((i) => i.category === 'celebrations').length})`,
  },
];

export function Portfolio() {
  const [activeFilter, setActiveFilter] = useState<PortfolioCategory>('all');
  const [showAll, setShowAll] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [albumIndex, setAlbumIndex] = useState(0);

  const filteredItems =
    activeFilter === 'all' ? PORTFOLIO_ITEMS : PORTFOLIO_ITEMS.filter((item) => item.category === activeFilter);

  const visibleItems = activeFilter === 'all' && !showAll ? filteredItems.slice(0, 8) : filteredItems;

  const currentItem = lightboxIndex !== null ? filteredItems[lightboxIndex] ?? null : null;
  const currentAlbum = currentItem?.type === 'album' && currentItem.album?.length ? currentItem.album : null;
  const currentAlbumPhoto = currentAlbum ? currentAlbum[albumIndex] ?? currentAlbum[0] : null;

  const openLightbox = (idx: number) => {
    setLightboxIndex(idx);
    setAlbumIndex(0);
  };

  const stepAlbum = (dir: number) => {
    if (!currentAlbum) return;
    setAlbumIndex((prev) => (prev + dir + currentAlbum.length) % currentAlbum.length);
  };

  const stepItem = (dir: number) => {
    setLightboxIndex((prev) => {
      if (prev === null) return null;
      return (prev + dir + filteredItems.length) % filteredItems.length;
    });
    setAlbumIndex(0);
  };

  const stepLightbox = (dir: number) => {
    if (currentAlbum) {
      stepAlbum(dir);
      return;
    }
    stepItem(dir);
  };

  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        if (currentAlbum) {
          setAlbumIndex((prev) => (prev + 1) % currentAlbum.length);
        } else {
          setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % filteredItems.length));
        }
      } else if (e.key === 'ArrowLeft') {
        if (currentAlbum) {
          setAlbumIndex((prev) => (prev - 1 + currentAlbum.length) % currentAlbum.length);
        } else {
          setLightboxIndex((prev) => (prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length));
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxIndex, filteredItems.length, currentAlbum]);

  return (
    <section
      id="portfolio"
      className="container mx-auto my-8 scroll-mt-24 rounded-3xl border border-white/20 liquid-glass px-5 py-14 shadow-lg sm:px-6 md:my-12 md:py-20 lg:px-14"
    >
      <div className="mb-10 flex flex-col items-center text-center">
        <span className="mb-3 inline-block rounded-full border border-white/20 bg-white/5 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white/75">
          Real Moments
        </span>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          className="mb-4 font-heading italic text-4xl text-white drop-shadow-md md:text-5xl"
        >
          Our Portfolio
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ delay: 0.1 }}
          className="max-w-2xl text-white/80 drop-shadow"
        >
          A look at the moments we&apos;ve brought to life — each one crafted with care, creativity, and intention.
        </motion.p>

        {/* Filter Pills */}
        <div className="mt-7 flex flex-wrap justify-center gap-2">
          {FILTERS.map((f) => {
            const active = activeFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setActiveFilter(f.id);
                  setLightboxIndex(null);
                }}
                className={`min-h-[44px] rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all sm:px-5 ${
                  active
                    ? 'border-primary bg-primary text-white'
                    : 'border-white/20 bg-white/5 text-white/80 hover:bg-white/15 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Balanced Editorial Gallery Grid (2-up on mobile for half the scroll) */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {visibleItems.map((item, idx) => {
          const isVideo = item.type === 'video';
          const isAlbum = item.type === 'album' && Boolean(item.album?.length);
          return (
            <motion.button
              key={item.id}
              type="button"
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ delay: Math.min(idx * 0.05, 0.3), duration: 0.45 }}
              onClick={() => openLightbox(idx)}
              className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/20 text-left shadow-lg"
            >
              <picture className="block h-full w-full">
                <source srcSet={item.webp} type={item.webp.endsWith('.webp') ? 'image/webp' : 'image/jpeg'} />
                <img
                  src={item.fallback}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  className={`h-full w-full object-cover ${item.objectPosition === 'center' ? 'object-center' : 'object-top'} transition-transform duration-700 group-hover:scale-105`}
                />
              </picture>
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-95" />

              {isVideo && (
                <>
                  <div className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-primary/90 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-white shadow-md sm:top-3.5 sm:left-3.5 sm:px-3">
                    <Play className="h-3 w-3 fill-current" />
                    Video Reel
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/40 bg-black/45 text-white shadow-2xl backdrop-blur-md transition-transform duration-300 group-hover:scale-110 group-hover:bg-primary/90">
                      <Play className="ml-0.5 h-6 w-6 fill-current" />
                    </span>
                  </div>
                </>
              )}

              {isAlbum && item.album && (
                <div className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-primary/90 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-white shadow-md backdrop-blur-md sm:top-3.5 sm:left-3.5 sm:px-3">
                  <Images className="h-3 w-3" />
                  {item.album.length} Photos
                </div>
              )}

              <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4">
                <span className="inline-block rounded-full border border-white/25 bg-black/55 px-2.5 py-0.5 text-xs font-medium uppercase tracking-wider text-white/95 backdrop-blur-md">
                  {item.categoryLabel}
                </span>
                <div className="mt-1.5 flex items-end justify-between gap-2 sm:mt-2">
                  <div className="min-w-0">
                    <h3 className="truncate font-heading italic text-lg text-white sm:text-2xl">{item.title}</h3>
                    <p className="mt-0.5 hidden line-clamp-1 text-xs text-white/80 sm:block">{item.caption}</p>
                  </div>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur-md transition-transform group-hover:scale-110">
                    {isVideo ? (
                      <Play className="h-3.5 w-3.5" />
                    ) : isAlbum ? (
                      <Images className="h-3.5 w-3.5" />
                    ) : (
                      <Maximize2 className="h-3.5 w-3.5" />
                    )}
                  </span>
                </div>
              </div>
            </motion.button>
          );
        })}

        {/* Instagram CTA Tile when showing full gallery or filtered tab */}
        {(showAll || activeFilter !== 'all') && (
          <a
            href="https://www.instagram.com/eventmanagement.cn?igsh=Z3d3djlocGthNTI5"
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-2xl border border-white/20 bg-gradient-to-br from-primary/25 via-[#1f3444]/60 to-black/45 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-white/40"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white">
                <Instagram className="h-5 w-5" />
              </span>
              <ArrowUpRight className="h-5 w-5 text-white/70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-white/70">Follow Along</p>
              <h3 className="mt-1 font-heading italic text-2xl text-white">More Real Events</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-white/75">
                Behind-the-scenes reels, wedding highlights, and recent celebrations on{' '}
                <span className="font-semibold text-white">@eventmanagement.cn</span>
              </p>
            </div>
          </a>
        )}
      </div>

      {/* Show All / Show Fewer Toggle */}
      {activeFilter === 'all' && filteredItems.length > 8 && (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="liquid-glass inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/30 px-8 py-3 text-sm font-medium text-white shadow-lg transition-colors hover:bg-white/15"
          >
            {showAll ? (
              <>
                Show Highlights Only
                <ChevronUp className="h-4 w-4 text-primary" />
              </>
            ) : (
              <>
                Explore All {filteredItems.length} Moments
                <Images className="h-4 w-4 text-primary" />
              </>
            )}
          </button>
        </div>
      )}

      {/* Lightbox Modal portaled to document.body (fixes iOS Safari backdrop-filter fixed positioning) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {currentItem && lightboxIndex !== null && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                role="dialog"
                aria-modal="true"
                aria-label="Portfolio media viewer"
                className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4"
                onClick={() => setLightboxIndex(null)}
              >
                <button
                  type="button"
                  aria-label="Close media viewer"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex(null);
                  }}
                  className="touch-manipulation absolute top-5 right-5 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white transition-colors hover:bg-white/20"
                >
                  <X className="h-6 w-6" />
                </button>

                <button
                  type="button"
                  aria-label="Previous item"
                  onClick={(e) => {
                    e.stopPropagation();
                    stepLightbox(-1);
                  }}
                  className="touch-manipulation absolute left-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white transition-colors hover:bg-white/20 md:left-8"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>

                <button
                  type="button"
                  aria-label="Next item"
                  onClick={(e) => {
                    e.stopPropagation();
                    stepLightbox(1);
                  }}
                  className="touch-manipulation absolute right-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white transition-colors hover:bg-white/20 md:right-8"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>

                <div
                  className="flex max-h-[92vh] w-full max-w-5xl flex-col items-center px-10 sm:px-14"
                  onClick={(e) => e.stopPropagation()}
                >
                  {currentItem.type === 'video' && currentItem.videoSrc ? (
                    <video
                      key={currentItem.id}
                      src={currentItem.videoSrc}
                      poster={currentItem.fallback}
                      controls
                      autoPlay
                      playsInline
                      preload="metadata"
                      className="max-h-[75vh] max-w-full rounded-xl bg-black shadow-2xl"
                    />
                  ) : currentAlbum && currentAlbumPhoto ? (
                    <motion.picture
                      key={`${currentItem.id}-${albumIndex}`}
                      initial={{ scale: 0.96, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.96, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-center justify-center"
                    >
                      <source srcSet={currentAlbumPhoto.webp} type="image/webp" />
                      <img
                        src={currentAlbumPhoto.fallback}
                        alt={`${currentItem.title} — ${albumIndex + 1} of ${currentAlbum.length}`}
                        className="max-h-[66vh] max-w-full rounded-xl object-contain shadow-2xl"
                      />
                    </motion.picture>
                  ) : (
                    <motion.picture
                      key={currentItem.id}
                      initial={{ scale: 0.94, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.94, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-center justify-center"
                    >
                      <source
                        srcSet={currentItem.webp}
                        type={currentItem.webp.endsWith('.webp') ? 'image/webp' : 'image/jpeg'}
                      />
                      <img
                        src={currentItem.fallback}
                        alt={currentItem.title}
                        className="max-h-[75vh] max-w-full rounded-xl object-contain shadow-2xl"
                      />
                    </motion.picture>
                  )}

                  <div className="mt-4 flex flex-col items-center gap-1 text-center">
                    <p className="font-heading italic text-2xl text-white">{currentItem.title}</p>
                    <p className="max-w-xl text-xs text-white/80">
                      {currentAlbumPhoto ? currentAlbumPhoto.caption : currentItem.caption}
                    </p>
                    <p className="text-[11px] uppercase tracking-widest text-white/60">
                      {currentAlbum
                        ? `${currentItem.categoryLabel} · Photo ${albumIndex + 1} / ${currentAlbum.length}`
                        : `${currentItem.categoryLabel} · ${lightboxIndex + 1} / ${filteredItems.length}`}
                    </p>
                  </div>

                  {currentAlbum && (
                    <div className="mt-3 flex max-w-full items-center gap-2 overflow-x-auto px-2 pb-1">
                      {currentAlbum.map((photo, thumbIdx) => {
                        const isActive = thumbIdx === albumIndex;
                        return (
                          <button
                            key={photo.fallback}
                            type="button"
                            aria-label={`View decor photo ${thumbIdx + 1}`}
                            onClick={() => setAlbumIndex(thumbIdx)}
                            className={`touch-manipulation relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                              isActive
                                ? 'scale-105 border-primary opacity-100 shadow-lg'
                                : 'border-white/20 opacity-55 hover:opacity-90'
                            }`}
                          >
                            <picture className="block h-full w-full">
                              <source srcSet={photo.webp} type="image/webp" />
                              <img
                                src={photo.fallback}
                                alt=""
                                loading="lazy"
                                className="h-full w-full object-cover"
                              />
                            </picture>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
