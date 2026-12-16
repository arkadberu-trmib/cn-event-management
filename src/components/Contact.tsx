import { useState, useRef, useEffect, FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle,
  AlertCircle,
  Loader2,
  Sparkles,
  X,
} from 'lucide-react';
import emailjs from '@emailjs/browser';

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
const TO_EMAIL = 'eventmanagement.cn@gmail.com';
const SUBMIT_COOLDOWN_MS = 30000;
const MIN_HUMAN_SUBMIT_MS = 1500;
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

function AtelierMonogramCrest() {
  return (
    <div className="mx-auto mb-3 flex flex-col items-center">
      <div className="relative flex h-16 w-16 items-center justify-center">
        <svg
          viewBox="0 0 80 80"
          className="h-full w-full text-brass/80"
          fill="none"
          aria-hidden="true"
        >
          <ellipse cx="40" cy="40" rx="28" ry="34" stroke="currentColor" strokeWidth="1" />
          <ellipse
            cx="40"
            cy="40"
            rx="24"
            ry="30"
            stroke="currentColor"
            strokeWidth="0.6"
            strokeDasharray="2 2.5"
          />
          <path
            d="M40 4C42.5 8 45.5 9.5 49 9.5C45.5 10.5 42.5 12 40 15C37.5 12 34.5 10.5 31 9.5C34.5 9.5 37.5 8 40 4Z"
            fill="currentColor"
            opacity="0.72"
          />
          <circle cx="40" cy="74" r="1.75" fill="currentColor" opacity="0.72" />
        </svg>
        <span className="absolute font-heading text-xl italic tracking-tight text-brass">
          C&amp;N
        </span>
      </div>
    </div>
  );
}

interface ContactFinaleProps {
  onOpenInquiry: () => void;
}

/**
 * Quiet Cotton-Ivory Invitation Finale at the bottom of the homepage.
 * Opens the dedicated `/inquire` Botanical Stationery page without duplicating a heavy form inline.
 */
