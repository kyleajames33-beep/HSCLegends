'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { getQuizQuestions } from '@/lib/questions';
import {
  CAPTURE_QUESTION, CLASS_QUESTIONS, EMPTY_ROSTER, getMonsterRoster, submitMonsterAnswer,
  TRAINING_QUESTIONS, type MonsterRoster, type ResearchQuestion,
} from '@/lib/monster-roster';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/use-user';
import MonsterArena from './monster-arena';
import { COMPANIONS, type Companion, type Phase } from './game';
import ResearchCard, { arenaButton } from './research-card';

export default function SoloArena() {
  const { user, loading } = useUser();
  return <SoloSession key={user?.id ?? 'guest'} signedIn={Boolean(user)} loading={loading} />;
}

function SoloSession({ signedIn, loading }: { signedIn: boolean; loading: boolean }) {
  const client = useMemo(() => createClient(), []);
  const [savedRoster, setRoster] = useState<MonsterRoster | null>(signedIn ? null : EMPTY_ROSTER);
  const [rosterError, setRosterError] = useState(false);
  const [companion, setCompanion] = useState<Companion>('spore');
  const [run, setRun] = useState(0);
  const [phase, setPhase] = useState<Phase>('ready');
  const [panel, setPanel] = useState<'capture' | 'train' | null>(null);
  const [training, setTraining] = useState<ResearchQuestion | null>(null);
  const previousQuestions = useRef<string[]>([]);
  const prepNextRun = phase === 'won' || phase === 'lost';
  const [questions, setQuestions] = useState<readonly [ResearchQuestion, ResearchQuestion]>(
    [CLASS_QUESTIONS[0], CLASS_QUESTIONS[1]],
  );

  async function loadRoster() {
    setRosterError(false);
    try {
      setRoster(await getMonsterRoster(client));
    } catch {
      setRosterError(true);
    }
  }

  useEffect(() => {
    if (!signedIn) return;
    let active = true;
    getMonsterRoster(client).then((value) => {
      if (active) setRoster(value);
    }, () => {
      if (active) setRosterError(true);
    });
    return () => { active = false; };
  }, [client, signedIn]);

  useEffect(() => {
    let active = true;
    const exclude = previousQuestions.current;
    getQuizQuestions(client, { subject: 'biology', year: 12, count: 6, exclude }).then((bank) => {
      const eligible = bank.filter((q, i) => q.stem && q.explanation && Array.isArray(q.options) &&
        q.options.every((option) => typeof option === 'string') && Number.isInteger(q.correct_index) &&
        q.correct_index >= 0 && q.correct_index < q.options.length &&
        bank.findIndex((candidate) => candidate.id === q.id) === i);
      if (active && eligible.length >= 2) {
        const convert = (q: typeof eligible[number]) => ({ ...q, correctIndex: q.correct_index });
        previousQuestions.current = [eligible[0].id, eligible[1].id];
        setQuestions([convert(eligible[0]), convert(eligible[1])]);
      }
    }, () => { /* Curated Biology questions also work for guests or a failed question-bank request. */ });
    return () => { active = false; };
  }, [client, prepNextRun, run]);

  const roster = savedRoster ?? EMPTY_ROSTER;
  const available: Companion[] = ['spore'];
  if (roster.captured) available.push('shell');
  if (roster.evolved) available.push('bastion');

  async function submit(question: ResearchQuestion, index: number) {
    if (signedIn) {
      const { correct, ...updated } = await submitMonsterAnswer(client, question.id, index);
      setRoster(updated);
      return correct;
    }
    if (index !== question.correctIndex) return false;
    const capture = question.id === CAPTURE_QUESTION.id;
    setRoster((previous) => {
      const before = previous ?? EMPTY_ROSTER;
      const mastered = capture ? before.mastered : [...new Set([...before.mastered, question.id])];
      return { captured: capture || before.captured, mastered, evolved: mastered.length === TRAINING_QUESTIONS.length };
    });
    return true;
  }

  function openTraining() {
    const next = TRAINING_QUESTIONS.find((q) => !roster.mastered.includes(q.id));
    if (!next) return;
    setTraining(next);
    setPanel('train');
  }

  const question = panel === 'capture' ? CAPTURE_QUESTION : training;

  return (
    <>
      <div hidden={panel !== null}>
        <MonsterArena key={run} companion={companion} questions={questions} onPhaseChange={setPhase} resultAction={(result) =>
          result.won && savedRoster && !roster.captured && (
            <button type="button" className={`${arenaButton} mt-3`} onClick={() => setPanel('capture')}>
              Approach wild Shellback
            </button>
          )}
        />
        <section hidden={phase === 'playing' || phase === 'paused' || phase === 'research'} className="mt-5 rounded-2xl border border-[#365951] bg-[#152c2e] p-4" aria-label="Creature roster">
          <h2 className="font-display text-xl font-bold">Creature roster</h2>
          {!signedIn && !loading && (
            <p className="mt-1 text-sm text-[#b4d3c9]">Guest creatures last for this visit. <Link href="/login?next=/monster-arena" className="underline">Sign in before playing to save your roster.</Link></p>
          )}
          {signedIn && !savedRoster && (
            <p className="mt-1 text-sm" role="status">
              {rosterError ? 'The saved roster couldn’t load. ' : 'Loading saved creatures…'}
              {rosterError && <button type="button" className="underline" onClick={() => void loadRoster()}>Retry</button>}
            </p>
          )}
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {available.map((id) => (
              <button key={id} type="button" aria-pressed={id === companion} disabled={id === companion}
                className="rounded-xl border border-[#5d9788] px-3 py-2 text-left aria-pressed:bg-[#29524b]"
                onClick={() => {
                  setCompanion(id);
                  setRun((value) => value + 1);
                }}>
                <span className="block font-bold" style={{ color: COMPANIONS[id].colour }}>{COMPANIONS[id].name}</span>
                <span className="block text-xs text-[#d3e7df]">{COMPANIONS[id].description}</span>
                {id !== companion && <span className="block text-xs underline">Equip for a new run</span>}
              </button>
            ))}
          </div>
          {roster.captured && !roster.evolved && (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <p className="text-sm">Bastion evolution · {roster.mastered.length}/{TRAINING_QUESTIONS.length} training questions mastered</p>
              <button type="button" className={arenaButton} onClick={openTraining}>Train Shellback</button>
            </div>
          )}
          {roster.evolved && <p className="mt-3 text-sm">Bastion evolution unlocked.</p>}
        </section>
      </div>
      {panel && question && (
        <ResearchCard key={question.id} title={panel === 'capture' ? 'Wild Shellback' : 'Train Shellback'}
          question={question} showPicture submit={(index) => submit(question, index)}>
          {(correct) => (
            <div className="space-y-2">
              <p>{panel === 'capture'
                ? correct ? 'Shellback joined your roster.' : 'Shellback retreated. Clear the colony again for another encounter.'
                : correct && roster.evolved ? 'Shellback can now evolve into Bastion.' : correct ? 'Training recorded.' : 'Try this drill again from the roster.'}</p>
              <button type="button" className={arenaButton} onClick={() => setPanel(null)}>Back to arena</button>
            </div>
          )}
        </ResearchCard>
      )}
    </>
  );
}
