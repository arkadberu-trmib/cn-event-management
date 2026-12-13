import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, Check, ChevronDown } from 'lucide-react';

export const SERVICE_LIST = [
  {
    id: 'full-planning',
    title: 'Full Wedding Planning',
    category: 'Planning Package',
    badge: null as string | null,
    description: 'From concept to execution, we handle every detail so you can enjoy your day stress-free.',
    price: 2500,
    priceLabel: 'Starting at $2,500',
    includes: [
      'End-to-end planning roadmap, budget guidance & checklist',
      'Vendor sourcing, outreach, and contract coordination',
      'Full master timeline, floor plan & cultural tradition guidance',
      'Rehearsal management + full wedding day coordination team',
    ],
  },
  {
    id: 'partial-planning',
    title: 'Partial Planning & Coordination',
    category: 'Planning Package',
    badge: 'Balanced Fit',
    description:
      'You have a few vendors selected and some details underway. We step in to complete the plan and bring it all together.',
    price: 1800,
    priceLabel: 'Starting at $1,800',
    includes: [
      'Review of existing bookings + help filling remaining vendor gaps',
      'Monthly check-ins and personalized planning milestones',
      'Master timeline creation & vendor communication takeover',
      'Rehearsal direction + full wedding day execution',
    ],
  },
  {
    id: 'day-of',
    title: 'Day-of Coordination',
    category: 'Planning Package',
    badge: 'Most Popular',
    description: 'You planned the details, we ensure your vision comes to life flawlessly on the big day.',
    price: 1000,
    priceLabel: 'Starting at $1,000',
    includes: [
      'Pre-wedding handover meeting & timeline polish (4–6 weeks out)',
      'Final confirmations with all booked vendors',
      'Ceremony rehearsal coordination & cue management',
      'Full on-site management from setup through grand exit',
    ],
  },
  {
    id: 'emcee',
    title: 'Wedding Emcee',
    category: 'Add-On or Standalone',
    badge: 'Hosted by Char',
    description:
      'A confident, engaging host to guide your event from start to finish — keeping your guests entertained and your program running seamlessly.',
    price: 600,
    priceLabel: 'Starting at $600',
    includes: [
      'Custom reception script & seamless program pacing',
      'Lively introductions, games, toasts & cultural cues',
      'Direct sync with DJ, photographer, and coordinator',
      'Warm, upbeat energy that makes every guest feel included',
    ],
  },
  {
    id: 'decor-setup',
    title: 'Decor Setup Add-On',
    category: 'Add-On Service',
    badge: null as string | null,
    description:
      "Share your decor plan and instructions, and we'll handle the setup so you can be fully present and enjoy the day.",
    price: 300,
    priceLabel: 'Starting at $300',
    includes: [
      'Styled placement of signage, centerpieces & table accents',
      'Welcome table, seating chart, card box & favor styling',
      'Final visual walkthrough before guests arrive',
      'Optional end-of-night personal decor pack-down coordination',
    ],
  },
];

const BASE_TIERS = [
  { id: 'none', title: 'Add-Ons Only', shortTitle: 'Add-Ons Only', price: 0, sub: 'Emcee or decor only' },
  { id: 'day-of', title: 'Day-of Coordination', shortTitle: 'Day-of Coordination', price: 1000, sub: 'Starting at $1,000' },
  {
    id: 'partial-planning',
    title: 'Partial Planning & Coordination',
    shortTitle: 'Partial Planning',
    price: 1800,
    sub: 'Starting at $1,800',
  },
  { id: 'full-planning', title: 'Full Wedding Planning', shortTitle: 'Full Wedding Planning', price: 2500, sub: 'Starting at $2,500' },
];

const ADDONS = [
  { id: 'emcee', title: 'Wedding Emcee', price: 600, sub: 'Hosted by Char · +$600' },
  { id: 'decor-setup', title: 'Decor Setup Add-On', price: 300, sub: 'Venue decor styling · +$300' },
];

interface ServicesProps {
  onSelectService: (serviceTitle: string) => void;
  onApplyBundle: (services: string[], notice: string) => void;
}

