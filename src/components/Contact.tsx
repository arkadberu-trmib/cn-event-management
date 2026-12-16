import { useState, useRef, FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  Send,
  CheckCircle,
  AlertCircle,
  Loader2,
  Mail,
  Check,
  Plus,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import emailjs from '@emailjs/browser';
import { SERVICE_LIST } from './Services';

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

interface ContactProps {
  selectedServices: string[];
  onToggleService: (title: string) => void;
  bundleNotice: string;
  onClearBundle: () => void;
}

export function Contact({
  selectedServices,
  onToggleService,
  bundleNotice,
  onClearBundle,
}: ContactProps) {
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

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.id]: e.target.value }));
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

  return (
    <section id="quote" className="atelier-twilight scroll-mt-20 py-20 md:py-28">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="rounded-xl border border-champagne/25 bg-velvet p-6 sm:p-10 md:p-14">
          <div className="mb-10 border-b border-silk/12 pb-8 text-center">
            <p className="mb-3 text-xs font-medium tracking-[0.18em] text-champagne uppercase">
              Now Booking 2027 &amp; 2028
            </p>
            <h2 className="font-heading text-4xl font-normal leading-tight text-silk sm:text-5xl lg:text-6xl">
              Reserve Your <span className="italic text-champagne">Consultation.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-silkMuted">
              Share your celebration vision and target dates below. Nina and Char reply personally within 24 to 48 hours to confirm availability and prepare a transparent custom proposal.
            </p>
            <a
              href={`mailto:${TO_EMAIL}`}
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 text-sm text-champagne hover:underline"
            >
              <Mail className="h-4 w-4" />
              {TO_EMAIL}
            </a>
          </div>

          {formState === 'success' ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center py-14 text-center"
            >
              <CheckCircle className="mb-4 h-14 w-14 text-champagne" />
              <h3 className="font-heading italic text-3xl text-silk">Message Sent!</h3>
              <p className="mt-2 text-base text-silkMuted">
                Thank you for reaching out. We&apos;ll reply within 24 to 48 hours.
              </p>
              <button
                type="button"
                onClick={() => setFormState('idle')}
                className="mt-7 min-h-[44px] border border-champagne px-7 py-2.5 text-sm font-medium text-champagne transition-colors hover:bg-champagne hover:text-obsidian"
              >
                Send Another Inquiry
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="quote-website">Website</label>
                <input
                  id="quote-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              {bundleNotice && (
                <div className="flex flex-wrap items-center justify-between gap-3 border border-champagne/50 bg-obsidian px-4 py-3 text-sm text-silk">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 shrink-0 text-champagne" />
                    <span>{bundleNotice}</span>
                  </div>
                  <button
                    type="button"
                    onClick={onClearBundle}
                    className="text-xs text-champagne underline hover:text-silk"
                  >
                    Clear
                  </button>
                </div>
              )}

              <div>
                <span className="mb-2.5 block text-sm font-medium text-silk">
                  Services You&apos;re Interested In
                </span>
                <div className="flex flex-wrap gap-2">
                  {SERVICE_LIST.map((service) => {
                    const active = selectedServices.includes(service.title);
                    return (
                      <button
                        key={service.id}
                        type="button"
                        onClick={() => onToggleService(service.title)}
                        className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition-colors ${
                          active
                            ? 'border-champagne bg-champagne text-obsidian'
                            : 'border-silk/20 bg-obsidian/70 text-silk/85 hover:border-silk/45'
                        }`}
                      >
                        {active ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Plus className="h-3.5 w-3.5 opacity-70" />
                        )}
                        {service.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-silk">
                    First &amp; Last Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    maxLength={120}
                    autoComplete="name"
                    className="w-full border border-silk/20 bg-obsidian px-4 py-3 text-base text-silk placeholder-silkMuted/60 focus:border-champagne focus:outline-none"
                    placeholder="Jane Doe"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-silk">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    maxLength={180}
                    autoComplete="email"
                    className="w-full border border-silk/20 bg-obsidian px-4 py-3 text-base text-silk placeholder-silkMuted/60 focus:border-champagne focus:outline-none"
                    placeholder="jane@example.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label htmlFor="type" className="mb-1.5 block text-sm font-medium text-silk">
                    Event Type
                  </label>
                  <div className="relative">
                    <select
                      id="type"
                      value={form.type}
                      onChange={handleChange}
                      className="w-full appearance-none border border-silk/20 bg-obsidian px-4 py-3 pr-10 text-base text-silk focus:border-champagne focus:outline-none"
                    >
                      <option value="Wedding">Wedding</option>
                      <option value="Birthday / Debut">Birthday / Debut</option>
                      <option value="Baby Shower">Baby Shower</option>
                      <option value="Private Party">Private Party</option>
                      <option value="Corporate Event">Corporate Event</option>
                      <option value="Other">Other</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-silkMuted" />
                  </div>
                </div>
                <div>
                  <label htmlFor="date" className="mb-1.5 block text-sm font-medium text-silk">
                    Estimated Date (Optional)
                  </label>
                  <input
                    type="text"
                    id="date"
                    value={form.date}
                    onChange={handleChange}
                    maxLength={80}
                    className="w-full border border-silk/20 bg-obsidian px-4 py-3 text-base text-silk placeholder-silkMuted/60 focus:border-champagne focus:outline-none"
                    placeholder="e.g., Fall 2027 or Oct 16, 2027"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label htmlFor="location" className="mb-1.5 block text-sm font-medium text-silk">
                    Venue or City (Optional)
                  </label>
                  <input
                    type="text"
                    id="location"
                    value={form.location}
                    onChange={handleChange}
                    maxLength={160}
                    className="w-full border border-silk/20 bg-obsidian px-4 py-3 text-base text-silk placeholder-silkMuted/60 focus:border-champagne focus:outline-none"
                    placeholder="Venue name or city"
                  />
                </div>
                <div>
                  <label htmlFor="guests" className="mb-1.5 block text-sm font-medium text-silk">
                    Estimated Guest Count (Optional)
                  </label>
                  <div className="relative">
                    <select
                      id="guests"
                      value={form.guests}
                      onChange={handleChange}
                      className="w-full appearance-none border border-silk/20 bg-obsidian px-4 py-3 pr-10 text-base text-silk focus:border-champagne focus:outline-none"
                    >
                      <option value="Not sure yet">Not sure yet</option>
                      <option value="Under 50 guests">Under 50 guests</option>
                      <option value="50 - 100 guests">50 – 100 guests</option>
                      <option value="100 - 175 guests">100 – 175 guests</option>
                      <option value="175+ guests">175+ guests</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-silkMuted" />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="message" className="mb-1.5 block text-sm font-medium text-silk">
                  Tell us about your event details *
                </label>
                <textarea
                  id="message"
                  value={form.message}
                  onChange={handleChange}
                  required
                  maxLength={3000}
                  rows={4}
                  className="w-full resize-none border border-silk/20 bg-obsidian px-4 py-3 text-base text-silk placeholder-silkMuted/60 focus:border-champagne focus:outline-none"
                  placeholder="Share your vision, cultural traditions, vibe, or any questions you have..."
                />
              </div>

              {formState === 'error' && (
                <div className="flex items-start gap-2 border border-red-400/35 bg-red-950/40 px-4 py-3 text-sm text-red-100">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="pt-2 text-center">
                <button
                  type="submit"
                  disabled={formState === 'loading'}
                  className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-champagne px-10 py-3.5 text-sm font-medium text-obsidian transition-colors hover:bg-alabaster disabled:cursor-not-allowed disabled:opacity-50 md:w-auto"
                >
                  {formState === 'loading' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      Send Inquiry
                      <Send className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
