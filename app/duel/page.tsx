'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Harbour from './harbour';
import Channel from './channel';
import Regatta from './regatta';
import { Compass, Sailboat, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/use-user';
import { SUBJECTS, type Subject } from '@/lib/questions';
import AnswerTile from '@/components/answer-tile';
import MathText from '@/components/math-text';
import Avatar from '@/components/avatar';
import { celebrate } from '@/lib/confetti';
import {
  duelFindOrCreate, duelQuestion, duelAnswer, duelResult, getDuelLadder, duelMyElo, duelTier,
  type DuelMatch, type DuelQ, type DuelResult, type LadderRow,
} from '@/lib/duel';

type Phase = 'channel' | 'solo' | 'pick' | 'playing' | 'done' | 'ladder';

export default function DuelPage() {
  const sb = useMemo(() => createClient(), []);
  const { user, loading } = useUser();
  const [phase, setPhase] = useState<Phase>('pick');
  const [subject, setSubject] = useState<Subject>('biology');
  const [year, setYear] = useState<11 | 12>(12);
  const [ranked, setRanked] = useState(true);

  const [duel, setDuel] = useState<DuelMatch | null>(null);
  const [total, setTotal] = useState(5);
  const [index, setIndex] = useState(0);
  const [q, setQ] = useState<DuelQ | null>(null);
  const [answered, setAnswered] = useState<{ correct: boolean; correct_index: number } | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [rounds, setRounds] = useState<{ question: DuelQ; choice: number; key: number; correct: boolean }[]>([]);
  const score = rounds.filter(r => r.correct).length;
  const feedback = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (answered) feedback.current?.scrollIntoView({block: 'nearest'});
  }, [answered]);
  const title = useRef<HTMLHeadingElement>(null);
  const submitting = useRef(false);
  useEffect(() => {
    title.current?.focus({preventScroll:true});
    window.scrollTo(0,0);
  }, [index, phase]);
  const [result, setResult] = useState<DuelResult | null>(null);
  const [ladder, setLadder] = useState<LadderRow[]>([]);
  const division = `${user?.id}/${subject}/${year}`;
  const [myElo, setMyElo] = useState<{ division: string; elo: number; wins: number; losses: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  // Your division badge on the pick screen — refetched per subject/year and after a result.
  useEffect(() => {
    if (!user) return;
    let live = true;
    duelMyElo(sb, user.id, subject, year).then((e) => { if (live) setMyElo({...e, division}); }).catch(() => {});
    return () => { live = false; };
  }, [user, subject, year, sb, result, division]);

  useEffect(() => {
    if (!result || result.outcome === 'pending') return;
    if (result.outcome === 'win') {
      celebrate(true);
      sb.rpc('increment_quest', { p_metric: 'duel_win', p_amount: 1 }).then(undefined, () => {});
    }
    // promotion to a new division is worth its own celebration even on a draw
    if (ranked && result.my_delta != null && result.outcome !== 'win') {
      const up = duelTier(result.my_elo).min > duelTier(result.my_elo - result.my_delta).min;
      if (up) celebrate(true);
    }
  }, [result, sb, ranked]);

  async function find() {
    if (!user || busy) return;
    setBusy(true); setErr('');
    try {
      // If loading the first prompt failed, retry that match without rejoining.
      const m = duel ?? await duelFindOrCreate(sb, subject, year, ranked);
      if (!duel) sb.rpc('increment_quest', { p_metric: 'arena_game', p_amount: 1 }).then(undefined, () => {});
      setDuel(m); setResult(null); setRounds([]); setIndex(0); setAnswered(null); setPicked(null);
      const first = await duelQuestion(sb, m.duel_id, 0);
      if (!first) throw new Error('Question unavailable. Please retry.');
      setQ(first); setTotal(first.total);
      setPhase('playing');
    } catch (e) { setErr(msg(e)); } finally { setBusy(false); }
  }
  async function answer(choice: number) {
    if (!duel || !q || answered || submitting.current || busy) return;
    submitting.current = true;
    setBusy(true); setErr(''); setPicked(choice);
    try {
      const r = await duelAnswer(sb, duel.duel_id, index, choice);
      if (!r) throw new Error('Answer not received. Try again.');
      setAnswered(r);
      setRounds(rows => [...rows, {question:q, choice, key:r.correct_index, correct:r.correct}]);
    } catch (e) { setErr(msg(e)); } finally { submitting.current = false; setBusy(false); }
  }
  async function next() {
    if (!duel || !answered || busy || submitting.current || (result && result.outcome !== 'pending')) return;
    submitting.current = true;
    setBusy(true); setErr('');
    try {
      if (index + 1 >= total) {
        const outcome = await duelResult(sb, duel.duel_id);
        if (!outcome) throw new Error('Result unavailable. Please retry.');
        setResult(outcome); setPhase('done');
      } else {
        const nq = await duelQuestion(sb, duel.duel_id, index + 1);
        if (!nq) throw new Error('Question unavailable. Please retry.');
        setQ(nq); setIndex(index + 1); setAnswered(null); setPicked(null);
      }
    } catch (e) { setErr(msg(e)); }
    finally { submitting.current = false; setBusy(false); }
  }
  async function openLadder() {
    if (busy) return;
    setBusy(true); setErr('');
    try {
      setLadder(await getDuelLadder(sb, subject, year));
      setPhase('ladder');
    } catch (e) { setErr(msg(e)); } finally { setBusy(false); }
  }
  function pick() {
    setPhase('pick'); setDuel(null); setResult(null); setErr(''); setIndex(0);
  }

  if (phase === 'channel') return <Channel exit={() => setPhase('pick')} />;
  if (phase === 'solo') return <Regatta exit={() => setPhase('pick')} />;

  // ---------- PICK ----------
  if (phase === 'pick') {
    return (
      <Shell>
        <Link href="/games" className="mb-3 text-sm font-bold text-plumdeep">← All games</Link>
        <Harbour light="twilight" rival={.66} fly />
        <h1 ref={title} tabIndex={-1} className="mt-3 text-4xl font-black outline-none">Duel</h1>
        <button disabled={busy} onClick={() => setPhase('solo')}
          style={{background: 'linear-gradient(90deg,#0b213bee,#0b213b99 60%,#0b213bce),url(/art/tides/sunrise.webp) center/cover'}}
          className="mt-3 flex items-center gap-3 rounded-2xl bg-[#122f48] p-4 text-left text-white active:translate-y-0.5">
          <Sailboat className="shrink-0 text-teal-200"/>
          <span className="flex-1"><b className="block text-lg">Harbour Run</b>
            <span className="block text-sm text-teal-100">Solo · Maths Standard</span></span>
          <ChevronRight className="shrink-0"/>
        </button>
        <button disabled={busy} onClick={() => setPhase('channel')}
          style={{background: 'linear-gradient(90deg,#0b213bee,#0b213b99 60%,#0b213bce),url(/art/tides/coral.webp) center/cover'}}
          className="mt-3 flex items-center gap-3 rounded-2xl bg-[#123d4e] p-4 text-left text-white active:translate-y-0.5">
          <Compass className="shrink-0 text-amber-200"/>
          <span className="flex-1"><b className="block text-lg">Channel Race</b>
            <span className="block text-sm text-teal-100">Plot a faster route · Solo networks</span></span>
          <ChevronRight className="shrink-0"/>
        </button>
        <h2 className="mt-5 text-xl font-bold">Head to head</h2>
        <p className="text-inksoft text-sm mt-1">Face another player on the same five questions. Ranked duels affect your rating.</p>
        {!user ? (
          loading ? <p role="status" className="mt-4">Checking sign-in…</p> :
          <Link href="/login?next=/duel" className="lg-btn lg-btn-primary mt-5 px-5 py-3 text-center">Sign in to challenge a player</Link>
        ) : <>
          {myElo?.division === division && <RankCard elo={myElo.elo} wins={myElo.wins} losses={myElo.losses} label={`${SUBJECTS.find((s) => s.id === subject)?.label} · Y${year}`} />}
          <fieldset disabled={busy || !!duel}>
            <legend className="sr-only">Duel settings</legend>
            <div className="mt-4 flex flex-wrap gap-2 pb-1">
              {SUBJECTS.map((s) => (
                <button key={s.id} aria-pressed={subject === s.id} onClick={() => setSubject(s.id)}
                  className={`whitespace-nowrap min-h-11 rounded-full px-3 py-1.5 text-sm font-semibold ${subject === s.id ? 'bg-plum text-white' : 'bg-parchment-deep text-ink'}`}>{s.label}</button>
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {[11, 12].map((y) => (
                <button key={y} aria-pressed={year === y} onClick={() => setYear(y as 11 | 12)}
                  className={`min-h-11 rounded-full px-3 py-1 text-sm font-semibold ${year === y ? 'bg-plumdeep text-white' : 'bg-parchment-deep text-ink'}`}>Year {y}</button>
              ))}
              <div className="flex gap-1 rounded-full bg-parchment-deep p-1">
                {[['Ranked', true], ['Casual', false]].map(([lbl, val]) => (
                  <button key={lbl as string} aria-pressed={ranked === val} onClick={() => setRanked(val as boolean)}
                    className={`min-h-11 rounded-full px-3 py-1 text-sm font-semibold ${ranked === val ? 'bg-plum text-white' : 'text-ink'}`}>{lbl}</button>
                ))}
              </div>
            </div>
          </fieldset>
          <button onClick={find} disabled={busy} className="lg-btn lg-btn-primary mt-6 w-full px-6 py-5 text-lg disabled:opacity-40">
            {busy ? 'Finding…' : duel ? 'Retry first question' : 'Find a Duel'}
          </button>
          {duel && !busy && <button className="min-h-11 underline" onClick={pick}>Cancel</button>}
          <button onClick={openLadder} disabled={busy || !!duel} className="lg-card mt-3 flex items-center justify-between px-4 py-3.5">
            <span className="font-display font-bold text-ink">🏆 Duel ladder</span>
            <span className="text-sm text-inksoft">ELO rankings</span>
          </button>
          {err && <Err>{err}</Err>}
        </>}
        <Home />
      </Shell>
    );
  }

  // ---------- PLAYING ----------
  if (phase === 'playing' && q) {
    return (
      <Shell wide>
        <Harbour light="noon" you={score/total} underway={!!score} missed={answered?.correct === false} />
        <div className="mt-3 flex items-center justify-between gap-2 text-sm text-inksoft">
          <span className="shrink-0">Q{index + 1}/{total} · {score} correct</span>
          <span className="truncate">{duel?.is_opponent ? `vs ${duel.opp_name} (${duel.opp_elo})` : 'setting the pace'}</span>
        </div>
        <div className="mt-1 h-2 rounded-full bg-parchment-deep overflow-hidden">
          <div className="h-full bg-gold" style={{ width: `${((index + Number(!!answered)) / total) * 100}%` }} />
        </div>
        <h1 tabIndex={-1} ref={title} className="mt-4 outline-none text-xl md:text-3xl md:text-center font-display font-bold text-ink leading-snug"><MathText text={q.stem ?? ''} /></h1>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {(q.options ?? []).map((o, i) => (
            <AnswerTile key={i} index={i} disabled={busy || !!answered} onClick={() => answer(i)}
              reveal={answered ? (i === answered.correct_index ? 'correct' : i === picked ? 'wrong' : 'dim') : null}>
              <MathText text={o} />
            </AnswerTile>
          ))}
        </div>
        {answered && (
          <div ref={feedback} className="mt-4 pb-2">
            <p role="status" className={`font-display font-extrabold ${answered.correct ? 'text-teal-800' : 'text-rose-900'}`}>
              {answered.correct ? '✓ Correct' : <>✗ Incorrect · <MathText text={q.options?.[answered.correct_index] ?? ''}/></>}
            </p>
            <button onClick={next} disabled={busy} className="lg-btn lg-btn-primary mt-2 w-full px-4 py-4">
              {index + 1 >= total ? 'See result' : 'Next'}
            </button>
          </div>
        )}
        {err && <Err>{err}</Err>}
      </Shell>
    );
  }

  // ---------- DONE ----------
  if (phase === 'done' && result) {
    const pending = result.outcome === 'pending';
    const emoji = pending ? '⏳' : result.outcome === 'win' ? '🏆' : result.outcome === 'draw' ? '🤝' : '💔';
    const nowTier = duelTier(result.my_elo);
    const oldTier = !pending && ranked && result.my_delta != null ? duelTier(result.my_elo - result.my_delta) : null;
    const move = oldTier ? (nowTier.min > oldTier.min ? 'up' : nowTier.min < oldTier.min ? 'down' : null) : null;
    return (
      <Shell>
        <Harbour light="twilight" you={result.my_score/total} rival={pending || result.opp_score == null ? undefined : result.opp_score/total}/>
        <div className="mt-4 flex flex-col items-center text-center">
          <div className="lg-pop text-6xl">{emoji}</div>
          <h1 ref={title} tabIndex={-1} className="text-2xl font-extrabold outline-none">{pending ? `You scored ${result.my_score}/${total}` : result.outcome.toUpperCase()}</h1>
          {pending ? (
            <>
              <p role="status" className="mt-2 text-inksoft">Waiting for your opponent to finish.</p>
              <button disabled={busy} onClick={next} className="lg-btn lg-btn-primary mt-4 w-full py-3">{busy ? 'Checking…' : 'Check result'}</button>
            </>
          ) : (
            <>
              <p className="mt-2 text-lg font-display font-bold text-ink [overflow-wrap:anywhere]">
                {result.my_score} – {result.opp_score} vs {result.opp_name}
              </p>
              {ranked && result.my_delta != null && (
                <p className="mt-1 text-plum font-display font-bold">
                  {result.my_delta >= 0 ? '+' : ''}{result.my_delta} ELO · now {result.my_elo}
                </p>
              )}
              {ranked && (
                move ? (
                  <div className="lg-pop mt-3 rounded-xl px-4 py-2 font-display font-extrabold"
                    style={{ background: `${nowTier.color}22`, border: `1px solid ${nowTier.color}66` }}>
                    {move === 'up' ? '⬆ Promoted to' : '⬇ Demoted to'} {nowTier.icon} {nowTier.name}!
                  </div>
                ) : (
                  <div className="mt-3"><TierBadge elo={result.my_elo} /></div>
                )
              )}
            </>
          )}
          {err && <Err>{err}</Err>}
          <button onClick={pick} disabled={busy} className="mt-4 min-h-12 w-full rounded-xl bg-ink font-bold text-white">Find another</button>
          <details className="mt-4 w-full rounded-xl bg-white px-3 text-left text-sm [overflow-wrap:anywhere]">
            <summary className="cursor-pointer py-3 font-bold">Review your answers · {score}/{total}</summary>
            {rounds.map(({question, choice, key, correct}, i) =>
              <div key={i} className="border-t border-rule py-3">
                <MathText text={question.stem ?? ''}/>
                {!correct && <div className="mt-1 text-rose-900">You chose <MathText text={question.options?.[choice] ?? ''}/></div>}
                <div className="mt-1 font-bold text-teal-800">Answer · <MathText text={question.options?.[key] ?? ''}/></div>
              </div>)}
          </details>
          <button disabled={busy} onClick={openLadder} className="mt-3 min-h-11 text-sm text-plumdeep underline">View ladder</button>
        </div>
      </Shell>
    );
  }

  // ---------- LADDER ----------
  return (
    <Shell>
      <div className="flex items-center justify-between">
        <H>🏆 Duel ladder</H>
        <button onClick={pick} className="min-h-11 px-2 text-sm text-inksoft underline">Back</button>
      </div>
      <p className="mt-1 font-display font-bold text-ink">{SUBJECTS.find((s) => s.id === subject)?.label} · Year {year}</p>
      <ol className="mt-3 space-y-2">
        {ladder.map((r) => (
          <li key={r.rank} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${r.is_me ? 'bg-gold/25 border border-gold/60' : 'bg-panel'}`}>
            <span className="text-inksoft tabular-nums w-5 text-center font-semibold">{r.rank}</span>
            <Avatar seed={r.name} size={34} className="rounded-full shrink-0" />
            <span className="font-medium flex-1 truncate">{r.name}{r.is_me ? ' (you)' : ''}</span>
            <span className="text-xs text-inksoft">{r.wins}W {r.losses}L</span>
            <span className="text-base" title={duelTier(r.elo).name}>{duelTier(r.elo).icon}</span>
            <span className="tabular-nums font-bold w-12 text-right">{r.elo}</span>
          </li>
        ))}
        {!ladder.length && <p className="text-inksoft text-sm">No ranked duels played yet. Be the first to climb.</p>}
      </ol>
      <Home />
    </Shell>
  );
}

function TierBadge({ elo }: { elo: number }) {
  const t = duelTier(elo);
  return (
    <span className="inline-flex items-center gap-1.5 min-h-11 rounded-full px-3 py-1 text-sm font-display font-bold"
      style={{ background: `${t.color}22`, border: `1px solid ${t.color}55` }}>
      {t.icon} {t.name} · {elo}
    </span>
  );
}

function RankCard({ elo, wins, losses, label }: { elo: number; wins: number; losses: number; label: string }) {
  const t = duelTier(elo);
  const next = t.next != null ? duelTier(t.next) : null;
  return (
    <div className="lg-card mt-4 p-4" style={{ borderColor: `${t.color}55` }}>
      <div className="flex items-center gap-3">
        <div className="text-4xl leading-none">{t.icon}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="font-display font-extrabold text-lg text-ink">{t.name}</span>
            <span className="text-sm text-inksoft tabular-nums">{elo} ELO</span>
            <span className="ml-auto text-xs text-inksoft shrink-0">{label}</span>
          </div>
          <div className="mt-1.5 h-2 rounded-full bg-parchment-deep overflow-hidden">
            <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${t.progress * 100}%`, background: t.color }} />
          </div>
          <div className="mt-1 text-xs text-inksoft">
            {wins}W · {losses}L{next ? ` · ${t.toNext} ELO to ${next.icon} ${next.name}` : ' · top division 👑'}
          </div>
        </div>
      </div>
    </div>
  );
}

const msg = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong.');
const Shell = ({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) => (
  <main
    className={`flex flex-1 flex-col px-4 pt-4 pb-10 w-full mx-auto ${
      wide ? 'max-w-xl' : 'max-w-md'
    }`}
  >
    {children}
  </main>
);
const H = ({ children }: { children: React.ReactNode }) => <h1 className="text-2xl font-extrabold text-ink">{children}</h1>;
const Err = ({ children }: { children: React.ReactNode }) => <p role="alert" className="mt-3 text-rose-900 text-sm">{children}</p>;
const Home = () => <Link href="/" className="mt-6 text-center text-sm text-inksoft underline">Home</Link>;
