import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Services } from './components/Services';
import { Process } from './components/Process';
import { About } from './components/About';
import { Portfolio } from './components/Portfolio';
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
    <div className="relative isolate min-h-screen overflow-x-hidden font-body text-white">
      {/* Global Fixed Video Background */}
      <div className="site-background" aria-hidden="true">
        <video autoPlay loop muted playsInline className="h-full w-full object-cover">
          <source
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260306_115329_5e00c9c5-4d69-49b7-94c3-9c31c60bb644.mp4"
            type="video/mp4"
          />
        </video>
        {/* Global Dark overlay to ensure text readability */}
        <div className="absolute inset-0 bg-black/60" />
      </div>

      <Navbar />
      <main>
        <Hero />
        <Services onSelectService={handleSelectSingleService} onApplyBundle={handleApplyBundle} />
        <Process />
        <About />
        <Portfolio />
        <Testimonials />
        <FAQ />
        <Contact
          selectedServices={selectedServices}
          onToggleService={handleToggleService}
          bundleNotice={bundleNotice}
          onClearBundle={handleClearBundle}
        />
      </main>

      <footer className="mt-12 border-t border-white/10 bg-black/30 py-16 backdrop-blur-lg">
        <div className="container mx-auto px-6 text-center">
          <h2 className="mb-4 font-heading italic text-3xl text-white lg:text-4xl">C&amp;N Event Management</h2>
          <p className="mb-3 text-white/80">Beautiful Events, Effortlessly Planned</p>
          <a
            href={`mailto:${contactEmail}`}
            className="mb-8 inline-flex items-center gap-2 text-sm text-white/60 transition-colors hover:text-white"
          >
            {contactEmail}
          </a>
          <div className="mb-12 mt-6 flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm text-white/70">
            <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">
              Instagram
            </a>
            <a href={facebookUrl} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">
              Facebook
            </a>
            <a href={youtubeUrl} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">
              YouTube
            </a>
            <a href="#services" className="transition-colors hover:text-white">
              Packages
            </a>
            <a href="#faq" className="transition-colors hover:text-white">
              FAQ
            </a>
            <a href="#quote" className="transition-colors hover:text-white">
              Get a Quote
            </a>
          </div>
          <p className="text-xs text-white/40">© 2026 C&amp;N Event Management. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
