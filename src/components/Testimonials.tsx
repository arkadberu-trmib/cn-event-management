import { FormEvent, TouchEvent, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, ArrowUpRight, CheckCircle, ChevronLeft, ChevronRight, Loader2, Send, Star, X } from 'lucide-react';
import emailjs from '@emailjs/browser';

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
const TO_EMAIL = 'eventmanagement.cn@gmail.com';
const SUBMIT_COOLDOWN_MS = 30000;
const MIN_HUMAN_SUBMIT_MS = 1200;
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
    author: 'Arianne & Kevin',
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
  const [carouselDirection, setCarouselDirection] = useState<'left' | 'right'>('right');
  const [formState, setFormState] = useState<FormState>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const modalOpenedAtRef = useRef<number>(0);
  const lastSubmittedAtRef = useRef<number>(0);
  const touchStartX = useRef(0);
  const [form, setForm] = useState({
    name: '',
    email: '',
    event: '',
    message: '',
    permission: false,
  });

  useEffect(() => {
    const updateVisibleCount = () => {
      if (window.innerWidth >= 1280) {
        setVisibleCount(3);
      } else if (window.innerWidth >= 768) {
        setVisibleCount(2);
      } else {
        setVisibleCount(1);
      }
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
    setCarouselDirection(direction);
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
    if (Math.abs(diff) > 45) {
      rotateTestimonials(diff < 0 ? 'right' : 'left');
    }
  };

  const visibleTestimonials = testimonials.slice(clampedIndex, clampedIndex + visibleCount);
  const startNum = clampedIndex + 1;
  const endNum = Math.min(clampedIndex + visibleCount, testimonials.length);
  const totalStops = maxIndex + 1;

  const closeForm = () => {
    setIsOpen(false);
    setFormState('idle');
    setErrorMessage('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // Silent bot trap: honeypot filled or instantaneous automated post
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
      if (!isEmailJsConfigured) {
        throw new Error('UNCONFIGURED');
      }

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
    <section id="testimonials" className="container relative mx-auto scroll-mt-24 overflow-hidden px-5 py-14 sm:px-6 md:py-24 lg:px-16">
      <div className="relative z-10 mb-10 text-center md:mb-14">
        <span className="mb-3 inline-block rounded-full border border-white/20 bg-white/5 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white/75">
          Client Stories
        </span>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          className="mb-4 font-heading italic text-4xl text-white drop-shadow-md md:text-5xl"
        >
          Love Notes
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ delay: 0.1 }}
          className="mx-auto max-w-2xl text-white/80 drop-shadow"
        >
          Stories from the couples and families we&apos;ve had the honor to celebrate with.
        </motion.p>
      </div>

      {/* Controls + Counter */}
      <div className="relative z-10 mb-6 flex items-center justify-between gap-4">
        <p className="text-xs font-medium uppercase tracking-widest text-white/65">
          Showing {startNum}–{endNum} of {testimonials.length} Love Notes
        </p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => rotateTestimonials('left')}
            aria-label="Previous love notes"
            title="Previous love notes"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white shadow-lg backdrop-blur-md transition-colors hover:bg-white/20"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => rotateTestimonials('right')}
            aria-label="Next love notes"
            title="Next love notes"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white shadow-lg backdrop-blur-md transition-colors hover:bg-white/20"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${clampedIndex}-${visibleCount}`}
            initial={{ opacity: 0, x: carouselDirection === 'right' ? 28 : -28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: carouselDirection === 'right' ? -28 : 28 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3"
          >
            {visibleTestimonials.map((testimonial) => (
              <article
                key={testimonial.author}
                className="relative flex min-h-[360px] flex-col rounded-2xl border border-white/20 bg-[#314b5f]/20 p-8 shadow-lg backdrop-blur-sm transition-all duration-300 hover:border-white/30 hover:bg-[#314b5f]/28 lg:p-9"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-0.5 text-primary" aria-label="5 out of 5 stars">
                    {Array.from({ length: 5 }).map((_, starIdx) => (
                      <Star key={starIdx} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-white/70">
                    {testimonial.event}
                  </span>
                </div>

                <p className="mb-8 flex-grow text-lg leading-relaxed italic text-white/90 drop-shadow-sm">
                  &ldquo;{testimonial.excerpt}&rdquo;
                </p>

                <div className="mt-auto flex items-end justify-between border-t border-white/15 pt-4">
                  <div>
                    <p className="font-heading text-2xl text-white drop-shadow-sm">{testimonial.author}</p>
                    <p className="text-xs text-white/60">Verified Client</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedTestimonial(testimonial)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white/80 transition-colors hover:text-white"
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

      {/* Pagination Dots */}
      <div className="mt-8 flex justify-center gap-2">
        {Array.from({ length: totalStops }).map((_, idx) => (
          <button
            key={idx}
            type="button"
            aria-label={`Go to slide ${idx + 1}`}
            onClick={() => {
              setCarouselDirection(idx >= clampedIndex ? 'right' : 'left');
              setActiveIndex(idx);
            }}
            className={`h-2 rounded-full transition-all ${
              idx === clampedIndex ? 'w-7 bg-primary' : 'w-2 bg-white/30 hover:bg-white/55'
            }`}
          />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ delay: 0.15 }}
        className="relative z-10 mt-10 flex justify-center"
      >
        <button
          type="button"
          onClick={() => {
            modalOpenedAtRef.current = Date.now();
            setIsOpen(true);
          }}
          className="liquid-glass inline-flex items-center justify-center gap-2 rounded-full border border-white/30 px-8 py-3.5 text-sm font-medium text-white shadow-lg transition-colors hover:bg-white/15"
        >
          Leave a Love Note
          <Send className="h-4 w-4" />
        </button>
      </motion.div>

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
                  className="fixed inset-0 z-[90] bg-black/65 backdrop-blur-sm"
                />
                <div className="fixed inset-x-4 top-6 z-[95] md:inset-0 md:grid md:place-items-center md:p-8 pointer-events-none">
                  <motion.div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="full-love-note-title"
                    initial={{ opacity: 0, y: 24, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 24, scale: 0.98 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className="pointer-events-auto liquid-glass-strong max-h-[calc(100vh-3rem)] overflow-y-auto rounded-2xl border border-white/30 p-6 md:w-full md:max-w-2xl md:max-h-[calc(100vh-4rem)] md:p-8"
                  >
                    <div className="mb-6 flex items-start justify-between gap-4">
                      <div>
                        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                          {selectedTestimonial.event}
                        </p>
                        <h3 id="full-love-note-title" className="font-heading text-3xl italic text-white md:text-4xl">
                          {selectedTestimonial.author}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedTestimonial(null)}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10"
                        aria-label="Close full love note"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>
                    <p className="whitespace-pre-line text-base leading-relaxed text-white/85 md:text-lg">
                      {selectedTestimonial.fullNote}
                    </p>
                  </motion.div>
                </div>
              </>
            )}

            {isOpen && (
              <>
                <motion.button
                  type="button"
                  aria-label="Close love note form"
                  onClick={closeForm}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-[90] bg-black/65 backdrop-blur-sm"
                />
                <div className="fixed inset-x-4 top-6 z-[95] md:inset-0 md:grid md:place-items-center md:p-8 pointer-events-none">
                  <motion.div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="testimonial-title"
                    initial={{ opacity: 0, y: 24, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 24, scale: 0.98 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className="pointer-events-auto liquid-glass-strong max-h-[calc(100vh-3rem)] overflow-y-auto rounded-2xl border border-white/30 p-6 md:w-full md:max-w-xl md:max-h-[calc(100vh-4rem)] md:p-8"
                  >
                    <div className="mb-6 flex items-start justify-between gap-4">
                      <div>
                        <h3 id="testimonial-title" className="font-heading text-3xl italic text-white">
                          Leave a Love Note
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-white/70">
                          Share a note about your experience with C&amp;N Event Management.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={closeForm}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10"
                        aria-label="Close love note form"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>

                    {formState === 'success' ? (
                      <div className="py-10 text-center">
                        <CheckCircle className="mx-auto mb-4 h-14 w-14 text-green-400" />
                        <h4 className="mb-2 font-heading text-2xl italic text-white">Thank you!</h4>
                        <p className="mb-8 text-white/70">Your love note has been sent.</p>
                        <button
                          type="button"
                          onClick={closeForm}
                          className="rounded-full border border-white/30 px-8 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10"
                        >
                          Close
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Anti-spam honeypot field */}
                        <div className="sr-only" aria-hidden="true">
                          <label htmlFor="testimonial-website">Website</label>
                          <input
                            id="testimonial-website"
                            name="website"
                            type="text"
                            tabIndex={-1}
                            autoComplete="off"
                            value={honeypot}
                            onChange={(e) => setHoneypot(e.target.value)}
                          />
                        </div>
                        <div className="grid gap-5 md:grid-cols-2">
                          <div className="space-y-2">
                            <label htmlFor="testimonial-name" className="text-sm font-medium text-white/90">
                              Name *
                            </label>
                            <input
                              id="testimonial-name"
                              name="name"
                              type="text"
                              value={form.name}
                              onChange={handleChange}
                              required
                              maxLength={120}
                              autoComplete="name"
                              className="w-full rounded-lg border border-white/20 bg-white/10 px-4 py-3 text-white placeholder-white/40 focus:border-white/50 focus:outline-none focus:ring-1 focus:ring-white/50"
                              placeholder="Jane Doe"
                            />
                          </div>
                          <div className="space-y-2">
                            <label htmlFor="testimonial-email" className="text-sm font-medium text-white/90">
                              Email *
                            </label>
                            <input
                              id="testimonial-email"
                              name="email"
                              type="email"
                              value={form.email}
                              onChange={handleChange}
                              required
                              maxLength={180}
                              autoComplete="email"
                              className="w-full rounded-lg border border-white/20 bg-white/10 px-4 py-3 text-white placeholder-white/40 focus:border-white/50 focus:outline-none focus:ring-1 focus:ring-white/50"
                              placeholder="jane@example.com"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label htmlFor="testimonial-event" className="text-sm font-medium text-white/90">
                            Event or Occasion
                          </label>
                          <input
                            id="testimonial-event"
                            name="event"
                            type="text"
                            value={form.event}
                            onChange={handleChange}
                            maxLength={120}
                            className="w-full rounded-lg border border-white/20 bg-white/10 px-4 py-3 text-white placeholder-white/40 focus:border-white/50 focus:outline-none focus:ring-1 focus:ring-white/50"
                            placeholder="Wedding, birthday, shower..."
                          />
                        </div>

                        <div className="space-y-2">
                          <label htmlFor="testimonial-message" className="text-sm font-medium text-white/90">
                            Your Note *
                          </label>
                          <textarea
                            id="testimonial-message"
                            name="message"
                            value={form.message}
                            onChange={handleChange}
                            required
                            maxLength={3000}
                            rows={5}
                            className="w-full resize-none rounded-lg border border-white/20 bg-white/10 px-4 py-3 text-white placeholder-white/40 focus:border-white/50 focus:outline-none focus:ring-1 focus:ring-white/50"
                            placeholder="Tell us what you loved about your event..."
                          />
                        </div>

                        <label className="flex items-start gap-3 rounded-lg border border-white/10 bg-white/5 p-4 text-sm leading-relaxed text-white/80">
                          <input
                            id="permission"
                            name="permission"
                            type="checkbox"
                            checked={form.permission}
                            onChange={handleChange}
                            className="mt-1 h-4 w-4 rounded border-white/30 bg-transparent accent-primary"
                          />
                          C&amp;N Event Management may feature this note on the website or social media.
                        </label>

                        {formState === 'error' && (
                          <div className="flex items-start gap-2 rounded-lg border border-red-400/30 bg-red-950/40 px-4 py-3 text-sm leading-relaxed text-red-100">
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
                            <span>Something went wrong. {errorMessage}</span>
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={formState === 'loading'}
                          className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-8 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {formState === 'loading' ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Sending...
                            </>
                          ) : (
                            <>
                              Send Note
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
