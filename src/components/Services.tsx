import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Check, ChevronDown } from 'lucide-react';
import { MaskedHeadline } from './MaskedHeadline';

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
      'A confident, engaging host to guide your event from start to finish, keeping your guests entertained and your program running seamlessly.',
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
  { id: 'day-of', title: 'Day-of Coordination', shortTitle: 'Day-of', price: 1000, sub: 'From $1,000' },
  { id: 'partial-planning', title: 'Partial Planning & Coordination', shortTitle: 'Partial', price: 1800, sub: 'From $1,800' },
  { id: 'full-planning', title: 'Full Wedding Planning', shortTitle: 'Full Planning', price: 2500, sub: 'From $2,500' },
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
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({ 'day-of': true });
  const [activeMobileId, setActiveMobileId] = useState<string>(SERVICE_LIST[0].id);
  const [selectedBaseId, setSelectedBaseId] = useState<string>('day-of');
  const [selectedAddons, setSelectedAddons] = useState<string[]>(['emcee']);

  const activeMobileService =
    SERVICE_LIST.find((s) => s.id === activeMobileId) || SERVICE_LIST[0];

  // Pointer-tracked warm champagne rim illumination across obsidian offerings & composer
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const fineHover = window.matchMedia('(pointer: fine) and (hover: hover)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fineHover || reduceMotion) return;

    const cards = Array.from(document.querySelectorAll<HTMLElement>('.cn-flashlight-card'));
    if (cards.length === 0) return;

    const visibleCards = new Set<HTMLElement>(cards);
    let pointer = { x: -9999, y: -9999, active: false };
    let rafId = 0;

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const el = entry.target as HTMLElement;
        if (entry.isIntersecting) visibleCards.add(el);
        else {
          visibleCards.delete(el);
          el.dataset.flLit = 'false';
        }
      });
    });
    cards.forEach((c) => io.observe(c));

    const updateCards = () => {
      rafId = 0;
      if (!pointer.active) {
        visibleCards.forEach((c) => {
          c.dataset.flLit = 'false';
        });
        return;
      }

      const radius = 260;
      const rects = Array.from(visibleCards).map((el) => ({ el, rect: el.getBoundingClientRect() }));
      rects.forEach(({ el, rect }) => {
        const x = pointer.x - rect.left;
        const y = pointer.y - rect.top;
        const dx = Math.max(0, -x, x - rect.width);
        const dy = Math.max(0, -y, y - rect.height);
        const lit = Math.hypot(dx, dy) < radius;
        el.dataset.flLit = lit ? 'true' : 'false';
        if (lit) {
          el.style.setProperty('--fl-x', `${x.toFixed(1)}px`);
          el.style.setProperty('--fl-y', `${y.toFixed(1)}px`);
        }
      });
    };

    const scheduleUpdate = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateCards);
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY, active: true };
      scheduleUpdate();
    };

    const onClear = () => {
      pointer.active = false;
      scheduleUpdate();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    window.addEventListener('blur', onClear);
    document.addEventListener('pointerleave', onClear);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('blur', onClear);
      document.removeEventListener('pointerleave', onClear);
    };
  }, []);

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
        `Suite attached: ${pickedLabels.join(' + ')} (Est. starting at $${estimatedTotal.toLocaleString()}+ CAD)`
      );
    }
    document.getElementById('quote')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleInquireSingle = (title: string) => {
    onSelectService(title);
    document.getElementById('quote')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="services" className="maison-dark scroll-mt-20 py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-14">
        <div className="mb-10 flex flex-col justify-between gap-6 border-b border-silk/15 pb-8 md:mb-14 lg:flex-row lg:items-end">
          <div>
            <p className="mb-3 text-xs font-medium tracking-[0.18em] text-champagne uppercase">
              Packages &amp; Investment
            </p>
            <MaskedHeadline
              text="Atelier Offerings"
              accentText="(CAD)."
              accentClassName="italic text-champagne"
              className="font-heading text-4xl font-normal leading-tight text-silk sm:text-5xl lg:text-6xl"
            />
          </div>
          <p className="max-w-md text-base leading-relaxed text-silkMuted">
            Transparent starting investment tailored around how far along your planning is. Inspect deliverables below or compose your custom celebration suite.
          </p>
        </div>

        {/* Mobile Adaptive Tier Switcher (< 768px) */}
        <div className="mb-10 space-y-4 md:hidden">
          <div role="tablist" aria-label="Event packages" className="grid grid-cols-2 gap-2">
            {SERVICE_LIST.map((service, idx) => {
              const isActive = service.id === activeMobileService.id;
              const spanLast = idx === SERVICE_LIST.length - 1;
              return (
                <button
                  key={service.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveMobileId(service.id)}
                  className={`flex min-h-[48px] items-center justify-center border px-3 py-2 text-center text-sm font-medium transition-colors ${
                    spanLast ? 'col-span-2' : ''
                  } ${
                    isActive
                      ? 'border-champagne bg-champagne text-obsidian'
                      : 'border-silk/20 bg-velvet text-silk/85'
                  }`}
                >
                  {service.title}
                </button>
              );
            })}
          </div>

          <div className="border border-silk/20 bg-velvet p-6">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs font-medium tracking-[0.14em] text-champagne uppercase">
                {activeMobileService.category}
              </span>
              {activeMobileService.badge && (
                <span className="border border-champagne/40 px-2.5 py-0.5 text-xs text-champagne">
                  {activeMobileService.badge}
                </span>
              )}
            </div>
            <h3 className="font-heading text-3xl text-silk">{activeMobileService.title}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-silkMuted">{activeMobileService.description}</p>
            <ul className="mt-4 space-y-2 border-t border-silk/15 pt-4 text-sm text-silk/90">
              {activeMobileService.includes.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-champagne" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-col gap-3 border-t border-silk/15 pt-4">
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-silkMuted uppercase">Starting Investment</span>
                <span className="font-heading text-2xl text-champagne tabular-figures">
                  {activeMobileService.priceLabel}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleInquireSingle(activeMobileService.title)}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 bg-champagne px-5 py-3 text-sm font-medium text-obsidian"
              >
                Inquire About {activeMobileService.title}
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Atelier Ledger (>= 768px) */}
        <div className="mb-14 hidden divide-y divide-silk/15 border-y border-silk/15 md:block">
          {SERVICE_LIST.map((service, idx) => {
            const open = !!expandedCards[service.id];
            return (
              <div
                key={service.id}
                className="cn-flashlight-card flashlight-surface transition-colors hover:bg-velvet/45"
              >
                <span className="flashlight-overlay" aria-hidden="true" />
                <div className="relative z-[2] grid grid-cols-12 items-center gap-6 px-4 py-6 lg:px-6">
                  <div className="col-span-5">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-medium text-champagne tabular-figures">
                        0{idx + 1}
                      </span>
                      <span className="text-xs tracking-[0.14em] text-silkMuted uppercase">
                        {service.category}
                      </span>
                      {service.badge && (
                        <span className="border border-champagne/40 px-2 py-0.5 text-xs text-champagne">
                          {service.badge}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 font-heading text-3xl text-silk">{service.title}</h3>
                  </div>

                  <p className="col-span-4 text-sm leading-relaxed text-silkMuted">
                    {service.description}
                  </p>

                  <div className="col-span-3 flex items-center justify-end gap-4">
                    <span className="font-heading text-2xl text-champagne tabular-figures">
                      {service.priceLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleCard(service.id)}
                      aria-expanded={open}
                      aria-label={`Toggle details for ${service.title}`}
                      className="flex h-10 w-10 items-center justify-center border border-silk/20 text-silk transition-colors hover:border-champagne hover:text-champagne"
                    >
                      <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                </div>

                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: 'easeOut' }}
                      className="overflow-hidden border-t border-silk/10 bg-velvet/70"
                    >
                      <div className="grid grid-cols-12 items-center gap-6 px-6 py-6">
                        <ul className="col-span-8 grid grid-cols-2 gap-x-8 gap-y-2.5 text-sm text-silk/90">
                          {service.includes.map((line) => (
                            <li key={line} className="flex items-start gap-2.5">
                              <Check className="mt-0.5 h-4 w-4 shrink-0 text-champagne" />
                              <span>{line}</span>
                            </li>
                          ))}
                        </ul>
                        <div className="col-span-4 flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleInquireSingle(service.title)}
                            className="inline-flex min-h-[44px] items-center gap-2 border border-champagne px-5 py-2.5 text-sm font-medium text-champagne transition-colors hover:bg-champagne hover:text-obsidian"
                          >
                            Select {service.title}
                            <ArrowUpRight className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Interactive Celebration Suite Composer */}
        <div className="cn-flashlight-card flashlight-surface border border-champagne/25 bg-velvet/90 p-6 sm:p-8 lg:p-10">
          <span className="flashlight-overlay" aria-hidden="true" />
          <div className="relative z-[2] grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-6 lg:col-span-8">
              <div>
                <p className="text-xs font-medium tracking-[0.16em] text-champagne uppercase">
                  Celebration Suite Composer
                </p>
                <h3 className="mt-1 font-heading text-3xl text-silk sm:text-4xl">
                  Build Your Custom C&amp;N Package
                </h3>
              </div>

              <div>
                <p className="mb-2.5 text-sm font-medium text-silk/90">
                  1. Choose Core Planning Level
                </p>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {BASE_TIERS.map((tier) => {
                    const active = selectedBaseId === tier.id;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setSelectedBaseId(tier.id)}
                        className={`min-h-[56px] border p-3 text-left transition-colors ${
                          active
                            ? 'border-champagne bg-champagne text-obsidian'
                            : 'border-silk/15 bg-obsidian/60 text-silk hover:border-silk/40'
                        }`}
                      >
                        <p className="text-sm font-medium">{tier.shortTitle}</p>
                        <p
                          className={`mt-0.5 text-xs tabular-figures ${
                            active ? 'text-obsidian/80' : 'text-silkMuted'
                          }`}
                        >
                          {tier.sub}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-2.5 text-sm font-medium text-silk/90">
                  2. Bundle Add-On Specialties
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {ADDONS.map((addon) => {
                    const checked = selectedAddons.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddon(addon.id)}
                        className={`flex min-h-[54px] items-center justify-between border px-4 py-3 text-left transition-colors ${
                          checked
                            ? 'border-champagne bg-obsidian text-silk'
                            : 'border-silk/15 bg-obsidian/40 text-silkMuted hover:border-silk/35 hover:text-silk'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-medium text-silk">{addon.title}</p>
                          <p className="text-xs text-silkMuted">{addon.sub}</p>
                        </div>
                        <span
                          className={`flex h-6 w-6 items-center justify-center border ${
                            checked ? 'border-champagne bg-champagne text-obsidian' : 'border-silk/30'
                          }`}
                        >
                          {checked && <Check className="h-3.5 w-3.5" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between border border-silk/15 bg-obsidian p-6 lg:col-span-4 lg:p-7">
              <div>
                <p className="text-xs font-medium tracking-[0.14em] text-champagne uppercase">
                  Estimated Starting Investment
                </p>
                <p className="mt-3 font-heading text-5xl text-silk tabular-figures">
                  ${estimatedTotal.toLocaleString()}
                  <span className="ml-1.5 text-lg text-champagne">CAD</span>
                </p>
                <p className="mt-2 text-xs leading-relaxed text-silkMuted">
                  {pickedLabels.length > 0
                    ? `Selected: ${pickedLabels.join(' + ')}. Final custom pricing tailored on your free discovery call.`
                    : 'Select a planning tier or add-on to preview your custom suite.'}
                </p>
              </div>

              <button
                type="button"
                disabled={pickedLabels.length === 0}
                onClick={handleInquireBundle}
                className="mt-6 flex min-h-[48px] w-full items-center justify-center gap-2 bg-champagne px-5 py-3 text-sm font-medium text-obsidian transition-colors hover:bg-ivory disabled:cursor-not-allowed disabled:opacity-45"
              >
                Attach Suite to Quote
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
