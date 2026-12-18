import { useState, useRef, useEffect, FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle,
  AlertCircle,
  Loader2,
  Sparkles,
  X,
} from 'lucide-react';
import emailjs from '@emailjs/browser';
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

const isEmailJsConfigured =
  SERVICE_ID &&
  TEMPLATE_ID &&
  PUBLIC_KEY &&
  SERVICE_ID !== 'your_service_id' &&
  TEMPLATE_ID !== 'your_template_id' &&
  PUBLIC_KEY !== 'your_public_key';

interface ContactFinaleProps {
  onOpenInquiry: () => void;
}

/**
 * Quiet Warm-Alabaster Architectural Invitation Finale at the bottom of the homepage.
 * Opens the dedicated single-screen `/inquire` Atelier Split Folio.
 */
export function Contact({ onOpenInquiry }: ContactFinaleProps) {
  return (
    <section
      id="quote"
      className="scroll-mt-[var(--header-h,64px)] border-t border-espresso/10 bg-alabaster py-12 text-espresso md:py-28"
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="relative overflow-hidden rounded-2xl border border-espresso/15 bg-linen/55 px-5 py-10 text-center sm:px-12 sm:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-xl border border-brass/20 sm:inset-4"
          />

          <div className="relative z-10 mx-auto max-w-xl">
            <p className="text-xs font-medium tracking-[0.22em] text-brass uppercase">
              Now Booking 2027 &amp; 2028
            </p>

            <h2 className="mt-4 font-heading text-4xl font-normal leading-[1.06] text-espresso sm:text-5xl lg:text-[3.5rem]">
              Ready to Begin <span className="italic text-brass">Your Chapter?</span>
            </h2>

            <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-mutedInk">
              Share your date and celebration vision. Nina &amp; Char reply personally within 24 to 48 hours.
            </p>

            <div className="mt-8 flex flex-col items-center gap-4">
              <button
                type="button"
                onClick={onOpenInquiry}
                className="inline-flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-full bg-espresso px-9 py-3 text-sm font-medium text-alabaster transition-colors hover:bg-brass hover:text-obsidian sm:w-auto"
              >
                <span>Check Your Date</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>

              <p className="text-xs text-mutedInk">
                Or write directly ·{' '}
                <a
                  href={`mailto:${TO_EMAIL}`}
                  className="inline-flex min-h-[44px] items-center text-espresso underline decoration-espresso/30 underline-offset-4 transition-colors hover:text-brass hover:decoration-brass"
                >
                  {TO_EMAIL}
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

interface StationeryInquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedServices: string[];
  bundleNotice: string;
  onClearBundle: () => void;
}

/**
 * Dedicated `/inquire` Single-Screen Atelier Split Folio.
 * Fits cleanly in one 100svh viewport on desktop (zero vertical scroll) in C&N's exact
 * Deep Espresso + Warm Alabaster + Antique Champagne palette.
 */
export function StationeryInquiryModal({
  isOpen,
  onClose,
  selectedServices,
  bundleNotice,
  onClearBundle,
}: StationeryInquiryModalProps) {
  const [formState, setFormState] = useState<FormState>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const dialogRef = useRef<HTMLDivElement>(null);
  const mountedAtRef = useRef<number>(Date.now());
  const lastSubmittedAtRef = useRef<number>(0);

  useModalFocusTrap(isOpen, dialogRef);
  const [form, setForm] = useState({
    name: '',
    email: '',
    type: 'Wedding',
    date: '',
    location: '',
    guests: 'Not sure yet',
    message: '',
  });

  useEffect(() => {
    if (!isOpen) return;
    mountedAtRef.current = Date.now();
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const handleField =
    (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [key]: e.target.value }));
    };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (honeypot.trim() !== '' || Date.now() - mountedAtRef.current < MIN_HUMAN_SUBMIT_MS) {
      setFormState('success');
      return;
    }

    if (lastSubmittedAtRef.current && Date.now() - lastSubmittedAtRef.current < SUBMIT_COOLDOWN_MS) {
      setErrorMessage('Please wait a moment before sending another inquiry.');
      setFormState('error');
      return;
    }

    const cleanName = sanitizeHeaderLine(form.name, 120);
    const cleanEmail = sanitizeHeaderLine(form.email, 180);
    const cleanType = sanitizeHeaderLine(form.type, 60);
    const cleanDate = sanitizeHeaderLine(form.date, 80) || 'Not specified';
    const cleanLocation = sanitizeHeaderLine(form.location, 160) || 'Not specified';
    const cleanGuests = sanitizeHeaderLine(form.guests, 60);
    const cleanMessage = form.message.trim().slice(0, 3000);

    if (!cleanName || !cleanEmail || !cleanMessage) {
      setErrorMessage('Please complete all required fields.');
      setFormState('error');
      return;
    }

    setFormState('loading');
    setErrorMessage('');
    const servicesText = selectedServices.length > 0 ? selectedServices.join(', ') : 'Not specified';
    const fullMessage = [
      `Name: ${cleanName}`,
      `Email: ${cleanEmail}`,
      `Services Interested In: ${servicesText}`,
      `Event Type: ${cleanType}`,
      `Estimated Date: ${cleanDate}`,
      `Venue / City: ${cleanLocation}`,
      `Estimated Guest Count: ${cleanGuests}`,
      '',
      'Event Details:',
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
          event_type: cleanType,
          event_date: cleanDate,
          subject: `New ${cleanType} inquiry from ${cleanName}`,
          message: fullMessage,
        },
        { publicKey: PUBLIC_KEY }
      );
      lastSubmittedAtRef.current = Date.now();
      setFormState('success');
      setForm({
        name: '',
        email: '',
        type: 'Wedding',
        date: '',
        location: '',
        guests: 'Not sure yet',
        message: '',
      });
    } catch {
      setErrorMessage(
        `We could not send your inquiry right now. Please email us directly at ${TO_EMAIL}.`
      );
      setFormState('error');
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label="Check your event date with C&N Event Management"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.26, ease: 'easeOut' }}
          className="fixed inset-0 z-[95] grid bg-alabaster text-espresso focus:outline-none max-lg:overflow-y-auto lg:h-[100svh] lg:grid-cols-12 lg:overflow-hidden"
        >
          {/* Left Folio Panel: Deep Espresso Chiaroscuro Candlelight Still Life (Desktop) */}
          <aside className="relative hidden overflow-hidden bg-obsidian text-silk lg:col-span-5 lg:flex lg:h-full lg:flex-col lg:justify-between lg:p-10 xl:p-12">
            <picture className="pointer-events-none absolute inset-0 block h-full w-full">
              <source srcSet="/images/atelier-inquiry-plate.webp" type="image/webp" />
              <img
                src="/images/atelier-inquiry-plate.jpg"
                alt="Warm twilight taper candles, fluted crystal coupe, and white garden roses on a walnut wedding table"
                width={960}
                height={1280}
                className="h-full w-full object-cover object-center"
              />
            </picture>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-obsidian/75 via-obsidian/15 to-obsidian/90"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-5 border border-champagne/25"
            />

            <div className="relative z-10 flex items-baseline justify-between">
              <span className="font-heading text-3xl font-normal italic tracking-tight text-silk">
                C&amp;N
              </span>
              <span className="text-xs font-medium tracking-[0.2em] text-champagne uppercase">
                Vancouver · 2027 &amp; 2028
              </span>
            </div>

            <div className="relative z-10">
              <p className="max-w-xs font-heading text-2xl font-normal italic leading-snug text-silk xl:text-[1.75rem]">
                Two sisters. One calm room. Every detail held.
              </p>

              <div className="mt-5 border-t border-silk/15 pt-4 text-xs leading-relaxed text-silkMuted">
                <a
                  href={`mailto:${TO_EMAIL}`}
                  className="inline-flex min-h-[36px] items-center text-champagne underline decoration-champagne/40 underline-offset-4 transition-colors hover:text-silk"
                >
                  {TO_EMAIL}
                </a>
                <p className="mt-1">Personal reply within 24 to 48 hours</p>
              </div>
            </div>
          </aside>

          {/* Right Folio Panel: Single-Screen Warm Alabaster Consultation Sheet */}
          <div className="relative flex flex-col justify-between bg-alabaster px-5 pt-4 pb-8 sm:px-10 sm:py-8 lg:col-span-7 lg:h-full lg:px-14 lg:py-8 xl:px-20 xl:py-10">
            {/* Top Utility Bar */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="font-heading text-2xl italic text-espresso lg:hidden">
                  C&amp;N
                </span>
                <span className="text-xs font-medium tracking-[0.18em] text-brass uppercase">
                  Private Consultation
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close consultation sheet"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-espresso/20 bg-alabaster px-5 py-2 text-xs font-medium tracking-[0.18em] text-espresso uppercase transition-colors hover:border-espresso hover:bg-espresso hover:text-alabaster"
              >
                <span>Close</span>
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Centered Form Core (Sized to Fit Cleanly Inside 100svh Without Scrolling on Desktop) */}
            <div className="mx-auto my-auto w-full max-w-[580px] py-6 lg:py-0">
              <div className="mb-6 xl:mb-7">
                <h2 className="font-heading text-3xl font-normal leading-[1.06] text-espresso sm:text-4xl xl:text-[2.85rem]">
                  Check Your <span className="italic text-brass">Date.</span>
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-mutedInk">
                  Tell Nina &amp; Char your target date and celebration vision for a complimentary chat.
                </p>
              </div>

              {formState === 'success' ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-start border-y border-espresso/15 py-10"
                >
                  <CheckCircle className="mb-3 h-11 w-11 text-brass" />
                  <h3 className="font-heading text-3xl italic text-espresso">Inquiry Received</h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-mutedInk">
                    Thank you for writing to us. Nina &amp; Char will reply personally within 24 to 48 hours.
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setFormState('idle')}
                      className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-espresso px-7 py-2.5 text-xs font-medium tracking-[0.18em] text-alabaster uppercase transition-colors hover:bg-brass hover:text-obsidian"
                    >
                      Send Another
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-espresso/20 px-6 py-2.5 text-xs font-medium tracking-[0.18em] text-espresso uppercase hover:border-espresso"
                    >
                      Return to Site
                    </button>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5 xl:space-y-6">
                  {/* Non-autofill decoy honeypot */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="inquire-fax-ext">Fax Extension</label>
                    <input
                      id="inquire-fax-ext"
                      name="cn_fax_ext"
                      type="text"
                      tabIndex={-1}
                      autoComplete="new-password"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  {/* Subtle Single-Line Suite Note Only If Selected From Packages */}
                  {bundleNotice && (
                    <div className="flex flex-wrap items-center justify-between gap-2 border-y border-brass/30 bg-linen/75 px-3.5 py-2 text-xs text-espresso">
                      <div className="flex items-center gap-2">
                        <Sparkles className="h-3.5 w-3.5 shrink-0 text-brass" />
                        <span>{bundleNotice}</span>
                      </div>
                      <button
                        type="button"
                        onClick={onClearBundle}
                        className="inline-flex min-h-[44px] items-center px-2 text-xs font-medium text-brass underline hover:text-espresso"
                      >
                        Clear
                      </button>
                    </div>
                  )}

                  {/* Clean Hairline 2-Column Editorial Grid */}
                  <div className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 xl:gap-y-6">
                    <div>
                      <label
                        htmlFor="inquire-name"
                        className="block text-xs font-medium tracking-[0.16em] text-mutedInk uppercase"
                      >
                        Your Name *
                      </label>
                      <input
                        type="text"
                        id="inquire-name"
                        value={form.name}
                        onChange={handleField('name')}
                        required
                        maxLength={120}
                        autoComplete="name"
                        className="mt-1 w-full rounded-none border-0 border-b border-espresso/25 bg-transparent px-0 py-2 text-base text-espresso placeholder:text-mutedInk/55 focus:border-brass focus:outline-none"
                        placeholder="First & last name"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="inquire-email"
                        className="block text-xs font-medium tracking-[0.16em] text-mutedInk uppercase"
                      >
                        Your Email *
                      </label>
                      <input
                        type="email"
                        id="inquire-email"
                        value={form.email}
                        onChange={handleField('email')}
                        required
                        maxLength={180}
                        autoComplete="email"
                        className="mt-1 w-full rounded-none border-0 border-b border-espresso/25 bg-transparent px-0 py-2 text-base text-espresso placeholder:text-mutedInk/55 focus:border-brass focus:outline-none"
                        placeholder="name@example.com"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="inquire-type"
                        className="block text-xs font-medium tracking-[0.16em] text-mutedInk uppercase"
                      >
                        Event Type
                      </label>
                      <select
                        id="inquire-type"
                        value={form.type}
                        onChange={handleField('type')}
                        className="mt-1 w-full cursor-pointer rounded-none border-0 border-b border-espresso/25 bg-transparent px-0 py-2 pr-2 text-base text-espresso focus:border-brass focus:outline-none"
                      >
                        <option value="Wedding" className="bg-alabaster text-espresso">
                          Wedding
                        </option>
                        <option value="Birthday / Debut" className="bg-alabaster text-espresso">
                          Birthday / Debut
                        </option>
                        <option value="Baby Shower" className="bg-alabaster text-espresso">
                          Baby Shower
                        </option>
                        <option value="Private Party" className="bg-alabaster text-espresso">
                          Private Party
                        </option>
                        <option value="Corporate Event" className="bg-alabaster text-espresso">
                          Corporate Event
                        </option>
                        <option value="Other" className="bg-alabaster text-espresso">
                          Other
                        </option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="inquire-date"
                        className="block text-xs font-medium tracking-[0.16em] text-mutedInk uppercase"
                      >
                        Date or Season
                      </label>
                      <input
                        type="text"
                        id="inquire-date"
                        value={form.date}
                        onChange={handleField('date')}
                        maxLength={80}
                        className="mt-1 w-full rounded-none border-0 border-b border-espresso/25 bg-transparent px-0 py-2 text-base text-espresso placeholder:text-mutedInk/55 focus:border-brass focus:outline-none"
                        placeholder="e.g., Fall 2027 or Oct 16, 2027"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="inquire-location"
                        className="block text-xs font-medium tracking-[0.16em] text-mutedInk uppercase"
                      >
                        Venue or City
                      </label>
                      <input
                        type="text"
                        id="inquire-location"
                        value={form.location}
                        onChange={handleField('location')}
                        maxLength={160}
                        className="mt-1 w-full rounded-none border-0 border-b border-espresso/25 bg-transparent px-0 py-2 text-base text-espresso placeholder:text-mutedInk/55 focus:border-brass focus:outline-none"
                        placeholder="Vancouver or Lower Mainland"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="inquire-guests"
                        className="block text-xs font-medium tracking-[0.16em] text-mutedInk uppercase"
                      >
                        Approximate Guests
                      </label>
                      <select
                        id="inquire-guests"
                        value={form.guests}
                        onChange={handleField('guests')}
                        className="mt-1 w-full cursor-pointer rounded-none border-0 border-b border-espresso/25 bg-transparent px-0 py-2 pr-2 text-base text-espresso focus:border-brass focus:outline-none"
                      >
                        <option value="Not sure yet" className="bg-alabaster text-espresso">
                          Not sure yet
                        </option>
                        <option value="Under 50 guests" className="bg-alabaster text-espresso">
                          Under 50 guests
                        </option>
                        <option value="50 - 100 guests" className="bg-alabaster text-espresso">
                          50 - 100 guests
                        </option>
                        <option value="100 - 175 guests" className="bg-alabaster text-espresso">
                          100 - 175 guests
                        </option>
                        <option value="175+ guests" className="bg-alabaster text-espresso">
                          175+ guests
                        </option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="inquire-message"
                      className="block text-xs font-medium tracking-[0.16em] text-mutedInk uppercase"
                    >
                      Tell Us About Your Celebration *
                    </label>
                    <textarea
                      id="inquire-message"
                      value={form.message}
                      onChange={handleField('message')}
                      required
                      maxLength={3000}
                      rows={2}
                      className="mt-1 w-full resize-none rounded-none border-0 border-b border-espresso/25 bg-transparent px-0 py-2 text-base text-espresso placeholder:text-mutedInk/55 focus:border-brass focus:outline-none"
                      placeholder="Share your vision, cultural traditions, packages of interest, or questions..."
                    />
                  </div>

                  {formState === 'error' && (
                    <div className="flex items-start gap-2 border border-red-800/25 bg-red-50/90 px-3.5 py-2.5 text-sm text-red-900">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <div className="flex flex-col items-start justify-between gap-4 pt-2 sm:flex-row sm:items-center">
                    <button
                      type="submit"
                      disabled={formState === 'loading'}
                      className="inline-flex min-h-[50px] w-full items-center justify-center gap-3 rounded-full bg-espresso px-9 py-3 text-xs font-medium tracking-[0.2em] text-alabaster uppercase transition-colors hover:bg-brass hover:text-obsidian disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                    >
                      {formState === 'loading' ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          Send Inquiry
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>

                    <span className="text-xs text-mutedInk">
                      Complimentary consultation · Zero obligation
                    </span>
                  </div>
                </form>
              )}
            </div>

            {/* Quiet Bottom Bar (Left-Aligned So Bottom-Right Sound Pill Never Overlaps) */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-espresso/10 pt-4 text-xs text-mutedInk">
              <span>Vancouver &amp; Lower Mainland, BC</span>
              <a
                href={`mailto:${TO_EMAIL}`}
                className="inline-flex min-h-[44px] items-center text-espresso underline decoration-espresso/30 underline-offset-4 hover:text-brass lg:hidden"
              >
                {TO_EMAIL}
              </a>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
