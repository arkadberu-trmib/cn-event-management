import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { EditorialCursor } from './components/EditorialCursor';
import { Hero } from './components/Hero';
import { TandemTimeline } from './components/TandemTimeline';
import { VelocityRibbon } from './components/VelocityRibbon';
import { CurtainReveal } from './components/CurtainReveal';
import { Portfolio } from './components/Portfolio';
import { Services } from './components/Services';
import { About } from './components/About';
import { Testimonials } from './components/Testimonials';
import { FAQ } from './components/FAQ';
import { Contact } from './components/Contact';

function App() {
  const contactEmail = 'eventmanagement.cn@gmail.com';
  const instagramUrl = 'https://www.instagram.com/eventmanagement.cn?igsh=Z3d3djlocGthNTI5';
  const facebookUrl = 'https://www.facebook.com/share/1CppSJWD8E/?mibextid=wwXIfr';
  const youtubeUrl = 'https://www.youtube.com/@CNEvent';

  const [selectedServices, setSelectedServices] = useState(['Day-of Coordination']);
  const [bundleNotice, setBundleNotice] = useState('');

  const handleSelectSingleService = (title) => {
    setSelectedServices((prev) => (prev.includes(title) ? prev : [...prev, title]));
    setBundleNotice(`Added "${title}" to your quote inquiry below.`);
  };

  const handleApplyBundle = (services, notice) => {
    setSelectedServices(services);
    setBundleNotice(notice);
  };

  const handleToggleService = (title) => {
    setSelectedServices((prev) =>
      prev.includes(title) ? prev.filter((item) => item !== title) : [...prev, title]
    );
  };

  const handleClearBundle = () => {
    setSelectedServices([]);
    setBundleNotice('');
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-ivory font-body text-ink">
      <EditorialCursor />
      <Navbar />

      <main>
        <Hero />
        <TandemTimeline />
        <VelocityRibbon />
        <CurtainReveal />
        <Portfolio />
        <Services
          onSelectService={handleSelectSingleService}
          onApplyBundle={handleApplyBundle}
        />
        <About />
        <Testimonials />
        <FAQ />
        <Contact
          selectedServices={selectedServices}
          onToggleService={handleToggleService}
          bundleNotice={bundleNotice}
          onClearBundle={handleClearBundle}
        />
      </main>

      <footer className="maison-dark border-t border-silk/15 py-14">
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
