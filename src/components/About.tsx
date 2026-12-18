import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Compass, Mic, X } from 'lucide-react';
import { MaskedHeadline } from './MaskedHeadline';
import { useModalFocusTrap } from '../hooks/useModalFocusTrap';

type FounderKey = 'nina' | 'char';

const FOUNDER_BIOS: Record<
  FounderKey,
  {
    name: string;
    role: string;
    switchTo: FounderKey;
    switchLabel: string;
    paragraphs: string[];
  }
> = {
  nina: {
    name: 'Meet Nina',
    role: 'Event Planner & Coordinator · C&N Event Management',
    switchTo: 'char',
    switchLabel: "Read Char's Full Story",
    paragraphs: [
      'My passion for event planning began with my own 18th birthday. Together with my sister and a few close friends, I planned and coordinated a meaningful celebration in the front yard of our family home in Vancouver. From designing and printing my own invitations to bringing every little detail together, I discovered how much joy I found in creating memorable experiences.',
      "My interest grew even stronger when I planned my younger sister's 18th birthday. That same year, I began working as a Decorator and Event Assistant at GA&A Events, an experience that helped shape my creativity and passion for the industry. My background in customer service at a print shop also allowed me to develop my graphic design skills. To further strengthen my expertise, I pursued a course in Wedding and Event Management at Vancouver Community College.",
      "In 2020, I had the privilege of coordinating my best friend's wedding, where I also took on the roles of florist and wedding singer, a memorable experience that reflects how much I love going above and beyond for the people I care about.",
      "Today, as an Event Planner and Coordinator at C&N Event Management, I take pride in bringing my clients' visions to life through thoughtful planning, creativity, attention to detail, and genuine care.",
      "For me, event planning is more than organizing timelines and bringing beautiful details together. It's about building connections, understanding each client's unique story, and allowing them to be fully present during life's most precious moments.",
      "There is something incredibly rewarding about knowing that what may be an ordinary workday for me is one of the most extraordinary days in someone else's life.",
      "Whether it's a wedding, a debut, a baby shower, or any meaningful milestone, I would be honoured to be part of your journey and help turn your vision into a celebration you will cherish forever.",
    ],
  },
  char: {
    name: 'Meet Char (Host Char)',
    role: 'Emcee & Coordinator · C&N Event Management',
    switchTo: 'nina',
    switchLabel: "Read Nina's Full Story",
    paragraphs: [
      'What I love most about hosting is feeling the genuine love, happiness, and excitement shared by my clients and their guests. Growing up in the Philippines, I actively participated in various extracurricular activities during my school years, exploring different interests in hopes of discovering my true passion in life. I also had the opportunity to become a brand ambassador for Modess, a brand that promotes feminine confidence. I also spent several years training and working as a television reporter for Balitang Vancouver on Shaw, which later became Philippine News Canada. This experience further developed my confidence, communication skills, and love for connecting with people.',
      'My journey as an emcee began with GA&A Events, where I discovered that hosting was more than just speaking into a microphone. It was about connecting with an audience, creating meaningful experiences, and bringing celebrations to life.',
      'Today, as Host Char and part of C&N Event Management, I specialize in hosting weddings, debuts, birthdays, corporate events, and community celebrations. My hosting style combines elegance, humour, energy, and professionalism. I love interacting with guests, keeping the program flowing seamlessly, and making sure my clients can relax and genuinely enjoy their special day.',
      "What I love most about this profession is knowing that what may be another workday for me is one of the most memorable days in someone else's life. Being trusted to become part of those precious moments is something I will always be grateful for.",
      "For me, hosting isn't just about holding a microphone. It's about creating an atmosphere where everyone feels included, celebrated, and connected.",
      "Whether it's an intimate gathering or a grand celebration, I'm here to turn your special moments into unforgettable memories!",
    ],
  },
};

const TANDEM_ACTS = [
  {
    title: 'Ceremony & Traditions',
    summary: 'Nina guides florals, seating, and Filipino veil, cord, and coin cues while Char welcomes both families warmly.',
  },
  {
    title: 'The Private Room Reveal',
    summary: 'Nina styles candles, signage, and centerpieces behind closed doors while Char keeps cocktail hour flowing outside.',
  },
  {
    title: 'Reception & Send-Off',
    summary: 'Nina syncs kitchen, photo, and video cues from the wings while Char brings Shaw TV broadcast polish to the mic.',
  },
];

interface AboutProps {
  onOpenInquiry: () => void;
}

