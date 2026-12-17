import Link from 'next/link';
import { ArrowLeft, Atom, Calculator, ChartSpline, Dna, FlaskConical, Radical } from 'lucide-react';
import { SUBJECTS, type Subject } from '@/lib/questions';

const subjects = {
  biology: [Dna, '#067566'], chemistry: [FlaskConical, '#a83862'], physics: [Atom, '#285cb3'],
  'maths-standard': [Calculator, '#a94e19'], 'maths-advanced': [ChartSpline, '#6946ad'], 'maths-ext1': [Radical, '#305977'],
} as const;

export function SoloSetup({ title, description, loading, onStart, children }: {
  title: string;
  description: string;
  loading: boolean;
  onStart: (subject: Subject, year: 11 | 12) => void;
  children?: React.ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-6">
      <Link href="/games" className="inline-flex items-center gap-2 text-sm font-bold text-plumdeep"><ArrowLeft size={18}/> All games</Link>
      <header className="mt-4 rounded-3xl bg-linear-to-br from-[#282548] to-[#344e71] p-5 text-white shadow-[0_4px_0_#191836]">
        <h1 className="text-3xl font-black">{title}</h1>
        <p className="mt-1 text-sm text-slate-100">{description}</p>
        {children}
      </header>
      <h2 className="mt-6 mb-3 text-lg font-extrabold" role="status">{loading ? 'Loading questions…' : 'Choose your subject and year'}</h2>
      <div className="grid gap-3">
        {SUBJECTS.map(({id, label}) => {
          const [Icon, color] = subjects[id];
          return (
            <div key={id} className="lg-card flex items-center gap-2 p-2 sm:p-3">
              <span className="hidden min-[360px]:block rounded-xl p-2" style={{color, background: color + '18'}}><Icon size={21}/></span>
              <span className="flex-1 font-display font-bold leading-tight">{label}</span>
              {([11, 12] as const).map(year => (
                <button key={year} aria-label={label + ' Year ' + year} disabled={loading} onClick={() => onStart(id, year)}
                  className="min-h-11 rounded-xl bg-[#f1ecfc] px-3 font-bold text-plumdeep hover:bg-plumdeep hover:text-white active:translate-y-0.5 disabled:opacity-40">
                  Y{year}
                </button>
              ))}
            </div>
          );
        })}
      </div>
    </main>
  );
}

export function RoundBar({ subject, label, stat, completed, total, children }: {
  subject: Subject; label: string; stat: string; completed: number; total: number; children: React.ReactNode;
}) {
  const [Icon] = subjects[subject];
  return (
    <header className="mx-auto w-full max-w-lg overflow-hidden rounded-2xl bg-[#102039] font-display font-bold text-white">
      {children}
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-3 py-2 text-sm tabular-nums">
        <span className="flex items-center gap-1.5"><Icon size={17} aria-hidden className="text-teal-200"/>
          {SUBJECTS.find(s => s.id === subject)?.label}
        </span>
        <span className="text-xs">{label}</span>
        <span className="text-teal-200">{stat}</span>
      </div>
      <div className="flex gap-1 px-3 pb-2" aria-hidden>
        {Array.from({length:total}, (_,i) =>
          <span key={i} className={'h-1 flex-1 rounded-full ' + (i<completed ? 'bg-amber-300' : 'bg-white/30')}/>)}
      </div>
    </header>
  );
}
