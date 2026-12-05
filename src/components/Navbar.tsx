import { useState, useEffect } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const navItems = [
  { label: 'Home', id: 'home' },
  { label: 'Services', id: 'services' },
  { label: 'Process', id: 'process' },
  { label: 'About', id: 'about' },
  { label: 'Portfolio', id: 'portfolio' },
  { label: 'Love Notes', id: 'testimonials' },
  { label: 'FAQ', id: 'faq' },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const handleScroll = () => setIsOpen(false);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('keydown', handleKeyDown);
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
      { rootMargin: '-35% 0px -55% 0px' }
    );

    navItems.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <>
      <nav
        aria-label="Main navigation"
        className="fixed top-4 left-0 right-0 z-50 flex items-center justify-between px-6 lg:px-16 pointer-events-none"
      >
        {/* Logo */}
        <a
          href="#home"
          className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/10 font-heading italic text-2xl text-white backdrop-blur-md transition-colors hover:bg-white/20"
        >
          C&amp;N
        </a>

        {/* Desktop Links */}
        <div className="pointer-events-auto hidden md:flex items-center rounded-full liquid-glass px-2 py-1.5">
          <ul className="flex items-center space-x-1 px-2 text-sm font-medium text-white/85 font-body">
            {navItems.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className={`rounded-full px-3.5 py-1.5 transition-colors hover:text-white ${
                    activeSection === item.id ? 'bg-white/15 text-white' : ''
                  }`}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <a
            href="#quote"
            className="ml-2 flex items-center gap-1 rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-primary/90"
          >
            Get a Quote
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        {/* Mobile: Hamburger */}
        <div className="pointer-events-auto md:hidden">
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/20"
            aria-label="Toggle menu"
            aria-expanded={isOpen}
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Close menu"
              onClick={() => setIsOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="fixed inset-0 z-30 bg-black/40 md:hidden"
            />
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              className="fixed top-20 left-4 right-4 z-40 rounded-2xl border border-white/30 bg-[#233848]/85 p-5 shadow-2xl shadow-black/30 backdrop-blur-2xl md:hidden"
            >
              <ul className="mb-5 divide-y divide-white/10">
                {navItems.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={() => setIsOpen(false)}
                      className="block py-3 text-base font-semibold text-white transition-colors hover:text-white/80"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
              <a
                href="#quote"
                onClick={() => setIsOpen(false)}
                className="flex w-full items-center justify-center gap-1 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-black/20 transition-colors hover:bg-primary/90"
              >
                Get a Quote
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
