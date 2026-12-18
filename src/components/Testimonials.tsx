import { FormEvent, TouchEvent, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Send,
  Star,
  X,
} from 'lucide-react';
import emailjs from '@emailjs/browser';
import { MaskedHeadline } from './MaskedHeadline';
import { useModalFocusTrap } from '../hooks/useModalFocusTrap';

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
const TO_EMAIL = 'eventmanagement.cn@gmail.com';
const SUBMIT_COOLDOWN_MS = 30000;
const MIN_HUMAN_SUBMIT_MS = 500;
const sanitizeHeaderLine = (value: string, maxLen: number) =>
  value.replace(/[\r\n]+/g, ' ').trim().slice(0, maxLen);

type FormState = 'idle' | 'loading' | 'success' | 'error';
type Testimonial = {
  excerpt: string;
  fullNote: string;
  author: string;
  event: string;
};

const isEmailJsConfigured =
  SERVICE_ID &&
  TEMPLATE_ID &&
  PUBLIC_KEY &&
  SERVICE_ID !== 'your_service_id' &&
  TEMPLATE_ID !== 'your_template_id' &&
  PUBLIC_KEY !== 'your_public_key';

const testimonials: Testimonial[] = [
  {
    excerpt:
      'From the planning stage until the end of the celebration, everything was organized and stress-free because of your hard work.',
    fullNote:
      "Thank you both so much for making our wedding so special! ❤️ From the planning stage until the end of the celebration, everything was organized and stress-free because of your hard work.\n\nOur coordinator made sure everything ran smoothly, and our emcee kept the program fun, lively, and engaging. You both made us and our guests feel comfortable and truly enjoy every moment.\n\nWe couldn't have asked for a better team. Thank you for your professionalism, kindness, and dedication. We highly recommend you to any couple looking for an amazing wedding coordinator and emcee! 🥰",
    author: 'Carla & Fritz',
    event: 'Wedding',
  },
  {
    excerpt:
      'They made the event so incredible. So professional and such wonderful personalities. I strongly recommend them for any event.',
    fullNote:
      'Thank you so much to the sister duo and tandem! Host Char as MC and Nina as my coordinator. They were an absolute pleasure planning and attending my wedding. They made the event so incredible! So professional and such wonderful personalities. I strongly recommend them for any event. Thank you both for making my day so special. Fantastic job!',
    author: 'Joy & Mike',
    event: 'Wedding',
  },
  {
    excerpt:
      'From start to finish, they were so on top of things and kept me relaxed and stress-free. You cannot go wrong with hiring the C&N Events team!',
    fullNote:
      "Nina and Noel were absolutely amazing. If there were any problems at my wedding, I didn't know about them. From start to finish, they were just so on top of things and kept me relaxed and stress-free. You cannot go wrong with hiring the C&N Events team!",
    author: 'Erica He',
    event: 'Wedding',
  },
  {
    excerpt:
      'Their presence brought us so much peace of mind, and everything they did behind the scenes made our day feel seamless, organized, and stress-free.',
    fullNote:
      "We couldn't have had a better experience with Nina and Char, and the entire C&N management team in helping make our wedding day so special! Their support, guidance, and hard work throughout this entire process meant more to us than we could ever properly put into words. Even with some hiccups leading up to our big day, they remained professional, flexible, and catered to all our needs. Their presence brought us so much peace of mind, and everything they did behind the scenes helped make our day feel seamless, organized, and stress-free for us and our families.\n\nBecause of them, we were able to truly be present and enjoy every moment without worrying about everything happening around us. And a huge thank you for helping bring our vision to life so beautifully. We truly could not have done it without them. To anyone looking for a wedding coordinator you can trust, we highly recommend them!",
    author: 'Sidney & Levi',
    event: 'Wedding',
  },
  {
    excerpt:
      'From keeping things organized to bringing warmth, energy and laughter to our day, you both made the day feel joyful and truly unforgettable.',
    fullNote:
      "Thank you for being such an incredible part of our day!\n\nFrom keeping things organized to bringing warmth, energy and laughter to our day, you both made the day feel joyful & truly unforgettable. Thank you for being there during my momentary freak outs! Thank you for caring about our day like its your own. Your support, kindness and dedication meant more to us than words can express. We love you!!",
    author: 'Arrianne & Kevin',
    event: 'Wedding',
  },
  {
    excerpt:
      'From day-of coordination, to emceeing, to the decor setup, every detail was executed flawlessly. We were able to be fully present and enjoy every moment.',
    fullNote:
      "Our wedding day was absolutely perfect, and we owe so much of that to this incredible team. From day-of coordination, to emceeing, to the decor setup, every detail was executed flawlessly.\n\nThey took the time to truly listen to our vision, understand what was important to us, and then somehow exceeded every expectation we had. Not only did they bring our ideas to life, but they also added their own creative touches that elevated everything beyond what we could have imagined.\n\nThroughout the entire process, they were professional, organized, attentive, and genuinely invested in making our day special. On the wedding day itself, we were able to be fully present and enjoy every moment because we knew everything was in capable hands. Any stress or concerns we had simply disappeared as they seamlessly managed every detail behind the scenes.\n\nOur guests continuously commented on how beautiful everything looked, how smoothly the event flowed, and how warm and engaging the atmosphere felt. Their dedication, hard work, and passion were evident in every aspect of the celebration.\n\nWe are incredibly grateful for everything they did to make our wedding unforgettable. If you're looking for a team that is reliable, talented, creative, and truly cares about making your vision come to life, we cannot recommend them highly enough. Thank you for helping create memories that we will cherish for the rest of our lives!!",
    author: 'Maeann & Jonathan',
    event: 'Wedding',
  },
  {
    excerpt:
      'C&N was easy to communicate with and very understanding of what we wanted. They listened to our vision and requests carefully.',
    fullNote:
      'C&N was easy to communicate with and very understanding of what we wanted. They listened to our vision and requests carefully, and the overall experience was great from start to finish!',
    author: 'Francesca & Jon',
    event: 'Baby Shower',
  },
  {
    excerpt:
      'Because of Nina and Char, my husband and I were able to fully enjoy and be present in every moment of our wedding without any worries.',
    fullNote:
      "From the moment we hired CN Event Management, Nina was with us every step of the way. She made sure every detail was thoughtfully planned and covered before our big day, especially when we incorporated Filipino traditions into our wedding. We truly appreciated their guidance, expertise, and attention to cultural details throughout the process.\n\nBecause of Nina and Char, my husband and I were able to fully enjoy and be present in every moment of our wedding without any worries. They are incredibly organized, proactive, and excellent problem-solvers. We're so grateful for all their hard work and would absolutely love to work with them again in the future!",
    author: 'Matthew & Camille',
    event: 'Wedding',
  },
];

