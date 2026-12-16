'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight, Fish, Maximize2, ScanSearch, X } from 'lucide-react';
import Glasshouse from './glasshouse';
import EvidenceTrail from './trail';
import styles from './glasshouse.module.css';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/use-user';
import { SPECIMEN_SETS, specimenImageSrc } from '@/lib/specimens.mjs';
import { RARITY, submitSpecimenAnswer, getCollection } from '@/lib/cards';
import { celebrate } from '@/lib/confetti';
import AnswerTile from '@/components/answer-tile';
import LessonVideoLink from '@/components/lesson-video-link';

const Census = dynamic(() => import('./census'), {
  loading: () => <p role="status">Loading Reef Census…</p>,
});

type SpecimenSet = (typeof SPECIMEN_SETS)[number];

// Specimen Lab: picture questions on artwork from HSCScience lesson videos. A first correct
// answer collects that specimen's card (cosmetic, earn-only). Questions run in authored order
// because some build on the one before (sealed soda, then cap off).
export default function SpecimenLab() {
  const { user, loading } = useUser();
  const [mode,setMode] = useState<'trail'|'census'|'cards'>('cards');
  if (mode==='census') return <Census exit={() => setMode('cards')}/>;
  if (mode==='trail') return <EvidenceTrail exit={() => setMode('cards')}/>;
  return <CardLab key={user?.id ?? 'guest'} signedIn={!!user} loading={loading} trail={() => setMode('trail')} census={() => setMode('census')}/>;
}

