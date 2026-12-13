import { motion } from 'framer-motion';
import { ArrowUpRight, Globe, HeartHandshake, Sparkles, Star } from 'lucide-react';
import { BlurText } from './BlurText';

export function Hero() {
  return (
    <section id="home" className="relative flex min-h-[100svh] flex-col justify-between pt-24 pb-8 md:min-h-screen md:pt-28 md:pb-10">
      <div className="container relative z-10 mx-auto my-auto flex flex-col items-start px-6 lg:px-16">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="liquid-glass mb-6 flex items-center rounded-full p-1 pr-4"
        >
          <span className="mr-3 rounded-full bg-primary px-3 py-1 text-xs font-bold text-white">
            New
          </span>
          <span className="font-body text-sm font-medium text-white/90">
            Now Booking 2027 / 2028
          </span>
        </motion.div>

        {/* Semantic H1 Heading */}
        <BlurText
          as="h1"
          text="Beautiful Events, Effortlessly Planned"
          className="mb-5 max-w-3xl font-heading italic text-[2.6rem] leading-[0.95] tracking-normal text-white drop-shadow-lg sm:text-6xl md:mb-8 md:text-7xl lg:text-[5.5rem]"
        />

        {/* Subheading */}
        <motion.p
          initial={{ filter: 'blur(10px)', opacity: 0, y: 20 }}
          animate={{ filter: 'blur(0px)', opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.55 }}
          className="mb-7 max-w-xl font-body text-base leading-relaxed text-white/90 drop-shadow sm:text-lg md:mb-10 md:text-xl"
        >
          We create unforgettable events that feel effortlessly elegant and timelessly refined. Let Nina and Char bring your vision to life.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.75 }}
          className="flex w-full flex-col items-stretch gap-3.5 sm:w-auto sm:flex-row sm:items-center sm:gap-5"
        >
          <a
            href="#quote"
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-primary px-8 py-3.5 font-medium text-white shadow-lg shadow-black/25 transition-all hover:-translate-y-0.5 hover:bg-primary/90"
          >
            Get a Custom Quote
            <ArrowUpRight className="h-5 w-5" />
          </a>
          <a
            href="#services"
            className="liquid-glass flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-white/25 px-8 py-3.5 font-medium text-white transition-colors hover:bg-white/15"
          >
            Explore Packages &amp; Estimator
            <Sparkles className="h-4 w-4 text-primary" />
          </a>
        </motion.div>
      </div>

      {/* Subtle Trust Strip */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.9 }}
        className="container relative z-10 mx-auto mt-8 px-6 md:mt-12 lg:px-16"
      >
        <div className="liquid-glass flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 px-5 py-4 text-sm font-medium tracking-wide text-white/85 sm:px-6">
          <div className="flex items-center gap-2">
            <HeartHandshake className="h-4 w-4 shrink-0 text-primary" />
            <span>Sister Duo Tandem — Planner &amp; Emcee</span>
          </div>
          <span className="hidden text-white/25 md:inline">|</span>
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 shrink-0 text-primary" />
            <span>Cultural &amp; Filipino Wedding Specialists</span>
          </div>
          <span className="hidden text-white/25 md:inline">|</span>
          <div className="flex items-center gap-2">
            <Star className="h-4 w-4 shrink-0 fill-primary text-primary" />
            <span>5.0 Client Love Notes Across Weddings &amp; Celebrations</span>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
