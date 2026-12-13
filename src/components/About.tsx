import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Compass, Mic, X } from 'lucide-react';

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
    switchLabel: "Read Char's Full Bio →",
    paragraphs: [
      'My passion for event planning began with my own 18th birthday. Together with my sister and a few close friends, I planned and coordinated a meaningful celebration in the front yard of our family home in Vancouver. From designing and printing my own invitations to bringing every little detail together, I discovered how much joy I found in creating memorable experiences.',
      "My interest grew even stronger when I planned my younger sister's 18th birthday. That same year, I began working as a Decorator and Event Assistant at GA&A Events, an experience that helped shape my creativity and passion for the industry. My background in customer service at a print shop also allowed me to develop my graphic design skills. To further strengthen my expertise, I pursued a course in Wedding and Event Management at Vancouver Community College.",
      "In 2020, I had the privilege of coordinating my best friend's wedding, where I also took on the roles of florist and wedding singer — a memorable experience that reflects how much I love going above and beyond for the people I care about.",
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
    switchLabel: "← Read Nina's Full Bio",
    paragraphs: [
      'What I love most about hosting is feeling the genuine love, happiness, and excitement shared by my clients and their guests. Growing up in the Philippines, I actively participated in various extracurricular activities during my school years, exploring different interests in hopes of discovering my true passion in life. I also had the opportunity to become a brand ambassador for Modess, a brand that promotes feminine confidence. I also spent several years training and working as a television reporter for Balitang Vancouver on Shaw, which later became Philippine News Canada. This experience further developed my confidence, communication skills, and love for connecting with people.',
      'My journey as an emcee began with GA&A Events, where I discovered that hosting was more than just speaking into a microphone. It was about connecting with an audience, creating meaningful experiences, and bringing celebrations to life.',
      'Today, as Host Char and part of C&N Event Management, I specialize in hosting weddings, debuts, birthdays, corporate events, and community celebrations. My hosting style combines elegance, humour, energy, and professionalism. I love interacting with guests, keeping the program flowing seamlessly, and making sure my clients can relax and genuinely enjoy their special day.',
      "What I love most about this profession is knowing that what may be another workday for me is one of the most memorable days in someone else's life. Being trusted to become part of those precious moments is something I will always be grateful for.",
      "For me, hosting isn't just about holding a microphone — it's about creating an atmosphere where everyone feels included, celebrated, and connected.",
      "Whether it's an intimate gathering or a grand celebration, I'm here to turn your special moments into unforgettable memories!",
    ],
  },
};