function CardLab({ signedIn, loading, trail, census }: { signedIn: boolean; loading: boolean; trail: () => void; census: () => void }) {
  const sb = useMemo(() => createClient(), []);
  const [set, setSet] = useState<SpecimenSet | null>(null);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const score = answers.filter((choice,n) => set?.questions[n]?.correctIndex === choice).length;
  const pending = useRef(false);
  const title = useRef<HTMLHeadingElement>(null);
  const revealPanel = useRef<HTMLDivElement>(null);
  const zoom = useRef<HTMLDialogElement>(null);
  const [verified, setVerified] = useState(false);
  const [collectionError, setCollectionError] = useState(false);
  const [done, setDone] = useState(false);
  const [owned, setOwned] = useState<Set<string>>(new Set());
  const [newCards, setNewCards] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [rewardError, setRewardError] = useState('');

  useEffect(() => {
    title.current?.focus({preventScroll:true});
    window.scrollTo(0,0);
  }, [set, i, done]);

  useEffect(() => {
    if (picked !== null) {
      revealPanel.current?.focus({preventScroll:true});
      revealPanel.current?.scrollIntoView({block:'nearest'});
    }
  }, [picked]);

  // Collection reads may finish after a submission. They never release its lock
  // or remove a card the answer transaction just returned.
  useEffect(() => {
    if (!signedIn) return;
    let live = true;
    getCollection(sb).then(cards => {
      if (!live) return;
      const ids = cards.filter(c => c.count > 0).map(c => c.card_id);
      setOwned(current => new Set([...current, ...ids]));
    }).catch(() => { if (live) setCollectionError(true); });
    return () => { live = false; };
  }, [sb, signedIn]);

  function begin(s: SpecimenSet) {
    setSet(s);
    setI(0);
    setPicked(null);
    setAnswers([]);
    setDone(false);
    setNewCards([]);
    setVerified(false);
    setRewardError('');
  }

  function choose(idx: number) {
    if (!set || picked !== null || pending.current || loading) return;
    const q = set.questions[i];
    const correct = idx === q.correctIndex;
    setPicked(idx);
    setVerified(false);
    setAnswers(prev => [...prev,idx]);
    if (!signedIn) return;
    sb.rpc('increment_quest', { p_metric: 'answer', p_amount: 1 }).then(undefined, () => {});
    if (correct) sb.rpc('increment_quest', { p_metric: 'correct', p_amount: 1 }).then(undefined, () => {});
    save(idx);
  }

  function save(idx: number) {
    if (!set || pending.current || !signedIn) return;
    const q = set.questions[i];
    pending.current = true;
    setSaving(true);
    setRewardError('');
    submitSpecimenAnswer(sb, q.id, idx).then(
      (result) => {
        if (!result.correct) return;
        setOwned((o) => new Set(o).add(q.card.id));
        setVerified(true);
        if (!result.is_new) return;
        setNewCards((n) => [...n, q.card.id]);
        celebrate(false);
      },
      () => setRewardError('Save unconfirmed. Retry here or continue without confirmation.'),
    ).finally(() => {
      pending.current = false;
      setSaving(false);
    });
  }

  function next() {
    if (!set || picked === null || pending.current || saving) return;
    if (i + 1 >= set.questions.length) {
      setDone(true);
      celebrate(score === set.questions.length);
    } else {
      setI((n) => n + 1);
      setPicked(null);
    }
  }

  if (!set) {
    return (
      <Shell>
        <Link href="/games" className="mb-3 text-sm font-bold text-plumdeep">← All games</Link>
        <Glasshouse lamps={[true,true,false,false]} progress={.4}/>
        <h1 ref={title} tabIndex={-1} className="mt-4 text-3xl font-extrabold text-ink outline-none">Specimen Lab</h1>
        <button onClick={trail} style={{background: 'linear-gradient(90deg,#092537 0%,#092537e8 53%,#09253780), center / cover url(/art/field/fern.webp)'}}
          className="mt-3 flex w-full items-center gap-3 rounded-2xl bg-[#103944] p-4 text-left text-white active:translate-y-0.5">
          <ScanSearch className="shrink-0 text-teal-200"/>
          <span className="flex-1"><b className="block text-lg">Evidence Trail</b>
            <span className="block text-sm text-teal-100">Pair exhibits and explain the link</span></span>
          <ChevronRight className="shrink-0"/>
        </button>
        <button onClick={census} style={{background: 'linear-gradient(90deg,#092537 0%,#092537e8 53%,#09253780), center / cover url(/art/field/lagoon.webp)'}}
          className="mt-3 flex w-full items-center gap-3 rounded-2xl bg-[#123650] p-4 text-left text-white active:translate-y-0.5">
          <Fish className="shrink-0 text-amber-200"/>
          <span className="flex-1"><b className="block text-lg">Reef Census</b>
            <span className="block text-sm text-teal-100">Plan dives and survey marine life</span></span>
          <ChevronRight className="shrink-0"/>
        </button>
        <h2 className="mt-5 text-xl font-bold">Card sets</h2>
        <p className="mt-1 text-sm text-inksoft">
          Identify specimens from HSCScience lessons. {signedIn ? 'Each first correct answer earns a card.' :
            loading ? 'Checking sign-in…' : <Link href="/login?next=/specimens" className="font-bold text-plumdeep underline">Sign in to collect cards.</Link>}
        </p>
        {collectionError && <p role="status" className="mt-2 text-sm text-rose-900">Collection totals unavailable. You can still play.</p>}
        <div className="mt-3 space-y-3">
          {SPECIMEN_SETS.map((s) => {
            const have = s.questions.filter((q) => owned.has(q.card.id)).length;
            return (
              <button
                key={s.id}
                disabled={loading} onClick={() => begin(s)}
                className="lg-card flex w-full items-center gap-3 px-3 py-3 text-left transition active:translate-y-0.5"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={specimenImageSrc(s.questions[0].image)} alt="" className="h-14 w-14 shrink-0 object-contain" />
                <span className="min-w-0 flex-1">
                  <span className="block font-display font-bold text-ink leading-tight">{s.title}</span>
                  <span className="block text-xs uppercase tracking-wide text-inksoft">
                    {s.subject} · {s.questions.length} specimens
                  </span>
                </span>
                {signedIn && !collectionError && (
                  <span className="text-sm font-bold text-plum">
                    {have}/{s.questions.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <Link href="/collection" className="mt-6 text-center text-sm font-semibold text-plum underline">
          See your collection
        </Link>
      </Shell>
    );
  }

  if (done) {
    const total = set.questions.length;
    const collected = set.questions.filter((q) => newCards.includes(q.card.id));
    return (
      <Shell>
        <Glasshouse track={set.subject} progress={1} lamps={set.questions.map((q,n) => answers[n] === q.correctIndex)}/>
        <p className="mt-4 text-plumdeep font-display font-bold tracking-wide text-sm">SPECIMEN LAB</p>
        <h1 ref={title} tabIndex={-1} className="mt-2 outline-none text-6xl font-extrabold text-ink">
          {score}/{total}
        </h1>
        <p className="mt-3 text-inksoft">{score === total ? 'Every specimen identified.' : 'Review your answers below or play again.'}</p>

        {collected.length > 0 && (
          <div className="lg-card mt-5 px-4 py-4">
            <p className="text-center font-display font-extrabold text-sm text-teal-800">
              +{collected.length} new Specimen card{collected.length === 1 ? '' : 's'}
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {collected.map((q) => (
                <div key={q.card.id} className={`rounded-xl border-2 bg-panel p-1.5 text-center ${RARITY[q.card.rarity].border}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={specimenImageSrc(q.card.art)} alt={q.card.name} className="mx-auto h-12 object-contain" />
                  <p className="mt-1 text-[10px] font-bold leading-tight text-ink">{q.card.name}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-5 space-y-3">
          <button onClick={() => begin(set)} className="lg-btn lg-btn-primary block w-full px-4 py-4">
            Play this set again
          </button>
          <button onClick={() => setSet(null)} className="lg-card block w-full px-4 py-3.5 text-center font-display font-bold text-ink">
            Other sets
          </button>
          <Link href="/collection" className="lg-card block w-full px-4 py-3.5 text-center font-display font-bold text-ink">
            Collection
          </Link>
        </div>
        <h2 className="mt-5 text-lg font-bold">Review your answers</h2>
        {set.questions.map((item,n) => (
          <details key={item.id} className="mt-2 rounded-xl bg-white px-3 text-sm">
            <summary className="cursor-pointer py-3 font-bold">{item.card.name} · {answers[n] === item.correctIndex ? 'Correct' : 'Missed'}</summary>
            <p>{item.stem}</p>
            {answers[n] !== item.correctIndex && <p className="mt-2 text-rose-900">You chose {item.options[answers[n]]}</p>}
            <p className="my-2 font-bold text-teal-800">Answer · {item.options[item.correctIndex]}</p>
            <p className="pb-3">{item.explanation}</p>
          </details>
        ))}
      </Shell>
    );
  }

  const q = set.questions[i];
  const revealed = picked !== null;
  const right = picked === q.correctIndex;
  return (
    <Shell>
      <div className="flex items-center justify-between text-sm text-inksoft font-semibold">
        <span>
          <span className="capitalize">{set.subject}</span> · {i + 1}/{set.questions.length}
        </span>
        <button disabled={saving} onClick={() => setSet(null)} className="min-h-11 px-2 font-bold text-plumdeep underline">Other sets</button>
      </div>
      <div className="mt-1 flex gap-1" aria-hidden>
        {set.questions.map((item,n) => (
          <span key={item.id} className={'h-2 flex-1 rounded-full motion-safe:transition-colors ' +
            (n >= answers.length ? 'bg-parchment-deep' : answers[n] === item.correctIndex ? 'bg-teal-700' : 'bg-amber-600')}/>
        ))}
      </div>
      <span className="sr-only">{score} correct out of {answers.length} answered</span>
      <button className="lg-card relative mt-3 overflow-hidden p-2" onClick={() => zoom.current?.showModal()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={q.id} src={specimenImageSrc(q.image)} alt={q.alt} className="mx-auto h-32 w-full object-contain sm:h-52"/>
        <span className="absolute bottom-2 right-2 rounded-lg bg-ink p-2 text-white"><Maximize2 size={18}/><span className="sr-only">Enlarge specimen</span></span>
        <span key={q.id+'-scan'} aria-hidden className={`pointer-events-none absolute inset-x-0 h-0.5 bg-teal-500 opacity-0 shadow-[0_0_14px_#00aa99] ${styles.scan}`}/>
      </button>
      <dialog ref={zoom} aria-label="Specimen detail" className="m-auto max-h-[94dvh] w-[94vw] max-w-4xl rounded-2xl bg-white p-3 backdrop:bg-black/70">
        <button onClick={() => zoom.current?.close()} className="ml-auto flex min-h-11 items-center gap-1 px-3 font-bold text-plumdeep">
          <X size={18}/> Close
        </button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={specimenImageSrc(q.image)} alt={q.alt} className="mx-auto max-h-[75dvh] w-full object-contain"/>
      </dialog>

      <h1 ref={title} tabIndex={-1} className="mt-3 outline-none text-lg max-[359px]:text-base font-display font-bold leading-snug text-ink">{q.stem}</h1>

      <div className="mt-3 grid gap-2.5 max-[359px]:[&>button]:text-sm max-[359px]:[&>button]:gap-2">
        {q.options.map((opt, idx) => {
          const reveal = !revealed ? null : idx === q.correctIndex ? 'correct' : idx === picked ? 'wrong' : 'dim';
          return (
            <AnswerTile key={idx} index={idx} onClick={() => choose(idx)} disabled={revealed || saving} reveal={reveal}>
              {opt}
            </AnswerTile>
          );
        })}
      </div>

      {revealed && (
        <div ref={revealPanel} tabIndex={-1} className="mt-5 rounded-xl bg-white p-3 outline-none">
          <p className={`font-display font-extrabold text-xl ${right ? 'text-teal-800' : 'text-rose-900'}`}>
            {right ? '✅ Correct!' : '❌ Not quite'}
          </p>
          {!right && <p className="my-2 text-sm font-bold text-teal-800">Answer · {q.options[q.correctIndex]}</p>}
          <p className="mt-1 text-sm text-inksoft">{q.explanation}</p>
          {newCards.includes(q.card.id) && (
            <p role="status" className="lg-pop mt-2 text-sm font-extrabold text-plumdeep">
              🃏 Collected: {q.card.name} ({RARITY[q.card.rarity].label})
            </p>
          )}
          {verified && !newCards.includes(q.card.id) && <p role="status" className="mt-2 text-sm font-bold text-teal-800">
            In your collection · {q.card.name}
          </p>}
          {rewardError && <>
            <p role="alert" className="mt-2 text-sm text-rose-900">{rewardError}</p>
            <button className="min-h-11 font-bold text-plumdeep underline" onClick={() => save(picked)}>Retry save</button>
          </>}
          <LessonVideoLink video={set.video} />
          <button onClick={next} disabled={saving} className="lg-btn lg-btn-primary mt-4 w-full px-4 py-4">
            {saving ? 'Saving answer…' : i + 1 >= set.questions.length ? 'Finish' : 'Next'}
          </button>
        </div>
      )}
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <main className="flex flex-1 flex-col px-4 pt-4 pb-10 max-w-xl w-full mx-auto">{children}</main>;
}
