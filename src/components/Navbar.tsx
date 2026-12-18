import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { SoundwaveGlyph } from './AmbientAudio';

const navItems = [
  { label: 'Story', id: 'about' },
  { label: 'Portfolio', id: 'portfolio' },
  { label: 'Packages', id: 'services' },
  { label: 'Notes', id: 'testimonials' },
  { label: 'FAQ', id: 'faq' },
];

interface NavbarProps {
  onOpenInquiry: () => void;
  audioPlaying?: boolean;
}

export function Navbar({ onOpenInquiry, audioPlaying = false }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
      setIsOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-32% 0px -58% 0px' }
    );

    ['home', ...navItems.map((i) => i.id), 'quote'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;

    const syncHeaderHeight = () => {
      // Only sync from the settled scrolled height (ignore unscrolled desktop lg:py-4)
      if (!scrolled && window.innerWidth >= 1024) return;
      const height = el.getBoundingClientRect().height;
      if (height > 0) {
        document.documentElement.style.setProperty(
          '--header-h',
          `${Math.max(56, Math.floor(height) - 1)}px`
        );
      }
    };

    syncHeaderHeight();
    const observer = new ResizeObserver(syncHeaderHeight);
    observer.observe(el);
    window.addEventListener('resize', syncHeaderHeight, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', syncHeaderHeight);
    };
  }, [scrolled]);

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed inset-x-0 top-0 z-50 bg-alabaster/95 backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-300 ${
          scrolled
            ? 'border-b border-ink/10 py-2.5 shadow-[0_4px_24px_rgba(27,23,20,0.05)]'
            : 'border-b border-transparent py-2.5 lg:py-4'
        }`}
      >
        <nav
          aria-label="Primary navigation"
          className="mx-auto flex max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12"
        >
          <a
            href="#home"
            className="inline-flex min-h-[44px] items-center gap-2.5 text-ink focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-brass"
          >
            <span className="font-heading text-3xl font-normal italic tracking-tight text-ink sm:text-[2rem]">
              C&amp;N
            </span>
            <span className="hidden text-[11px] font-medium tracking-[0.18em] text-mutedInk uppercase md:inline">
              Event Management
            </span>
          </a>

          <ul className="hidden items-center gap-9 lg:flex">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className={`inline-flex min-h-[40px] items-center text-sm font-medium transition-colors ${
                      isActive ? 'text-ink' : 'text-mutedInk hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenInquiry}
              className="hidden min-h-[40px] items-center gap-1.5 rounded-full border border-ink/20 bg-transparent px-5 py-1.5 text-sm font-medium text-ink transition-colors hover:border-espresso hover:bg-espresso hover:text-silk sm:inline-flex"
            >
              Inquire
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('cn-toggle-ambient-audio'))}
              aria-pressed={audioPlaying}
              aria-label={audioPlaying ? 'Mute ambient music' : 'Play ambient music'}
              title={audioPlaying ? 'Mute ambient music' : 'Play ambient music'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 bg-alabaster text-ink transition-colors hover:border-brass lg:hidden"
            >
              <SoundwaveGlyph isPlaying={audioPlaying} />
            </button>

            <button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isOpen}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 bg-alabaster text-ink transition-colors hover:border-ink/40 lg:hidden"
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Close navigation drawer"
              onClick={() => setIsOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-40 bg-obsidian/45 backdrop-blur-sm lg:hidden"
            />
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="fixed inset-x-4 top-[72px] z-50 rounded-2xl border border-ink/10 bg-alabaster p-6 shadow-2xl lg:hidden"
            >
              <div className="mb-3 border-b border-ink/10 pb-2 text-xs font-medium tracking-wide text-mutedInk">
                Vancouver · 2027 &amp; 2028
              </div>
              <div className="flex flex-col divide-y divide-ink/10">
                {navItems.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={() => setIsOpen(false)}
                    className={`flex min-h-[48px] items-center justify-between text-base font-medium ${
                      activeSection === item.id ? 'text-brass' : 'text-ink'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-4 w-4 text-mutedInk" />
                  </a>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onOpenInquiry();
                }}
                className="mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-espresso px-6 py-3 text-sm font-medium text-silk transition-colors hover:bg-espressoSoft"
              >
                Check Your Date
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
