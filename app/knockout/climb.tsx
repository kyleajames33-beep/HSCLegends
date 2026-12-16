'use client';

import { useEffect, useReducer, useRef, useState } from 'react';
import { ChevronLeft, MountainSnow, Shield, Timer } from 'lucide-react';
import { climb, newClimb, routes, stages, type Route } from '@/lib/knockout-climb';
import KnockoutPeak from '@/components/knockout-peak';
import AnswerTile from '@/components/answer-tile';

const primary = 'mt-4 w-full rounded-xl bg-amber-300 px-4 py-3 font-bold text-slate-950 shadow-[0_3px_0_#b77921] active:translate-y-0.5';

export default function Climb({ exit }: { exit: () => void }) {
  const [game, dispatch] = useReducer(climb, false, newClimb);
  const [remaining, setRemaining] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const { phase, history, deadline, shield, timed, route } = game;
  const last = history.at(-1);
  const out = !!last && !last.saved && !last.points;
  const cleared = history.length - Number(out);
  const score = history.reduce((sum, a) => sum + a.points, 0);
  const correct = history.filter(a => a.points).length;
  const stage = stages[phase === 'feedback' ? history.length - 1 : history.length];
  const question = stage?.[route];
  const won = cleared === stages.length;

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [phase]);

  useEffect(() => {
    if (deadline === null) return;
    const tick = () => {
      const now = Date.now();
      setRemaining(Math.max(0, Math.ceil((deadline - now) / 1000)));
      if (now >= deadline) dispatch({ type: 'expire', now });
    };
    const timer = window.setInterval(tick, 200);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [deadline]);

  function start(path: Route, now: number) {
    setRemaining(routes[path].seconds);
    dispatch({ type: 'start', route: path, now });
  }

  return (
    <section className="mx-auto w-full max-w-xl">
      <div className="mb-2 flex items-center justify-between text-sm">
        <button className="flex min-h-11 items-center gap-1 text-cyan-100" onClick={exit}><ChevronLeft size={16}/> Knockout</button>
        <span className="font-bold tabular-nums text-amber-200">{score} pts · {cleared}/{stages.length} cleared</span>
      </div>
      <KnockoutPeak stages={stages.length} progress={cleared / stages.length} status={out ? 'out' : won ? 'win' : shield === 'armed' ? 'shield' : 'normal'} compact />
      <div className="mt-4 flex items-center justify-between gap-2 text-xs font-bold tracking-wide text-cyan-100">
        <span>CHEMISTRY · {phase === 'result' ? 'RESULTS' : `STAGE ${phase === 'feedback' ? history.length : history.length + 1}`}</span>
        {phase === 'question' && timed ?
          <span role="timer" className={`flex items-center gap-1 tabular-nums ${remaining <= 5 ? 'text-rose-200' : ''}`}><Timer size={15}/>{remaining}s</span>
          : <span>{timed ? 'Timed' : 'Untimed'}</span>}
      </div>
      <h1 tabIndex={-1} ref={heading} className="mt-2 font-display text-lg min-[360px]:text-xl font-bold leading-snug outline-none">
        {phase === 'result' ? (won ? 'Summit reached!' : 'Knocked out')
          : phase === 'plan' ? stage.topic
          : phase === 'feedback' ? (last?.choice === null ? 'Time ran out' : last?.points ? `Correct · +${last.points} pts` : 'Not quite')
          : question.stem}
      </h1>

      {phase === 'plan' && (
        <>
          {history.length === 0 && (
            <>
              <p className="mt-2 text-sm text-slate-200">Reach the peak in six rounds. Choose your route each round. One miss ends the climb unless you arm your shield first.</p>
              <button type="button" aria-pressed={timed} onClick={() => dispatch({type:'mode'})}
                className="mt-4 flex min-h-11 w-full items-center justify-between rounded-xl bg-white/10 px-4 text-sm font-bold">
                <span className="flex items-center gap-2"><Timer size={17}/>Timed mode</span>
                <span className={timed ? 'text-teal-200' : 'text-slate-200'}>{timed ? 'On' : 'Off'}</span>
              </button>
            </>
          )}
          <p className="mt-5 text-sm font-semibold">{history.length ? 'Choose the next route' : 'Choose a route to begin'}</p>
          {(['ridge','summit'] as const).map(path => (
            <button key={path} onClick={() => start(path, Date.now())}
              className={`mt-3 flex w-full items-center gap-3 rounded-2xl border p-4 text-left active:translate-y-0.5 ${path === 'ridge' ? 'border-teal-300/50 bg-teal-900/50' : 'border-amber-200/50 bg-orange-900/40'}`}>
              <MountainSnow className={path === 'ridge' ? 'text-teal-200' : 'text-amber-200'} />
              <span className="flex-1"><b>{routes[path].label}</b>
                <span className="block text-sm text-slate-200">{path === 'ridge' ? 'Core concept' : 'Challenge'}{timed && ` · ${routes[path].seconds}s`}</span>
              </span>
              <b>{routes[path].points} pts</b>
            </button>
          ))}
          <p className="mt-4 text-center text-sm text-slate-300">Practice only · No XP or league points</p>
        </>
      )}
      {phase === 'question' && (
        <>
          <button aria-pressed={shield === 'armed'} disabled={shield === 'spent'}
            className={`my-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border px-2 text-sm font-bold ${shield === 'armed' ? 'border-teal-200 bg-teal-200 text-slate-950' : 'border-white/30 bg-white/10'}`}
            onClick={() => dispatch({type:'shield', now:Date.now()})}>
            <Shield size={17}/>{shield === 'spent' ? 'Shield used' : shield === 'armed' ? 'Shield armed · Tap to cancel' : 'Arm shield for this round'}
          </button>
          <div className={`grid gap-2 sm:gap-3 ${question.options.every(o => o.length <= 11)
            ? 'grid-cols-2 max-sm:[&>button]:flex-col max-sm:[&>button]:gap-1 max-sm:[&>button]:p-2 max-sm:[&>button]:text-center'
            : 'sm:grid-cols-2 max-sm:[&>button]:min-h-12 max-sm:[&>button]:p-2'}`}>
            {question.options.map((text, i) => (
              <AnswerTile key={i} index={i} onClick={() => dispatch({type:'answer', choice:i, now:Date.now()})}>{text}</AnswerTile>
            ))}
          </div>
          {shield !== 'spent' && <p className="mt-4 text-sm text-slate-300">An armed shield is spent even if you answer correctly. It saves you from one miss{timed ? ' or timeout' : ''}.</p>}
        </>
      )}
      {phase === 'feedback' && last && (
        <>
          <div className="mt-3 rounded-2xl border border-white/15 bg-slate-950/40 p-4 text-sm">
            <p className="text-slate-200">{question.stem}</p>
            {!last.points && last.choice !== null && <p className="mt-2 text-rose-200">Your answer · {question.options[last.choice]}</p>}
            <p className="mt-2 font-bold text-teal-200">Answer · {question.options[question.answer]}</p>
            <p className="mt-2">{question.why}</p>
          </div>
          {last.saved && <p role="status" className="mt-3 font-bold text-teal-200">Shield saved you · 0 points</p>}
          <button className={primary} onClick={() => dispatch({type:'next'})}>{out || won ? 'See results' : 'Choose next route'}</button>
        </>
      )}
      {phase === 'result' && (
        <>
          <p className="mt-2 text-sm text-slate-200">{correct} correct from {history.length} attempts · {score} practice points</p>
          <button onClick={() => dispatch({type:'restart'})} className={primary}>Climb again</button>
          <h2 className="mt-6 font-bold">Review your route</h2>
          {history.map((attempt, i) => {
            const q = stages[i][attempt.route];
            return (
              <details key={i} className="mt-2 rounded-xl bg-white/10 p-3 text-sm">
                <summary className="cursor-pointer font-bold">{stages[i].topic} · {routes[attempt.route].label} · {attempt.saved ? 'Saved' : attempt.points ? '+' + attempt.points : 'Out'}</summary>
                <p className="mt-3">{q.stem}</p>
                {!attempt.points && <p className="mt-1 text-rose-200">{attempt.choice === null ? 'Time ran out' : 'You chose ' + q.options[attempt.choice]}</p>}
                <p className="mt-1 font-bold text-teal-200">{q.options[q.answer]}</p>
                <p className="mt-1">{q.why}</p>
              </details>
            );
          })}
        </>
      )}
    </section>
  );
}
