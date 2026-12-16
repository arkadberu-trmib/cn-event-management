import { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Portfolio } from './components/Portfolio';
import { Services } from './components/Services';
import { Testimonials } from './components/Testimonials';
import { FAQ } from './components/FAQ';
import { Contact, StationeryInquiryModal } from './components/Contact';
import { AmbientAudio } from './components/AmbientAudio';

function App() {
  const contactEmail = 'eventmanagement.cn@gmail.com';
  const instagramUrl = 'https://www.instagram.com/eventmanagement.cn?igsh=Z3d3djlocGthNTI5';
  const facebookUrl = 'https://www.facebook.com/share/1CppSJWD8E/?mibextid=wwXIfr';
  const youtubeUrl = 'https://www.youtube.com/@CNEvent';

  const [selectedServices, setSelectedServices] = useState([]);
  const [bundleNotice, setBundleNotice] = useState('');
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [inquiryOpen, setInquiryOpen] = useState(() =>
    typeof window !== 'undefined' && window.location.pathname === '/inquire'
  );

  const openInquiry = useCallback(() => {
    setInquiryOpen(true);
    if (typeof window !== 'undefined' && window.location.pathname !== '/inquire') {
      window.history.pushState({ inquiry: true }, '', '/inquire');
    }
  }, []);

  const closeInquiry = useCallback(() => {
    setInquiryOpen(false);
    if (typeof window !== 'undefined' && window.location.pathname === '/inquire') {
      window.history.pushState({}, '', '/');
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPopState = () => {
      setInquiryOpen(window.location.pathname === '/inquire');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleSelectSingleService = (title) => {
    setSelectedServices((prev) => (prev.includes(title) ? prev : [...prev, title]));
    setBundleNotice(`Selected: ${title}`);
  };

  const handleApplyBundle = (services, notice) => {
    setSelectedServices(services);
    setBundleNotice(notice);
  };

  const handleClearBundle = () => {
    setSelectedServices([]);
    setBundleNotice('');
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-alabaster font-body text-ink">
      <Navbar onOpenInquiry={openInquiry} audioPlaying={audioPlaying} />

      <main>
        <Hero onOpenInquiry={openInquiry} />
        <About onOpenInquiry={openInquiry} />
        <Portfolio />
        <Services
          onSelectService={handleSelectSingleService}
          onApplyBundle={handleApplyBundle}
          onOpenInquiry={openInquiry}
        />
        <Testimonials />
        <FAQ />
        <Contact onOpenInquiry={openInquiry} />
      </main>

      <StationeryInquiryModal
        isOpen={inquiryOpen}
        onClose={closeInquiry}
        selectedServices={selectedServices}
        bundleNotice={bundleNotice}
        onClearBundle={handleClearBundle}
      />

      <AmbientAudio onStateChange={setAudioPlaying} />

      <footer className="atelier-twilight border-t border-silk/15 py-10 md:py-14">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-14">
          <div className="flex flex-col items-start justify-between gap-8 border-b border-silk/15 pb-10 md:flex-row md:items-end">
            <div>
              <h2 className="font-heading italic text-3xl text-silk sm:text-4xl">
                C&amp;N Event Management
              </h2>
              <p className="mt-2 text-sm text-silkMuted">
                Beautiful Events, Effortlessly Planned · Vancouver &amp; Lower Mainland, BC
              </p>
              <a
                href={`mailto:${contactEmail}`}
                className="mt-3 inline-flex min-h-[44px] items-center text-sm text-champagne hover:underline"
              >
                {contactEmail}
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-sm text-silkMuted">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center hover:text-champagne"
              >
                Instagram
              </a>
              <a
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center hover:text-champagne"
              >
                Facebook
              </a>
              <a
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center hover:text-champagne"
              >
                YouTube
              </a>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-3 text-xs text-silkMuted sm:flex-row sm:items-center">
            <p>&copy; {new Date().getFullYear()} C&amp;N Event Management. All rights reserved.</p>
            <a
              href="https://www.onin.studio/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1 text-silkMuted transition-colors hover:text-champagne"
            >
              Crafted by <span className="font-medium text-silk">ONIN Studio</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