export function About() {
  const [activeBio, setActiveBio] = useState<FounderKey | null>(null);

  useEffect(() => {
    if (!activeBio) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveBio(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeBio]);

  const bioData = activeBio ? FOUNDER_BIOS[activeBio] : null;

  return (
    <section id="about" className="container mx-auto scroll-mt-24 px-5 py-14 sm:px-6 md:py-24 lg:px-16">
      <div className="flex flex-col items-center gap-14 lg:flex-row">
        {/* 4:3 Framing so both Nina & Char fit naturally */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.8 }}
          className="relative w-full overflow-hidden rounded-3xl border border-white/20 shadow-2xl aspect-[4/3] lg:w-1/2"
        >
          <picture className="block h-full w-full">
            <source srcSet="/images/optimized/about-nina-char.webp" type="image/webp" />
            <img
              src="/images/optimized/about-nina-char.jpg"
              alt="Nina and Char - Founders of C&N Event Management"
              width={1536}
              height={1024}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-center"
            />
          </picture>
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-2xl border border-white/20 bg-black/55 px-5 py-3 backdrop-blur-md">
            <div>
              <p className="font-heading italic text-xl text-white">Nina &amp; Char</p>
              <p className="text-xs text-white/75">Founders · Sister Duo &amp; Coordinator–Emcee Tandem</p>
            </div>
            <span className="rounded-full bg-primary/90 px-3 py-1 text-xs font-semibold text-white">C&amp;N Team</span>
          </div>
        </motion.div>

        <div className="w-full lg:w-1/2">
          <span className="mb-3 inline-block rounded-full border border-white/20 bg-white/5 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white/75">
            Our Story
          </span>
          <motion.h2
            initial={{ opacity: 0, filter: 'blur(10px)', y: 20 }}
            whileInView={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.8 }}
            className="mb-6 font-heading italic text-4xl text-white drop-shadow-md md:text-5xl lg:text-6xl"
          >
            Meet Nina &amp; Char
          </motion.h2>

          <div className="space-y-5 text-base leading-relaxed text-white/85 drop-shadow md:text-lg">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.7, delay: 0.15 }}
            >
              We believe every moment deserves to be celebrated with intention and grace. With a shared passion for creativity and bringing people together, we founded C&amp;N Event Management to turn beautiful visions into reality.
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.7, delay: 0.25 }}
            >
              Every event we touch is crafted with intention, personal care, and meticulous planning. From intimate milestones to full multicultural and Filipino wedding traditions, we honor the beauty and emotion of your most precious celebrations.
            </motion.p>
          </div>

          {/* Role Spotlight Cards with Full Bio Modals */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="liquid-glass flex flex-col rounded-2xl border border-white/20 p-5">
              <div className="mb-2 flex items-center gap-2 text-primary">
                <Compass className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wider">Event Planner &amp; Coordinator</span>
              </div>
              <h3 className="font-heading text-2xl text-white">Nina</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-white/85">
                Trained in Wedding &amp; Event Management at Vancouver Community College with roots at GA&amp;A Events, Nina brings thoughtful planning, creativity, and genuine care to every celebration.
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5 text-xs text-white/80">
                <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5">Vancouver</span>
                <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5">VCC Trained</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveBio('nina')}
                className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white/90 transition-colors hover:text-primary"
              >
                Read Nina&apos;s Full Bio
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="liquid-glass flex flex-col rounded-2xl border border-white/20 p-5">
              <div className="mb-2 flex items-center gap-2 text-primary">
                <Mic className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wider">Emcee &amp; Coordinator</span>
              </div>
              <h3 className="font-heading text-2xl text-white">
                Char <span className="font-body text-sm font-normal text-white/60">(Host Char)</span>
              </h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-white/85">
                Former TV reporter for Balitang Vancouver on Shaw and seasoned GA&amp;A Events emcee, blending elegance, humour, warmth, and seamless program flow.
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5 text-xs text-white/80">
                <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5">Host Char</span>
                <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5">Broadcast &amp; Live MC</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveBio('char')}
                className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white/90 transition-colors hover:text-primary"
              >
                Read Char&apos;s Full Bio
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <p className="mt-6 font-medium text-white">Let&apos;s create something unforgettable together.</p>
        </div>
      </div>

      {/* Founder Full Bio Modal portaled to document.body */}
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
                  className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-sm"
                />
                <div className="fixed inset-x-4 top-6 z-[95] md:inset-0 md:grid md:place-items-center md:p-8 pointer-events-none">
                  <motion.div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="bio-modal-name"
                    initial={{ opacity: 0, y: 24, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 24, scale: 0.98 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className="pointer-events-auto liquid-glass-strong max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/30 p-6 md:p-9"
                  >
                    <div className="mb-6 flex items-start justify-between gap-4 border-b border-white/15 pb-5">
                      <div>
                        <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                          {bioData.role}
                        </p>
                        <h3 id="bio-modal-name" className="font-heading italic text-3xl text-white md:text-4xl">
                          {bioData.name}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveBio(null)}
                        aria-label="Close founder bio"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>

                    <div className="space-y-4 text-base leading-relaxed text-white/85 md:text-[1.05rem]">
                      {bioData.paragraphs.map((paragraph, idx) => (
                        <p key={idx}>{paragraph}</p>
                      ))}
                    </div>

                    <div className="mt-7 flex items-center justify-between border-t border-white/15 pt-5">
                      <button
                        type="button"
                        onClick={() => setActiveBio(bioData.switchTo)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white/80 transition-colors hover:text-primary"
                      >
                        {bioData.switchLabel}
                      </button>
                      <a
                        href="#quote"
                        onClick={() => setActiveBio(null)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary/90"
                      >
                        Work With Us
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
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
