import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const navItems = [
  { label: 'Our Story', id: 'about' },
  { label: 'Celebrations', id: 'portfolio' },
  { label: 'Packages', id: 'services' },
  { label: 'Love Notes', id: 'testimonials' },
  { label: 'FAQ', id: 'faq' },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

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

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 bg-alabaster/95 backdrop-blur-md transition-all duration-300 ${
          scrolled
            ? 'border-b border-ink/8 py-2.5 shadow-[0_4px_24px_rgba(28,25,23,0.05)]'
            : 'border-b border-transparent py-4 md:py-5'
        }`}
      >
        <nav
          aria-label="Primary navigation"
          className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-14"
        >
          <a
            href="#home"
            className="inline-flex min-h-[44px] items-center gap-2.5 text-ink focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-sage"
          >
            <span className="font-heading text-3xl font-normal italic tracking-tight text-ink sm:text-[2.05rem]">
              C&amp;N
            </span>
            <span className="hidden text-xs font-medium tracking-[0.14em] text-mutedInk uppercase sm:inline">
              Event Management
            </span>
          </a>

          <ul className="hidden items-center gap-8 lg:flex">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className={`relative inline-flex min-h-[40px] items-center text-sm font-medium transition-colors ${
                      isActive ? 'text-sage' : 'text-mutedInk hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-3">
            <a
              href="#quote"
              className="hidden min-h-[42px] items-center gap-1.5 rounded-full bg-sage px-5 py-2 text-sm font-medium text-silk transition-colors hover:bg-sageDark sm:inline-flex"
            >
              Reserve Your Date
              <ArrowUpRight className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isOpen}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 bg-alabaster/90 text-ink transition-colors hover:border-ink/40 lg:hidden"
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
              className="fixed inset-x-4 top-20 z-50 rounded-2xl border border-ink/10 bg-alabaster p-6 shadow-2xl lg:hidden"
            >
              <div className="mb-3 border-b border-ink/10 pb-2 text-xs font-medium tracking-wide text-mutedInk">
                Vancouver &amp; Lower Mainland · 2027 &amp; 2028
              </div>
              <div className="flex flex-col divide-y divide-ink/8">
                {navItems.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={() => setIsOpen(false)}
                    className={`flex min-h-[48px] items-center justify-between text-base font-medium ${
                      activeSection === item.id ? 'text-sage' : 'text-ink'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-4 w-4 text-mutedInk" />
                  </a>
                ))}
              </div>
              <a
                href="#quote"
                onClick={() => setIsOpen(false)}
                className="mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-sage px-6 py-3 text-sm font-medium text-silk transition-colors hover:bg-sageDark"
              >
                Request Custom Quote
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