export function Services({ onSelectService, onApplyBundle }: ServicesProps) {
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const [activeMobileId, setActiveMobileId] = useState<string>(SERVICE_LIST[0]?.id ?? '');
  const [selectedBaseId, setSelectedBaseId] = useState<string>('day-of');
  const [selectedAddons, setSelectedAddons] = useState<string[]>(['emcee']);

  const activeMobileService =
    SERVICE_LIST.find((s) => s.id === activeMobileId) || SERVICE_LIST[0];

  const toggleCard = (id: string) => {
    setExpandedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const baseTier = BASE_TIERS.find((t) => t.id === selectedBaseId);
  const pickedLabels: string[] = [];
  let estimatedTotal = baseTier ? baseTier.price : 0;
  if (baseTier && baseTier.id !== 'none') pickedLabels.push(baseTier.title);
  ADDONS.forEach((addon) => {
    if (selectedAddons.includes(addon.id)) {
      estimatedTotal += addon.price;
      pickedLabels.push(addon.title);
    }
  });

  const handleInquireBundle = () => {
    if (pickedLabels.length > 0) {
      onApplyBundle(
        pickedLabels,
        `Bundle applied: ${pickedLabels.join(' + ')} (Est. starting at $${estimatedTotal.toLocaleString()}+)`
      );
    }
    document.getElementById('quote')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleInquireSingle = (title: string) => {
    onSelectService(title);
    document.getElementById('quote')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="services" className="container mx-auto scroll-mt-24 px-5 py-14 sm:px-6 md:py-24 lg:px-16">
      <div className="mb-10 text-center md:mb-16">
        <span className="mb-3 inline-block rounded-full border border-white/20 bg-white/5 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white/75">
          Packages &amp; Add-Ons
        </span>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          className="mb-4 font-heading italic text-4xl text-white drop-shadow-md md:text-5xl"
        >
          Our Offerings
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ delay: 0.1 }}
          className="mx-auto max-w-2xl text-white/80 drop-shadow"
        >
          Curated experiences crafted to bring your vision to life with uncompromising elegance. Expand any package to see what&apos;s included, or build your custom bundle below.
        </motion.p>
      </div>

      {/* Dedicated Adaptive Mobile Package Switcher (< 768px): compact selector + single expanded card */}
      <div className="mb-10 space-y-4 md:hidden">
        <div
          role="tablist"
          aria-label="Event packages"
          className="grid grid-cols-2 gap-2.5"
        >
          {SERVICE_LIST.map((service, idx) => {
            const isActive = service.id === activeMobileService.id;
            const spanLast = idx === SERVICE_LIST.length - 1 && SERVICE_LIST.length % 2 === 1;
            return (
              <button
                key={service.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveMobileId(service.id)}
                className={`flex min-h-[48px] items-center justify-center rounded-xl border px-3 py-2.5 text-center text-sm font-semibold leading-tight transition-all ${
                  spanLast ? 'col-span-2' : ''
                } ${
                  isActive
                    ? 'border-primary bg-primary text-white shadow-md'
                    : 'border-white/20 bg-white/5 text-white/85 hover:border-white/40'
                }`}
              >
                {service.title}
              </button>
            );
          })}
        </div>

        <div className="liquid-glass rounded-2xl border border-white/25 p-6 shadow-lg">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-white/80">
              {activeMobileService.category}
            </span>
            {activeMobileService.badge && (
              <span className="rounded-full bg-primary/90 px-3 py-1 text-xs font-semibold text-white">
                {activeMobileService.badge}
              </span>
            )}
          </div>

          <h3 className="font-heading text-2xl leading-tight text-white">
            {activeMobileService.title}
          </h3>
          <p className="mt-2.5 text-[15px] leading-relaxed text-white/85">
            {activeMobileService.description}
          </p>

          <ul className="mt-4 space-y-2 border-t border-white/15 pt-4 text-sm leading-relaxed text-white/90">
            {activeMobileService.includes.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check className="mt-1 h-4 w-4 shrink-0 text-primary" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex flex-col gap-3 border-t border-white/15 pt-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-white/75">
                Investment
              </span>
              <span className="text-base font-semibold text-white">
                {activeMobileService.priceLabel}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleInquireSingle(activeMobileService.title)}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white shadow-md transition-colors hover:bg-primary/90"
            >
              Inquire About {activeMobileService.title}
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Desktop 5 Service Cards (>= 768px — untouched) */}
      <div className="mx-auto hidden max-w-6xl grid-cols-1 gap-7 md:grid md:grid-cols-2 xl:grid-cols-6">
        {SERVICE_LIST.map((service, i) => {
          const isOpen = !!expandedCards[service.id];
          return (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ delay: i * 0.08, duration: 0.55 }}
              className={`liquid-glass flex h-full flex-col rounded-2xl border border-white/20 p-7 shadow-lg transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl xl:col-span-2 ${
                i === 3 ? 'xl:col-start-2' : ''
              }`}
            >
              <div className="mb-4 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/60">
                  {service.category}
                </span>
                {service.badge && (
                  <span className="rounded-full bg-primary/85 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    {service.badge}
                  </span>
                )}
              </div>

              <h3 className="mb-3 font-heading text-2xl leading-tight text-white md:text-[1.7rem]">{service.title}</h3>
              <p className="mb-5 text-sm leading-relaxed text-white/75">{service.description}</p>

              {/* Expandable What's Included */}
              <div className="mb-5">
                <button
                  type="button"
                  onClick={() => toggleCard(service.id)}
                  aria-expanded={isOpen}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white/80 transition-colors hover:text-white"
                >
                  <span>What&apos;s included</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden"
                    >
                      <ul className="mt-3 space-y-2 border-t border-white/10 pt-3 text-xs leading-relaxed text-white/80">
                        {service.includes.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/15 pt-4">
                <span className="text-sm font-semibold text-white">{service.priceLabel}</span>
                <button
                  type="button"
                  onClick={() => handleInquireSingle(service.title)}
                  className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:border-primary hover:bg-primary"
                >
                  Inquire
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Interactive Package & Add-On Estimator */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.6 }}
        className="liquid-glass mx-auto mt-10 max-w-5xl rounded-3xl border border-white/25 p-5 shadow-2xl sm:p-7 md:mt-14 md:p-10"
      >
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Interactive Estimator</span>
            <h3 className="mt-1 font-heading italic text-3xl text-white md:text-4xl">Build Your Event Bundle</h3>
            <p className="mt-2 max-w-xl text-sm text-white/75">
              Combine a planning tier with our emcee or decor add-ons to see an instant starting estimate and carry your selection straight into your inquiry.
            </p>
          </div>
          <div className="rounded-2xl border border-white/20 bg-black/30 px-6 py-4 text-left md:text-right">
            <p className="text-xs uppercase tracking-widest text-white/60">Starting Estimate</p>
            <p className="font-heading italic text-4xl text-white">
              {estimatedTotal > 0 ? `$${estimatedTotal.toLocaleString()}+` : 'Custom Quote'}
            </p>
            <p className="mt-0.5 text-xs text-white/70">
              {pickedLabels.length > 0
                ? `${pickedLabels.length} service${pickedLabels.length > 1 ? 's' : ''} selected`
                : 'Select at least one service'}
            </p>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-white/70">
              1. Choose Planning Level
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {BASE_TIERS.map((tier) => {
                const active = selectedBaseId === tier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setSelectedBaseId(tier.id)}
                    className={`min-h-[48px] rounded-xl border p-3.5 text-left transition-all ${
                      active
                        ? 'border-primary bg-primary/25 text-white shadow-md'
                        : 'border-white/15 bg-black/20 text-white/80 hover:border-white/35 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold">{tier.shortTitle}</span>
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                          active ? 'border-primary bg-primary' : 'border-white/35'
                        }`}
                      >
                        {active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-white/65">{tier.sub}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-white/70">
              2. Add Optional Services
            </p>
            <div className="space-y-2.5">
              {ADDONS.map((addon) => {
                const active = selectedAddons.includes(addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => toggleAddon(addon.id)}
                    className={`flex min-h-[48px] w-full items-center justify-between rounded-xl border p-3.5 text-left transition-all ${
                      active
                        ? 'border-primary bg-primary/25 text-white shadow-md'
                        : 'border-white/15 bg-black/20 text-white/80 hover:border-white/35 hover:bg-white/5'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold">{addon.title}</p>
                      <p className="text-xs text-white/65">{addon.sub}</p>
                    </div>
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded border ${
                        active ? 'border-primary bg-primary text-white' : 'border-white/35 text-transparent'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-xs text-white/55">
              * Final pricing is tailored to guest count, venue logistics, and timeline needs during your complimentary consultation.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 sm:flex-row">
          <div className="flex flex-wrap items-center gap-2 text-xs text-white/75">
            {pickedLabels.length > 0 ? (
              pickedLabels.map((lbl) => (
                <span
                  key={lbl}
                  className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-white/90"
                >
                  {lbl}
                </span>
              ))
            ) : (
              <span className="text-white/55">Pick a package or add-on above to estimate your starting investment.</span>
            )}
          </div>
          <button
            type="button"
            onClick={handleInquireBundle}
            className="inline-flex min-h-[48px] w-full shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-7 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-primary/90 sm:w-auto"
          >
            Inquire With This Bundle
            <ArrowDownRight className="h-4 w-4" />
          </button>
        </div>
      </motion.div>
    </section>
  );
}
