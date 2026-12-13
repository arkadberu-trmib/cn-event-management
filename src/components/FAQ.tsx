import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    q: "What's the difference between Full Planning, Partial Planning, and Day-of Coordination?",
    a: 'Full Planning covers your wedding from day one—budgeting, vendor sourcing, design logistics, and execution. Partial Planning is ideal if you already booked key vendors (like your venue or photographer) and want us to bridge the gaps. Day-of Coordination steps in during the final stretch to build your master timeline, confirm vendors, run rehearsal, and manage the entire celebration.',
  },
  {
    q: 'Can we bundle Coordination with Wedding Emcee and Decor Setup?',
    a: 'Yes! Many of our couples love booking Nina as coordinator and Char as emcee together—since we work as a sister tandem, your timeline cues, speeches, music handoffs, and room energy stay completely in sync. You can also add Decor Setup to any planning tier.',
  },
  {
    q: 'Do you have experience with Filipino and multicultural wedding traditions?',
    a: 'Absolutely. We love honoring cultural traditions—including Filipino ceremony elements (veil, cord, coins, candle sponsors, and reception traditions) as well as blended multicultural timelines—ensuring both families feel celebrated and guided every step of the way.',
  },
  {
    q: 'How far in advance should we book for 2027 or 2028?',
    a: 'We are currently booking 2027 and 2028 dates! For Full or Partial Planning, 9–18 months out is ideal. For Day-of Coordination or Emcee hosting, 4–12 months out gives us plenty of time to secure your date, though we occasionally have closer availability—reach out anytime to check.',
  },
  {
    q: 'Do you coordinate events other than weddings?',
    a: 'Yes! Alongside weddings, we love planning and hosting debuts, milestone birthdays, baby showers, engagements, private family celebrations, and corporate gatherings.',
  },
  {
    q: 'What happens after I submit a quote inquiry?',
    a: "We'll reply within 24–48 hours to confirm our availability for your date and invite you to a relaxed, complimentary discovery chat. From there, we send a transparent custom proposal tailored to your event.",
  },
];

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="container mx-auto scroll-mt-24 px-5 py-14 sm:px-6 md:py-20 lg:px-16">
      <div className="mx-auto max-w-4xl">
        <div className="mb-9 text-center md:mb-12">
          <span className="mb-3 inline-block rounded-full border border-white/20 bg-white/5 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white/75">
            Common Questions
          </span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            className="mb-4 font-heading italic text-4xl text-white drop-shadow-md md:text-5xl"
          >
            Frequently Asked Questions
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ delay: 0.1 }}
            className="mx-auto max-w-2xl text-white/80 drop-shadow"
          >
            Everything couples and hosts usually ask before reaching out—and we&apos;re always happy to chat through the details.
          </motion.p>
        </div>

        <div className="space-y-3.5">
          {faqs.map((item, i) => {
            const isOpen = openIndex === i;
            return (
              <motion.div
                key={item.q}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ delay: i * 0.05, duration: 0.45 }}
                className="liquid-glass rounded-2xl border border-white/20 transition-colors hover:border-white/30"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <span className="font-heading text-xl text-white md:text-2xl">{item.q}</span>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white/80">
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: 'easeOut' }}
                      className="overflow-hidden"
                    >
                      <p className="border-t border-white/10 px-6 pb-5 pt-4 text-sm leading-relaxed text-white/80 md:text-base">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
