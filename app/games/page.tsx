import Link from 'next/link';
import { ArrowRight, ChevronRight, Gamepad2 } from 'lucide-react';
import TabBar from '@/components/tab-bar';
import styles from './games.module.css';

type Artwork = 'coast' | 'vault' | 'missions' | 'legends';
type Mode = [path: string, title: string, description: string, artwork: Artwork, tile?: number];
const sections: [string, Mode[]][] = [
  ['Quick play', [
    ['play', 'Quick quiz', '10 questions · Night Watch', 'coast'],
    ['match', 'Match', 'Timed pairs or freight run', 'missions', 0],
    ['type', 'Type it', 'Recall or Ion Drive', 'missions', 1],
    ['specimens', 'Specimen Lab', 'Identify & collect', 'missions', 2],
  ]],
  ['Arena', [
    ['knockout', 'Knockout', 'Survive elimination', 'missions', 3],
    ['duel', 'Duel', 'Solo or head to head', 'missions', 4],
    ['heist', 'Heist', 'Raid the vault', 'vault'],
    ['gamble', 'Trust or Bust', 'Split or steal', 'missions', 5],
  ]],
  ['Build & collect', [
    ['tycoon', 'Lab Tycoon', 'Grow your lab', 'legends', 0],
    ['hq', 'Research HQ', 'Upgrade your base', 'legends', 1],
    ['collection', 'Collection', 'Legend cards', 'legends', 2],
    ['event', 'Championship', 'Event standings', 'legends', 3],
  ]],
  ['In class', [
    ['join', 'Join class game', 'Enter a code', 'legends', 4],
    ['boss', 'Weekly boss', 'Fight as a class', 'legends', 5],
  ]],
];

export default function Games() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 pt-6 sm:px-8">
      <header className="mb-4 flex flex-wrap items-center justify-between">
        <h1 className="text-4xl font-black tracking-tight">Play</h1>
        <span className="flex items-center gap-2 text-xs font-bold tracking-widest text-plumdeep"><Gamepad2 /> HSC LEGENDS</span>
      </header>
      <Link href="/campaign" className={styles.hero}>
        <div className={styles.sky} aria-hidden />
        <div className={styles.sparks} aria-hidden>
          {Array.from({length:22},(_,i) => <i key={i} style={{
            left: (35+i*43%64)+'%', bottom: (i*13%60)+'%', animationDelay:(i%9)*.16+'s',
          }}/>)}
        </div>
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
            {modes.map(([path, title, description, artwork, tile]) => (
              <Link key={path} href={'/' + path} className={styles.mode}>
                <div aria-hidden className={styles.frame}>
                  <div className={styles[artwork]} data-tile={tile}/>
                  <ChevronRight size={20}/>
                </div>
                <div className={styles.caption}>
                  <h3 className="font-extrabold leading-tight text-ink">{title}</h3>
                  <p className="mt-1 text-xs text-inksoft">{description}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ))}
      <TabBar active="play" />
    </main>
  );
}
