import Link from 'next/link';
import { ArrowRight, Boxes, Building2, ChevronRight, Dices, FlaskConical, Gamepad2, Keyboard, Layers, Link2, LogIn, Microscope, Skull, Swords, Trophy, Vault, Zap, type LucideIcon } from 'lucide-react';
import TabBar from '@/components/tab-bar';
import styles from './games.module.css';

type Mode = [string, string, string, LucideIcon, string];
const sections: [string, Mode[]][] = [
  ['Quick play', [
    ['play', 'Quick quiz', '10 questions · Night Watch', Zap, '#b44528'],
    ['match', 'Match', 'Timed pairs or freight run', Link2, '#00766e'],
    ['type', 'Type it', 'Recall or Ion Drive', Keyboard, '#6645bd'],
    ['specimens', 'Specimen Lab', 'Identify & collect', Microscope, '#225db1'],
  ]],
  ['Arena', [
    ['knockout', 'Knockout', 'Survive elimination', Skull, '#77418d'],
    ['duel', 'Duel', 'Solo or head to head', Swords, '#ae365f'],
    ['heist', 'Heist', 'Raid the vault', Vault, '#965611'],
    ['gamble', 'Trust or Bust', 'Split or steal', Dices, '#25587c'],
  ]],
  ['Build & collect', [
    ['tycoon', 'Lab Tycoon', 'Grow your lab', FlaskConical, '#00766e'],
    ['hq', 'Research HQ', 'Upgrade your base', Building2, '#6342aa'],
    ['collection', 'Collection', 'Legend cards', Layers, '#ae365f'],
    ['event', 'Championship', 'Event standings', Trophy, '#965611'],
  ]],
  ['In class', [
    ['join', 'Join class game', 'Enter a code', LogIn, '#225db1'],
    ['boss', 'Weekly boss', 'Fight as a class', Boxes, '#b44528'],
  ]],
];

export default function Games() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 pt-6 sm:px-8">
      <header className="mb-4 flex items-center justify-between">
        <h1 className="text-4xl font-black tracking-tight">Play</h1>
        <span className="flex items-center gap-2 text-xs font-bold tracking-widest text-plumdeep"><Gamepad2 /> HSC LEGENDS</span>
      </header>
      <Link href="/campaign" className={styles.hero}>
        <div className={styles.sky} aria-hidden />
        <div className={styles.boss} aria-hidden />
        <div className="relative">
          <span className="text-xs tracking-widest font-bold text-teal-200">SOLO ADVENTURE</span>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight">Campaign</h2>
          <p className="mt-1 text-sm">Take on the bosses.</p>
          <span className="mt-5 inline-flex items-center gap-3 rounded-xl bg-amber-300 px-4 py-2 font-bold text-ink shadow-[0_3px_0_#b77424]">Play now <ArrowRight size={18}/></span>
        </div>
      </Link>
      {sections.map(([heading, modes]) => (
        <section key={heading} className="my-6">
          <h2 className="mb-3 text-xl font-extrabold">{heading}</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {modes.map(([path, title, description, Icon, color]) => (
              <Link key={path} href={'/' + path} className={styles.mode} style={{color}}>
                <span className={styles.icon}><Icon size={23} strokeWidth={2.4}/></span>
                <ChevronRight className="absolute top-5 right-3" size={17}/>
                <h3 className="mt-3 font-extrabold leading-tight text-ink">{title}</h3>
                <p className="mt-1 text-xs text-inksoft">{description}</p>
              </Link>
            ))}
          </div>
        </section>
      ))}
      <TabBar active="play" />
    </main>
  );
}
