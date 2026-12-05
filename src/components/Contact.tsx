import { useState, FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Send, CheckCircle, AlertCircle, Loader2, Mail, Check, Plus, ChevronDown, Sparkles } from 'lucide-react';
import emailjs from '@emailjs/browser';
import { SERVICE_LIST } from './Services';

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
const TO_EMAIL = 'eventmanagement.cn@gmail.com';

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

export function Contact({ selectedServices, onToggleService, bundleNotice, onClearBundle }: ContactProps) {
  const [formState, setFormState] = useState<FormState>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    type: 'Wedding',
    date: '',
    location: '',
    guests: 'Not sure yet',
    message: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormState('loading');
    setErrorMessage('');
    const eventDate = form.date || 'Not specified';
    const servicesText = selectedServices.length > 0 ? selectedServices.join(', ') : 'Not specified';
    const fullMessage = [
      `Name: ${form.name}`,
      `Email: ${form.email}`,
      `Services Interested In: ${servicesText}`,
      `Event Type: ${form.type}`,
      `Estimated Date: ${eventDate}`,
      `Venue / City: ${form.location || 'Not specified'}`,
      `Estimated Guest Count: ${form.guests}`,
      '',
      'Event Details:',
      form.message,
    ].join('\n');

    try {
      if (!isEmailJsConfigured) {
        throw new Error('Email service is not configured yet.');
      }

      await emailjs.send(
        SERVICE_ID,
        TEMPLATE_ID,
        {
          to_email: TO_EMAIL,
          from_name: form.name,
          from_email: form.email,
          reply_to: form.email,
          event_type: form.type,
          event_date: eventDate,
          subject: `New ${form.type} inquiry from ${form.name}`,
          message: fullMessage,
        },
        { publicKey: PUBLIC_KEY }
      );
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
    } catch (error) {
      const statusText =
        error && typeof error === 'object' && 'text' in error
          ? String(error.text)
          : error instanceof Error
            ? error.message
            : '';

      setErrorMessage(statusText || `Please email us directly at ${TO_EMAIL}.`);
      setFormState('error');
    }
  };

  return (
    <section id="quote" className="container mx-auto scroll-mt-24 px-6 py-24 lg:px-16">
      <div className="liquid-glass relative mx-auto max-w-4xl overflow-hidden rounded-3xl border border-white/20 p-8 shadow-2xl md:p-12">
        <div className="pointer-events-none absolute top-0 right-0 -z-10 h-64 w-64 rounded-full bg-primary/20 blur-[80px]" />

        <div className="mb-10 text-center">
          <span className="mb-3 inline-block rounded-full border border-white/20 bg-white/5 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white/75">
            Now Booking 2027 / 2028
          </span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            className="mb-4 font-heading italic text-4xl text-white drop-shadow-md md:text-5xl"
          >
            Get a Quote
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ delay: 0.1 }}
            className="mx-auto max-w-2xl text-white/80 drop-shadow"
          >
            Ready to start planning? Tell us a little about your event, and we&apos;ll be in touch within 24–48 hours to discuss how we can bring your vision to life beautifully and affordably.
          </motion.p>
          <motion.a
            href={`mailto:${TO_EMAIL}`}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ delay: 0.2 }}
            className="mt-4 inline-flex items-center gap-2 text-sm text-white/65 transition-colors hover:text-white"
          >
            <Mail className="h-4 w-4" />
            {TO_EMAIL}
          </motion.a>
        </div>

        {formState === 'success' ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-16 text-center"
          >
            <CheckCircle className="mb-4 h-16 w-16 text-green-400" />
            <h3 className="mb-2 font-heading italic text-2xl text-white">Message Sent!</h3>
            <p className="mb-8 text-white/70">We&apos;ll be in touch within 24–48 hours.</p>
            <button
              type="button"
              onClick={() => setFormState('idle')}
              className="liquid-glass rounded-full border border-white/30 px-8 py-3 text-sm text-white transition-colors hover:bg-white/20"
            >
              Send Another
            </button>
          </motion.div>
        ) : (
          <motion.form
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ delay: 0.15, duration: 0.55 }}
            className="relative z-10 space-y-6"
            onSubmit={handleSubmit}
          >
            {/* Bundle Notice Banner */}
            {bundleNotice && (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-primary/40 bg-primary/15 px-4 py-3 text-sm text-white">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 shrink-0 text-primary" />
                  <span>{bundleNotice}</span>
                </div>
                <button
                  type="button"
                  onClick={onClearBundle}
                  className="text-xs text-white/70 underline hover:text-white"
                >
                  Clear
                </button>
              </div>
            )}

            {/* Services Multi-Select Pills */}
            <div className="space-y-2.5">
              <span className="block text-sm font-medium text-white/90">Services You&apos;re Interested In</span>
              <div className="flex flex-wrap gap-2.5">
                {SERVICE_LIST.map((service) => {
                  const active = selectedServices.includes(service.title);
                  return (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => onToggleService(service.title)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-all ${
                        active
                          ? 'border-primary bg-primary text-white shadow-sm'
                          : 'border-white/20 bg-black/25 text-white/80 hover:border-white/40 hover:text-white'
                      }`}
                    >
                      {active ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5 opacity-60" />}
                      {service.title}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium text-white/90">
                  First &amp; Last Name *
                </label>
                <input
                  type="text"
                  id="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-white/20 bg-black/25 px-4 py-3 text-white placeholder-white/40 transition-colors focus:border-white/50 focus:outline-none focus:ring-1 focus:ring-white/50"
                  placeholder="Jane Doe"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium text-white/90">
                  Email Address *
                </label>
                <input
                  type="email"
                  id="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-white/20 bg-black/25 px-4 py-3 text-white placeholder-white/40 transition-colors focus:border-white/50 focus:outline-none focus:ring-1 focus:ring-white/50"
                  placeholder="jane@example.com"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="type" className="text-sm font-medium text-white/90">
                  Event Type
                </label>
                <div className="relative">
                  <select
                    id="type"
                    value={form.type}
                    onChange={handleChange}
                    className="w-full appearance-none rounded-lg border border-white/20 bg-black/25 px-4 py-3 pr-10 text-white transition-colors focus:border-white/50 focus:outline-none focus:ring-1 focus:ring-white/50"
                  >
                    <option value="Wedding" className="bg-[#182630]">Wedding</option>
                    <option value="Birthday / Debut" className="bg-[#182630]">Birthday / Debut</option>
                    <option value="Baby Shower" className="bg-[#182630]">Baby Shower</option>
                    <option value="Private Party" className="bg-[#182630]">Private Party</option>
                    <option value="Corporate Event" className="bg-[#182630]">Corporate Event</option>
                    <option value="Other" className="bg-[#182630]">Other</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-white/60" />
                </div>
              </div>
              <div className="space-y-2">
                <label htmlFor="date" className="text-sm font-medium text-white/90">
                  Estimated Date (Optional)
                </label>
                <input
                  type="text"
                  id="date"
                  value={form.date}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-white/20 bg-black/25 px-4 py-3 text-white placeholder-white/40 transition-colors focus:border-white/50 focus:outline-none focus:ring-1 focus:ring-white/50"
                  placeholder="e.g., Fall 2027 or Oct 16, 2027"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="location" className="text-sm font-medium text-white/90">
                  Venue or City (Optional)
                </label>
                <input
                  type="text"
                  id="location"
                  value={form.location}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-white/20 bg-black/25 px-4 py-3 text-white placeholder-white/40 transition-colors focus:border-white/50 focus:outline-none focus:ring-1 focus:ring-white/50"
                  placeholder="Venue name or city"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="guests" className="text-sm font-medium text-white/90">
                  Estimated Guest Count (Optional)
                </label>
                <div className="relative">
                  <select
                    id="guests"
                    value={form.guests}
                    onChange={handleChange}
                    className="w-full appearance-none rounded-lg border border-white/20 bg-black/25 px-4 py-3 pr-10 text-white transition-colors focus:border-white/50 focus:outline-none focus:ring-1 focus:ring-white/50"
                  >
                    <option value="Not sure yet" className="bg-[#182630]">Not sure yet</option>
                    <option value="Under 50 guests" className="bg-[#182630]">Under 50 guests</option>
                    <option value="50 – 100 guests" className="bg-[#182630]">50 – 100 guests</option>
                    <option value="100 – 175 guests" className="bg-[#182630]">100 – 175 guests</option>
                    <option value="175+ guests" className="bg-[#182630]">175+ guests</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-white/60" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="message" className="text-sm font-medium text-white/90">
                Tell us about your event details *
              </label>
              <textarea
                id="message"
                value={form.message}
                onChange={handleChange}
                required
                rows={4}
                className="w-full resize-none rounded-lg border border-white/20 bg-black/25 px-4 py-3 text-white placeholder-white/40 transition-colors focus:border-white/50 focus:outline-none focus:ring-1 focus:ring-white/50"
                placeholder="Share your vision, cultural traditions, vibe, or any questions you have..."
              />
            </div>

            {formState === 'error' && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-2 rounded-lg border border-red-400/30 bg-red-950/40 px-4 py-3 text-sm leading-relaxed text-red-100"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
                <span>Something went wrong. {errorMessage}</span>
              </motion.div>
            )}

            <div className="pt-2 text-center">
              <button
                type="submit"
                disabled={formState === 'loading'}
                className="mx-auto inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-10 py-3.5 font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 md:w-auto"
              >
                {formState === 'loading' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    Send Inquiry
                    <Send className="ml-1 h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </motion.form>
        )}
      </div>
    </section>
  );
}
