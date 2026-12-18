import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { MaskedHeadline } from './MaskedHeadline';

const faqs = [
  {
    q: "What's the difference between Full Planning, Partial Planning, and Day-of Coordination?",
    a: 'Full Planning covers your wedding from day one: budgeting, vendor sourcing, design logistics, and execution. Partial Planning is ideal if you already booked key vendors (like your venue or photographer) and want us to bridge the gaps. Day-of Coordination steps in during the final stretch to build your master timeline, confirm vendors, run rehearsal, and manage the entire celebration.',
  },
  {
    q: 'Can we bundle Coordination with Wedding Emcee and Decor Setup?',
    a: 'Yes! Many of our couples love booking Nina as coordinator and Char as emcee together. Because we work as a sister tandem, your timeline cues, speeches, music handoffs, and room energy stay completely in sync. You can also add Decor Setup to any planning tier.',
  },
  {
    q: 'Do you have experience with Filipino and multicultural wedding traditions?',
    a: 'Absolutely. We love honoring cultural traditions, including Filipino ceremony elements (veil, cord, coins, candle sponsors, and reception traditions) as well as blended multicultural timelines, ensuring both families feel celebrated and guided every step of the way.',
  },
  {
    q: 'How far in advance should we book for 2027 or 2028?',
    a: 'We are currently booking 2027 and 2028 dates! For Full or Partial Planning, 9 to 18 months out is ideal. For Day-of Coordination or Emcee hosting, 4 to 12 months out gives us plenty of time to secure your date, though we occasionally have closer availability. Reach out anytime to check.',
  },
  {
    q: 'Do you coordinate events other than weddings?',
    a: 'Yes! Alongside weddings, we love planning and hosting debuts, milestone birthdays, baby showers, engagements, private family celebrations, and corporate gatherings.',
  },
  {
    q: 'What happens after I submit a quote inquiry?',
    a: "We'll reply within 24 to 48 hours to confirm our availability for your date and invite you to a relaxed, complimentary discovery chat. From there, we send a transparent custom proposal tailored to your event.",
  },
];

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-[var(--header-h,64px)] bg-alabaster py-12 text-ink md:py-28">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-7 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-14">
        <div className="lg:col-span-5">
          <MaskedHeadline
            text="Common"
            accentText="Questions."
            accentClassName="italic text-brass"
            className="font-heading text-4xl font-normal leading-tight text-ink sm:text-5xl"
          />
          <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-mutedInk">
            Planning timelines, bundling hosting, cultural traditions, and 2027/2028 dates.
          </p>
        </div>

        <div className="divide-y divide-ink/10 border-y border-ink/10 lg:col-span-7">
          {faqs.map((item, i) => {
            const isOpen = openIndex === i;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="flex min-h-[56px] w-full items-center justify-between gap-4 py-4 text-left transition-colors hover:text-brass sm:min-h-[60px] sm:py-5"
                >
                  <span className="font-heading text-xl leading-snug text-ink sm:text-[1.6rem]">
                    {item.q}
                  </span>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ink/15 text-ink">
                    <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: 'easeOut' }}
                      className="overflow-hidden"
                    >
                      <p className="pb-5 text-[15px] leading-relaxed text-mutedInk sm:pb-6 sm:pr-8 sm:text-base">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