export function About({ onOpenInquiry }: AboutProps) {
  const [activeBio, setActiveBio] = useState<FounderKey | null>(null);
  const bioDialogRef = useRef<HTMLDivElement>(null);

  useModalFocusTrap(Boolean(activeBio), bioDialogRef);

  useEffect(() => {
    if (!activeBio) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveBio(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeBio]);

  const bioData = activeBio ? FOUNDER_BIOS[activeBio] : null;

  return (
    <section id="about" className="scroll-mt-[var(--header-h,64px)] bg-alabaster py-12 text-ink md:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-14">
        {/* Sister Founders Spread */}
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm bg-linen">
              <picture className="block h-full w-full">
                <source srcSet="/images/optimized/about-nina-char.webp" type="image/webp" />
                <img
                  src="/images/optimized/about-nina-char.jpg"
                  alt="Nina and Char, sisters and founders of C&N Event Management in Vancouver"
                  width={1536}
                  height={1024}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-center"
                />
              </picture>
            </div>
          </div>

          <div className="lg:col-span-6">
            <MaskedHeadline
              text="Two Sisters."
              accentText="One Seamless Day."
              accentClassName="italic text-brass"
              className="font-heading text-4xl font-normal leading-[1.06] text-ink sm:text-5xl lg:text-[3.5rem]"
            />

            <p className="mt-5 max-w-xl text-base leading-relaxed text-mutedInk">
              When your planner and emcee are sisters, every cue flows from one shared playbook. Based in Vancouver, Nina guides logistics and decor while Host Char holds the room with broadcast poise.
            </p>

            <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 md:mt-10 md:gap-8">
              <div className="flex flex-col justify-between border-t border-ink/15 pt-5">
                <div>
                  <div className="mb-2 flex items-center gap-2 text-brass">
                    <Compass className="h-4 w-4" />
                    <span className="text-xs font-medium tracking-[0.12em] uppercase">
                      Planner &amp; Coordinator
                    </span>
                  </div>
                  <h3 className="font-heading text-3xl text-ink">Nina</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-mutedInk">
                    VCC Wedding &amp; Event Management trained · Styling &amp; logistics.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveBio('nina')}
                  className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-ink transition-colors hover:text-brass"
                >
                  Read Bio
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-col justify-between border-t border-ink/15 pt-5">
                <div>
                  <div className="mb-2 flex items-center gap-2 text-brass">
                    <Mic className="h-4 w-4" />
                    <span className="text-xs font-medium tracking-[0.12em] uppercase">
                      Emcee &amp; Coordinator
                    </span>
                  </div>
                  <h3 className="font-heading text-3xl text-ink">
                    Char <span className="font-body text-sm text-mutedInk">(Host Char)</span>
                  </h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-mutedInk">
                    Former Balitang Vancouver TV reporter on Shaw · Hosting &amp; flow.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveBio('char')}
                  className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-ink transition-colors hover:text-brass"
                >
                  Read Bio
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Minimal 3-Act Tandem Strip */}
        <div className="mt-10 border-t border-ink/10 pt-8 md:mt-20 md:pt-12">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-12">
            {TANDEM_ACTS.map((act) => (
              <div key={act.title}>
                <h3 className="font-heading text-2xl text-ink">{act.title}</h3>
                <p className="mt-2.5 text-[15px] leading-relaxed text-mutedInk">
                  {act.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Founder Full Bio Drawer / Modal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {bioData && (
              <>
                <motion.button
                  type="button"
                  aria-label="Close founder bio"
                  onClick={() => setActiveBio(null)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-[90] bg-obsidian/70 backdrop-blur-sm"
                />
                <div className="pointer-events-none fixed inset-x-4 top-6 z-[95] md:inset-0 md:grid md:place-items-center md:p-8">
                  <motion.div
                    ref={bioDialogRef}
                    tabIndex={-1}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="bio-modal-name"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 18 }}
                    className="pointer-events-auto max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-ink/10 bg-alabaster p-6 text-ink shadow-2xl focus:outline-none sm:p-9"
                  >
                    <div className="mb-6 flex items-start justify-between gap-4 border-b border-ink/10 pb-5">
                      <div>
                        <p className="mb-1 text-xs font-medium tracking-[0.14em] text-brass uppercase">
                          {bioData.role}
                        </p>
                        <h3 id="bio-modal-name" className="font-heading italic text-3xl text-ink sm:text-4xl">
                          {bioData.name}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveBio(null)}
                        aria-label="Close founder bio"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors hover:border-ink"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>

                    <div className="space-y-4 text-base leading-relaxed text-mutedInk">
                      {bioData.paragraphs.map((p, idx) => (
                        <p key={idx}>{p}</p>
                      ))}
                    </div>

                    <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-5">
                      <button
                        type="button"
                        onClick={() => setActiveBio(bioData.switchTo)}
                        className="min-h-[44px] text-sm font-medium text-ink transition-colors hover:text-brass"
                      >
                        {bioData.switchLabel} →
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveBio(null);
                          onOpenInquiry();
                        }}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-espresso px-5 py-2.5 text-sm font-medium text-silk transition-colors hover:bg-espressoSoft"
                      >
                        Inquire With Nina &amp; Char
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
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