export function Testimonials() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedTestimonial, setSelectedTestimonial] = useState<Testimonial | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(1);
  const [formState, setFormState] = useState<FormState>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const fullNoteRef = useRef<HTMLDivElement>(null);
  const shareModalRef = useRef<HTMLDivElement>(null);
  const modalOpenedAtRef = useRef<number>(0);
  const lastSubmittedAtRef = useRef<number>(0);
  const touchStartX = useRef(0);

  useModalFocusTrap(Boolean(selectedTestimonial), fullNoteRef);
  useModalFocusTrap(isOpen, shareModalRef);
  const [form, setForm] = useState({
    name: '',
    email: '',
    event: '',
    message: '',
    permission: false,
  });

  useEffect(() => {
    const updateVisibleCount = () => {
      if (window.innerWidth >= 1024) setVisibleCount(3);
      else if (window.innerWidth >= 768) setVisibleCount(2);
      else setVisibleCount(1);
    };
    updateVisibleCount();
    window.addEventListener('resize', updateVisibleCount);
    return () => window.removeEventListener('resize', updateVisibleCount);
  }, []);

  const maxIndex = Math.max(testimonials.length - visibleCount, 0);
  const clampedIndex = Math.min(activeIndex, maxIndex);

  useEffect(() => {
    if (!selectedTestimonial && !isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedTestimonial(null);
        setIsOpen(false);
        setFormState('idle');
        setErrorMessage('');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedTestimonial, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, type, value } = e.target;
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const rotateTestimonials = (direction: 'left' | 'right') => {
    setActiveIndex((prev) => {
      const current = Math.min(prev, maxIndex);
      if (maxIndex === 0) return 0;
      if (direction === 'left') return current === 0 ? maxIndex : current - 1;
      return current >= maxIndex ? 0 : current + 1;
    });
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.changedTouches[0].screenX;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const diff = e.changedTouches[0].screenX - touchStartX.current;
    if (Math.abs(diff) > 45) rotateTestimonials(diff < 0 ? 'right' : 'left');
  };

  const visibleTestimonials = testimonials.slice(clampedIndex, clampedIndex + visibleCount);
  const startNum = clampedIndex + 1;
  const endNum = Math.min(clampedIndex + visibleCount, testimonials.length);

  const closeForm = () => {
    setIsOpen(false);
    setFormState('idle');
    setErrorMessage('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (honeypot.trim() !== '' || (modalOpenedAtRef.current && Date.now() - modalOpenedAtRef.current < MIN_HUMAN_SUBMIT_MS)) {
      setFormState('success');
      return;
    }

    if (lastSubmittedAtRef.current && Date.now() - lastSubmittedAtRef.current < SUBMIT_COOLDOWN_MS) {
      setErrorMessage('Please wait a moment before sending another love note.');
      setFormState('error');
      return;
    }

    const cleanName = sanitizeHeaderLine(form.name, 120);
    const cleanEmail = sanitizeHeaderLine(form.email, 180);
    const cleanEvent = sanitizeHeaderLine(form.event, 120) || 'Not specified';
    const cleanMessage = form.message.trim().slice(0, 3000);

    if (!cleanName || !cleanEmail || !cleanMessage) {
      setErrorMessage('Please complete all required fields.');
      setFormState('error');
      return;
    }

    setFormState('loading');
    setErrorMessage('');

    const fullMessage = [
      'New love note submission',
      '',
      `Name: ${cleanName}`,
      `Email: ${cleanEmail}`,
      `Event: ${cleanEvent}`,
      `Permission to feature publicly: ${form.permission ? 'Yes' : 'No'}`,
      '',
      'Love Note:',
      cleanMessage,
    ].join('\n');

    try {
      if (!isEmailJsConfigured) throw new Error('UNCONFIGURED');

      await emailjs.send(
        SERVICE_ID,
        TEMPLATE_ID,
        {
          to_email: TO_EMAIL,
          from_name: cleanName,
          from_email: cleanEmail,
          reply_to: cleanEmail,
          event_type: 'love note',
          event_date: cleanEvent,
          subject: `New love note from ${cleanName}`,
          message: fullMessage,
        },
        { publicKey: PUBLIC_KEY }
      );

      lastSubmittedAtRef.current = Date.now();
      setFormState('success');
      setForm({ name: '', email: '', event: '', message: '', permission: false });
    } catch {
      setErrorMessage(`We could not send your note right now. Please email us directly at ${TO_EMAIL}.`);
      setFormState('error');
    }
  };

  return (
    <section id="testimonials" className="scroll-mt-[var(--header-h,64px)] bg-linen py-12 text-ink md:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-14">
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-ink/10 pb-6 md:mb-12 md:gap-6 md:pb-8 lg:flex-row lg:items-end">
          <div>
            <MaskedHeadline
              text="Words From"
              accentText="Our Couples."
              accentClassName="italic text-brass"
              className="font-heading text-4xl font-normal leading-tight text-ink sm:text-5xl lg:text-[3.75rem]"
            />
          </div>

          <div className="flex items-center justify-between gap-4 sm:justify-end">
            <span className="text-sm font-medium text-mutedInk tabular-figures">
              {startNum === endNum ? startNum : `${startNum}-${endNum}`} of {testimonials.length}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => rotateTestimonials('left')}
                aria-label="Previous love notes"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 bg-alabaster text-ink transition-colors hover:border-espresso hover:text-espresso"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => rotateTestimonials('right')}
                aria-label="Next love notes"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 bg-alabaster text-ink transition-colors hover:border-espresso hover:text-espresso"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        <div onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={clampedIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-10"
            >
              {visibleTestimonials.map((item) => (
                <article
                  key={item.author}
                  className="flex flex-col justify-between border-t border-ink/15 pt-5 transition-colors hover:border-brass md:pt-7"
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between md:mb-4">
                      <span
                        aria-hidden="true"
                        className="font-heading text-4xl leading-none text-brass/55 select-none"
                      >
                        &ldquo;
                      </span>
                      <div className="flex items-center gap-1 text-brass">
                        {Array.from({ length: 5 }).map((_, starIdx) => (
                          <Star key={starIdx} className="h-3.5 w-3.5 fill-brass text-brass" />
                        ))}
                      </div>
                    </div>
                    <p className="font-heading text-2xl leading-snug text-ink italic sm:text-[1.65rem]">
                      {item.excerpt}
                    </p>
                  </div>

                  <div className="mt-6 flex items-end justify-between border-t border-ink/10 pt-3.5 md:mt-7 md:pt-4">
                    <div>
                      <p className="text-sm font-semibold text-ink">{item.author}</p>
                      <p className="text-xs text-mutedInk">{item.event}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedTestimonial(item)}
                      className="inline-flex min-h-[44px] items-center gap-1 text-sm font-medium text-brass transition-colors hover:text-ink"
                    >
                      Read full note
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-8 flex justify-center md:mt-12">
          <button
            type="button"
            onClick={() => {
              modalOpenedAtRef.current = Date.now();
              setIsOpen(true);
            }}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-ink/20 bg-alabaster px-7 py-3 text-sm font-medium text-ink transition-colors hover:border-espresso hover:bg-espresso hover:text-silk sm:w-auto"
          >
            Celebrated With Us? Share Your Experience
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Full Note Modal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {selectedTestimonial && (
              <>
                <motion.button
                  type="button"
                  aria-label="Close full love note"
                  onClick={() => setSelectedTestimonial(null)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-[90] bg-obsidian/75 backdrop-blur-sm"
                />
                <div className="pointer-events-none fixed inset-x-4 top-8 z-[95] md:inset-0 md:grid md:place-items-center md:p-8">
                  <motion.div
                    ref={fullNoteRef}
                    tabIndex={-1}
                    role="dialog"
                    aria-modal="true"
                    aria-label={selectedTestimonial.author}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 16 }}
                    className="pointer-events-auto max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-ink/15 bg-alabaster p-7 text-ink shadow-2xl focus:outline-none"
                  >
                    <div className="mb-5 flex items-start justify-between border-b border-ink/10 pb-4">
                      <div>
                        <p className="text-xs font-medium tracking-[0.14em] text-brass uppercase">
                          {selectedTestimonial.event}
                        </p>
                        <h3 className="font-heading italic text-3xl text-ink">{selectedTestimonial.author}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedTestimonial(null)}
                        aria-label="Close"
                        className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors hover:border-ink"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>
                    <p className="whitespace-pre-line text-base leading-relaxed text-mutedInk">
                      {selectedTestimonial.fullNote}
                    </p>
                  </motion.div>
                </div>
              </>
            )}
          </AnimatePresence>,
          document.body
        )}

      {/* Share Love Note Modal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <>
                <motion.button
                  type="button"
                  aria-label="Close review form"
                  onClick={closeForm}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-[90] bg-obsidian/75 backdrop-blur-sm"
                />
                <div className="pointer-events-none fixed inset-x-4 top-6 z-[95] md:inset-0 md:grid md:place-items-center md:p-8">
                  <motion.div
                    ref={shareModalRef}
                    tabIndex={-1}
                    role="dialog"
                    aria-modal="true"
                    aria-label="Share your experience with C&N Event Management"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 16 }}
                    className="pointer-events-auto max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-ink/15 bg-alabaster p-6 text-ink shadow-2xl focus:outline-none sm:p-8"
                  >
                    <div className="mb-5 flex items-start justify-between border-b border-ink/10 pb-4">
                      <div>
                        <p className="text-xs font-medium tracking-[0.14em] text-brass uppercase">Love Note</p>
                        <h3 className="font-heading italic text-3xl text-ink">Share Your Experience</h3>
                      </div>
                      <button
                        type="button"
                        onClick={closeForm}
                        aria-label="Close form"
                        className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors hover:border-ink"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>

                    {formState === 'success' ? (
                      <div className="py-10 text-center">
                        <CheckCircle className="mx-auto mb-3 h-12 w-12 text-brass" />
                        <p className="font-heading text-2xl text-ink">Thank you for your kind words!</p>
                        <p className="mt-2 text-sm text-mutedInk">Your note has been sent to Nina and Char.</p>
                        <button
                          type="button"
                          onClick={closeForm}
                          className="mt-6 min-h-[44px] rounded-full bg-espresso px-7 py-2.5 text-sm font-medium text-alabaster transition-colors hover:bg-brass hover:text-obsidian"
                        >
                          Close
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="sr-only" aria-hidden="true">
                          <label htmlFor="note-fax-ext">Fax Extension</label>
                          <input
                            id="note-fax-ext"
                            name="cn_fax_ext"
                            type="text"
                            tabIndex={-1}
                            autoComplete="new-password"
                            value={honeypot}
                            onChange={(e) => setHoneypot(e.target.value)}
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="note-name"
                            className="block text-xs font-medium tracking-[0.16em] text-mutedInk uppercase"
                          >
                            Your Name(s) *
                          </label>
                          <input
                            id="note-name"
                            name="name"
                            type="text"
                            required
                            maxLength={120}
                            value={form.name}
                            onChange={handleChange}
                            className="mt-1 w-full rounded-none border-0 border-b border-espresso/25 bg-transparent px-0 py-2.5 text-base text-espresso focus:border-brass focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="note-email"
                            className="block text-xs font-medium tracking-[0.16em] text-mutedInk uppercase"
                          >
                            Email Address *
                          </label>
                          <input
                            id="note-email"
                            name="email"
                            type="email"
                            required
                            maxLength={180}
                            value={form.email}
                            onChange={handleChange}
                            className="mt-1 w-full rounded-none border-0 border-b border-espresso/25 bg-transparent px-0 py-2.5 text-base text-espresso focus:border-brass focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="note-event"
                            className="block text-xs font-medium tracking-[0.16em] text-mutedInk uppercase"
                          >
                            Event &amp; Date (Optional)
                          </label>
                          <input
                            id="note-event"
                            name="event"
                            type="text"
                            maxLength={120}
                            value={form.event}
                            onChange={handleChange}
                            placeholder="e.g. Wedding · Summer 2026"
                            className="mt-1 w-full rounded-none border-0 border-b border-espresso/25 bg-transparent px-0 py-2.5 text-base text-espresso placeholder:text-mutedInk/55 focus:border-brass focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="note-message"
                            className="block text-xs font-medium tracking-[0.16em] text-mutedInk uppercase"
                          >
                            Your Love Note *
                          </label>
                          <textarea
                            id="note-message"
                            name="message"
                            required
                            rows={3}
                            maxLength={3000}
                            value={form.message}
                            onChange={handleChange}
                            className="mt-1 w-full resize-none rounded-none border-0 border-b border-espresso/25 bg-transparent px-0 py-2.5 text-base text-espresso focus:border-brass focus:outline-none"
                          />
                        </div>

                        <label className="flex items-start gap-2.5 text-sm text-mutedInk">
                          <input
                            name="permission"
                            type="checkbox"
                            checked={form.permission}
                            onChange={handleChange}
                            className="mt-1 h-4 w-4 accent-espresso"
                          />
                          <span>Yes, C&amp;N Event Management may feature my review publicly.</span>
                        </label>

                        {formState === 'error' && (
                          <div className="flex items-start gap-2 border border-red-800/25 bg-red-50/90 px-3.5 py-2.5 text-sm text-red-900">
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                            <span>{errorMessage}</span>
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={formState === 'loading'}
                          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-espresso px-6 py-3 text-sm font-medium text-alabaster transition-colors hover:bg-brass hover:text-obsidian disabled:opacity-50"
                        >
                          {formState === 'loading' ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Sending...
                            </>
                          ) : (
                            <>
                              Send Love Note
                              <Send className="h-4 w-4" />
                            </>
                          )}
                        </button>
                      </form>
                    )}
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
