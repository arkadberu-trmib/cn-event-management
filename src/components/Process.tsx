import { motion } from 'framer-motion';
import { CalendarCheck, ClipboardList, Coffee, Sparkles } from 'lucide-react';

const steps = [
  {
    number: '01',
    title: 'Discovery Chat',
    description:
      "Tell us your story, target date, traditions, and priorities. We'll recommend the package that fits your celebration best.",
    icon: Coffee,
  },
  {
    number: '02',
    title: 'Tailored Plan & Timeline',
    description:
      'We craft your master run-of-show, floor layout, decor cues, and program script—including any cultural rituals or family moments.',
    icon: ClipboardList,
  },
  {
    number: '03',
    title: 'Vendor & Rehearsal Prep',
    description:
      'We confirm every vendor load-in, run final walkthroughs, and handle last-minute curveballs quietly before they ever reach you.',
    icon: CalendarCheck,
  },
  {
    number: '04',
    title: 'Celebrate Stress-Free',
    description:
      'Be 100% present with your guests while Nina coordinates behind the scenes and Char keeps the room smiling on the mic.',
    icon: Sparkles,
  },
];

export function Process() {
  return (
    <section id="process" className="container mx-auto scroll-mt-24 px-5 py-14 sm:px-6 md:py-20 lg:px-16">
      <div className="mb-10 text-center md:mb-14">
        <span className="mb-3 inline-block rounded-full border border-white/20 bg-white/5 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white/75">
          How It Works
        </span>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          className="mb-4 font-heading italic text-4xl text-white drop-shadow-md md:text-5xl"
        >
          From Vision to &ldquo;I Do&rdquo;
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ delay: 0.1 }}
          className="mx-auto max-w-2xl text-white/80 drop-shadow"
        >
          A calm, structured four-step experience designed so you can enjoy the excitement of planning without the overwhelm.
        </motion.p>
      </div>

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, i) => {
          const Icon = step.icon;
          return (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ delay: i * 0.08, duration: 0.55 }}
              className="liquid-glass rounded-2xl border border-white/20 p-7"
            >
              <div className="mb-5 flex items-center justify-between">
                <span className="font-heading italic text-3xl text-primary">{step.number}</span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <h3 className="mb-2 font-heading text-2xl text-white">{step.title}</h3>
              <p className="text-sm leading-relaxed text-white/75">{step.description}</p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