export function Contact({ onOpenInquiry }: ContactFinaleProps) {
  return (
    <section
      id="quote"
      className="relative scroll-mt-20 overflow-hidden border-t border-espresso/10 bg-paper text-espresso"
    >
      {/* Top Botanical Watercolor Garland */}
      <img
        src="/images/stationery-top-garland.webp"
        alt=""
        aria-hidden="true"
        className="stationery-mask-top pointer-events-none absolute inset-x-0 top-0 max-h-[130px] w-full object-cover object-top mix-blend-multiply opacity-90 sm:max-h-[170px] lg:max-h-[205px]"
      />

      {/* Bottom Pacific Northwest Glass Conservatory Watercolor Horizon */}
      <img
        src="/images/stationery-estate-horizon.webp"
        alt=""
        aria-hidden="true"
        className="stationery-mask-bottom pointer-events-none absolute inset-x-0 bottom-0 max-h-[190px] w-full object-contain object-bottom mix-blend-multiply opacity-90 sm:max-h-[245px] lg:max-h-[295px]"
      />

      <div className="relative z-10 mx-auto max-w-2xl px-6 pt-28 pb-44 text-center sm:px-10 sm:pt-36 sm:pb-56 lg:pt-40 lg:pb-64">
        <AtelierMonogramCrest />

        <p className="text-[11px] font-medium tracking-[0.26em] text-brass uppercase sm:text-xs">
          Now Booking 2027 &amp; 2028
        </p>

        <h2 className="mt-3 font-heading text-[2rem] font-normal tracking-[0.05em] text-espresso uppercase sm:text-[2.65rem] md:whitespace-nowrap lg:text-[3.05rem]">
          Your Story Begins Here
        </h2>

        <p className="mx-auto mt-3 max-w-md font-heading text-lg italic leading-relaxed text-mutedInk sm:text-xl">
          Share your target date and celebration vision. Nina &amp; Char reply personally within 24 to 48 hours.
        </p>

        <div className="mt-9 flex flex-col items-center">
          <button
            type="button"
            onClick={onOpenInquiry}
            className="inline-flex min-h-[52px] w-full items-center justify-center gap-3 border border-espresso/40 bg-paper/90 px-10 py-3.5 text-xs font-medium tracking-[0.22em] text-espresso uppercase transition-all hover:border-espresso hover:bg-espresso hover:text-alabaster sm:w-auto"
          >
            <span>Open Inquiry Invitation</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <p className="mt-5 text-xs text-mutedInk">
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
  const mountedAtRef = useRef<number>(Date.now());
  const lastSubmittedAtRef = useRef<number>(0);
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
          role="dialog"
          aria-modal="true"
          aria-label="Reserve your consultation with C&N Event Management"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
          className="fixed inset-0 z-[95] overflow-y-auto bg-paper"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inquiry invitation"
            className="fixed top-4 right-4 z-[105] inline-flex min-h-[44px] items-center gap-2 rounded-full border border-espresso/18 bg-paper/92 px-5 py-2 text-xs font-medium tracking-[0.18em] text-espresso uppercase shadow-sm backdrop-blur-sm transition-colors hover:border-espresso hover:bg-espresso hover:text-alabaster sm:top-6 sm:right-7"
          >
            <span>Close</span>
            <X className="h-3.5 w-3.5" />
          </button>

          <div className="relative min-h-full w-full overflow-hidden bg-paper text-espresso">
            {/* Top Botanical Watercolor Garland */}
            <img
              src="/images/stationery-top-garland.webp"
              alt=""
              aria-hidden="true"
              className="stationery-mask-top pointer-events-none absolute inset-x-0 top-0 max-h-[145px] w-full object-cover object-top mix-blend-multiply opacity-95 sm:max-h-[185px] lg:max-h-[225px]"
            />

            {/* Left & Right Climbing Botanical Watercolor Vines (Desktop) */}
            <img
              src="/images/stationery-side-vine.webp"
              alt=""
              aria-hidden="true"
              className="stationery-mask-side pointer-events-none absolute top-28 bottom-28 left-0 hidden w-[145px] object-contain object-left mix-blend-multiply opacity-90 lg:block xl:w-[195px]"
            />
            <img
              src="/images/stationery-side-vine.webp"
              alt=""
              aria-hidden="true"
              className="stationery-mask-side pointer-events-none absolute top-28 right-0 bottom-28 hidden w-[145px] -scale-x-100 object-contain object-left mix-blend-multiply opacity-90 lg:block xl:w-[195px]"
            />

            {/* Bottom Pacific Northwest Glass Conservatory Watercolor Horizon */}
            <img
              src="/images/stationery-estate-horizon.webp"
              alt=""
              aria-hidden="true"
              className="stationery-mask-bottom pointer-events-none absolute inset-x-0 bottom-0 max-h-[215px] w-full object-contain object-bottom mix-blend-multiply opacity-95 sm:max-h-[275px] lg:max-h-[330px]"
            />

            {/* Minimalist Letterpress Stationery Form */}
            <div className="relative z-10 mx-auto max-w-[740px] px-6 pt-28 pb-48 sm:px-10 sm:pt-36 sm:pb-60 lg:pt-44 lg:pb-72">
              <div className="mb-10 text-center">
                <AtelierMonogramCrest />

                <p className="text-[11px] font-medium tracking-[0.26em] text-brass uppercase sm:text-xs">
                  An Invitation to Begin
                </p>

                <h2 className="mt-3 font-heading text-[2rem] font-normal tracking-[0.05em] text-espresso uppercase sm:text-[2.65rem] md:whitespace-nowrap lg:text-[3.05rem]">
                  Your Story Begins Here
                </h2>

                <p className="mx-auto mt-3 max-w-md font-heading text-lg italic leading-relaxed text-mutedInk sm:text-xl">
                  Tell us about your celebration and let Nina &amp; Char imagine the first pages together.
                </p>
              </div>

              {formState === 'success' ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center border-y border-espresso/15 bg-paper/80 py-14 text-center backdrop-blur-[2px]"
                >
                  <CheckCircle className="mb-4 h-12 w-12 text-brass" />
                  <h3 className="font-heading text-3xl italic text-espresso">Inquiry Received</h3>
                  <p className="mt-2 max-w-sm text-sm leading-relaxed text-mutedInk">
                    Thank you for writing to us. Nina &amp; Char reply personally within 24 to 48 hours.
                  </p>
                  <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setFormState('idle')}
                      className="inline-flex min-h-[46px] items-center justify-center border border-espresso/35 px-7 py-2.5 text-xs font-medium tracking-[0.2em] text-espresso uppercase transition-colors hover:border-espresso hover:bg-espresso hover:text-alabaster"
                    >
                      Send Another Inquiry
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex min-h-[46px] items-center justify-center px-6 py-2.5 text-xs font-medium tracking-[0.2em] text-mutedInk uppercase hover:text-espresso"
                    >
                      Return to Site
                    </button>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-8">
                  {/* Honeypot */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="inquire-website">Website</label>
                    <input
                      id="inquire-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  {/* Subtle Single-Line Attached Suite Note (Shown Only If Selected From Packages) */}
                  {bundleNotice && (
                    <div className="flex flex-wrap items-center justify-between gap-3 border-y border-brass/30 bg-alabaster/70 px-4 py-2.5 text-xs text-espresso sm:text-sm">
                      <div className="flex items-center gap-2">
                        <Sparkles className="h-3.5 w-3.5 shrink-0 text-brass" />
                        <span>{bundleNotice}</span>
                      </div>
                      <button
                        type="button"
                        onClick={onClearBundle}
                        className="min-h-[36px] text-xs font-medium text-brass underline hover:text-espresso"
                      >
                        Clear
                      </button>
                    </div>
                  )}

                  {/* Pure Airy Letterpress Hairline Grid */}
                  <div className="grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-2">
                    <div>
                      <label
                        htmlFor="inquire-name"
                        className="block text-[11px] font-medium tracking-[0.18em] text-mutedInk uppercase"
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
                        className="mt-1 w-full rounded-none border-0 border-b border-espresso/22 bg-transparent px-0 py-2.5 text-base text-espresso placeholder:text-mutedInk/55 focus:border-brass focus:outline-none"
                        placeholder="First & last name"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="inquire-email"
                        className="block text-[11px] font-medium tracking-[0.18em] text-mutedInk uppercase"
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
                        className="mt-1 w-full rounded-none border-0 border-b border-espresso/22 bg-transparent px-0 py-2.5 text-base text-espresso placeholder:text-mutedInk/55 focus:border-brass focus:outline-none"
                        placeholder="name@example.com"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="inquire-type"
                        className="block text-[11px] font-medium tracking-[0.18em] text-mutedInk uppercase"
                      >
                        Event Type
                      </label>
                      <select
                        id="inquire-type"
                        value={form.type}
                        onChange={handleField('type')}
                        className="mt-1 w-full cursor-pointer rounded-none border-0 border-b border-espresso/22 bg-transparent px-0 py-2.5 pr-2 text-base text-espresso focus:border-brass focus:outline-none"
                      >
                        <option value="Wedding" className="bg-paper text-espresso">
                          Wedding
                        </option>
                        <option value="Birthday / Debut" className="bg-paper text-espresso">
                          Birthday / Debut
                        </option>
                        <option value="Baby Shower" className="bg-paper text-espresso">
                          Baby Shower
                        </option>
                        <option value="Private Party" className="bg-paper text-espresso">
                          Private Party
                        </option>
                        <option value="Corporate Event" className="bg-paper text-espresso">
                          Corporate Event
                        </option>
                        <option value="Other" className="bg-paper text-espresso">
                          Other
                        </option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="inquire-date"
                        className="block text-[11px] font-medium tracking-[0.18em] text-mutedInk uppercase"
                      >
                        Date or Season
                      </label>
                      <input
                        type="text"
                        id="inquire-date"
                        value={form.date}
                        onChange={handleField('date')}
                        maxLength={80}
                        className="mt-1 w-full rounded-none border-0 border-b border-espresso/22 bg-transparent px-0 py-2.5 text-base text-espresso placeholder:text-mutedInk/55 focus:border-brass focus:outline-none"
                        placeholder="e.g., Fall 2027 or Oct 16, 2027"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="inquire-location"
                        className="block text-[11px] font-medium tracking-[0.18em] text-mutedInk uppercase"
                      >
                        Venue or City
                      </label>
                      <input
                        type="text"
                        id="inquire-location"
                        value={form.location}
                        onChange={handleField('location')}
                        maxLength={160}
                        className="mt-1 w-full rounded-none border-0 border-b border-espresso/22 bg-transparent px-0 py-2.5 text-base text-espresso placeholder:text-mutedInk/55 focus:border-brass focus:outline-none"
                        placeholder="Vancouver or Lower Mainland"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="inquire-guests"
                        className="block text-[11px] font-medium tracking-[0.18em] text-mutedInk uppercase"
                      >
                        Approximate Number of Guests
                      </label>
                      <select
                        id="inquire-guests"
                        value={form.guests}
                        onChange={handleField('guests')}
                        className="mt-1 w-full cursor-pointer rounded-none border-0 border-b border-espresso/22 bg-transparent px-0 py-2.5 pr-2 text-base text-espresso focus:border-brass focus:outline-none"
                      >
                        <option value="Not sure yet" className="bg-paper text-espresso">
                          Not sure yet
                        </option>
                        <option value="Under 50 guests" className="bg-paper text-espresso">
                          Under 50 guests
                        </option>
                        <option value="50 - 100 guests" className="bg-paper text-espresso">
                          50 - 100 guests
                        </option>
                        <option value="100 - 175 guests" className="bg-paper text-espresso">
                          100 - 175 guests
                        </option>
                        <option value="175+ guests" className="bg-paper text-espresso">
                          175+ guests
                        </option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="inquire-message"
                      className="block text-[11px] font-medium tracking-[0.18em] text-mutedInk uppercase"
                    >
                      Tell Us About Your Celebration *
                    </label>
                    <textarea
                      id="inquire-message"
                      value={form.message}
                      onChange={handleField('message')}
                      required
                      maxLength={3000}
                      rows={3}
                      className="mt-1 w-full resize-none rounded-none border-0 border-b border-espresso/22 bg-transparent px-0 py-2.5 text-base text-espresso placeholder:text-mutedInk/55 focus:border-brass focus:outline-none"
                      placeholder="Share your vision, cultural traditions, packages of interest, or any questions..."
                    />
                  </div>

                  {formState === 'error' && (
                    <div className="flex items-start gap-2 border border-red-800/25 bg-red-50/90 px-4 py-3 text-sm text-red-900">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <div className="pt-3 text-center">
                    <button
                      type="submit"
                      disabled={formState === 'loading'}
                      className="inline-flex min-h-[52px] w-full items-center justify-center gap-3 border border-espresso/40 bg-paper/90 px-10 py-3.5 text-xs font-medium tracking-[0.22em] text-espresso uppercase transition-all hover:border-espresso hover:bg-espresso hover:text-alabaster disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                    >
                      {formState === 'loading' ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Preparing...
                        </>
                      ) : (
                        <>
                          Prepare My Inquiry
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>

                    <p className="mt-5 text-xs text-mutedInk">
                      Or write to us directly ·{' '}
                      <a
                        href={`mailto:${TO_EMAIL}`}
                        className="inline-flex min-h-[44px] items-center text-espresso underline decoration-espresso/30 underline-offset-4 transition-colors hover:text-brass hover:decoration-brass"
                      >
                        {TO_EMAIL}
                      </a>{' '}
                      · Replies in 24 to 48 hours
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
