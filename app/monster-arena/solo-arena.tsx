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
import {
  ARENA_MAPS, COMPANIONS, DEFAULT_ARENA_OPTIONS, DIFFICULTIES, FIELD_TRIALS, WEAPONS,
  type ArenaMap, type ArenaOptions, type Companion, type Difficulty, type FieldTrial, type Phase, type Weapon,
} from './game';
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
  const [options, setOptions] = useState<ArenaOptions>({
    ...DEFAULT_ARENA_OPTIONS, weapon: 'spore', difficulty: 'standard',
  });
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
  const canConfigure = phase === 'ready' || phase === 'won' || phase === 'lost';

  function selectOptions(next: ArenaOptions) {
    if (!canConfigure || (next.map === options.map && next.length === options.length &&
      next.weapon === options.weapon && next.difficulty === options.difficulty && next.trial === options.trial)) return;
    setOptions(next);
    setRun((value) => value + 1);
  }

  return (
    <>
      <div hidden={panel !== null}>
        {canConfigure && <RunSettings options={options} select={selectOptions} />}
        <MonsterArena key={run} companion={companion} options={options} questions={questions} onPhaseChange={setPhase} resultAction={(result) =>
          result.won && savedRoster && !roster.captured && (
            <button type="button" className={`${arenaButton} mt-3`} onClick={() => setPanel('capture')}>
              Approach wild Shellback
            </button>
          )}
        />
        <section hidden={!canConfigure} className="mt-5 rounded-2xl border border-[#b2baae] bg-[#fffdf5] p-4" aria-label="Creature roster">
          <h2 className="font-display text-xl font-bold">Creature roster</h2>
          {!signedIn && !loading && (
            <p className="mt-1 text-sm text-[#4c5c58]">Guest creatures last for this visit. <Link href="/login?next=/monster-arena" className="underline">Sign in before playing to save your roster.</Link></p>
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
                className="rounded-xl border border-[#9daea3] px-3 py-2 text-left aria-pressed:bg-[#e3efd6]"
                onClick={() => {
                  setCompanion(id);
                  setRun((value) => value + 1);
                }}>
                <span className="flex items-center gap-2">
                  <span aria-hidden="true" className="h-14 w-14 shrink-0"
                    style={{ backgroundImage: "url('/monster-arena/companions.webp')", backgroundSize: '400% 400%',
                      backgroundPosition: `0% ${COMPANION_PORTRAIT[id]}%` }} />
                  <span>
                    <span className="block font-bold">{COMPANIONS[id].name}</span>
                    <span className="block text-xs text-[#4c5c58]">{COMPANIONS[id].description}</span>
                    {id !== companion && <span className="block text-xs underline">Equip for a new run</span>}
                  </span>
                </span>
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
        {canConfigure && (
          <details className="mt-4 rounded-xl border border-[#b2baae] bg-[#fffdf5] px-3">
            <summary className="cursor-pointer py-3 text-sm font-bold">Enemy field guide</summary>
            <dl className="grid gap-2 pb-3 text-sm sm:grid-cols-2">
              <div><dt className="font-bold text-[#25364a]">Drifter</dt><dd>Closes in slowly. Let several cluster before using Pulse.</dd></div>
              <div><dt className="font-bold text-[#25364a]">Skitter</dt><dd>Marks a line and dashes along it. Step sideways.</dd></div>
              <div><dt className="font-bold text-[#25364a]">Capsule</dt><dd>Marks the floor under you. Leave the circle before it bursts.</dd></div>
              <div><dt className="font-bold text-[#25364a]">Sentry</dt><dd>Holds back and fires down a marked lane. Flank it or interrupt it up close.</dd></div>
              <div><dt className="font-bold text-[#25364a]">Bulwark</dt><dd>Blocks shots from the front while braced. Circle behind it or use Pulse.</dd></div>
              <div><dt className="font-bold text-[#25364a]">Needler</dt><dd>Fires three moving needles. Dodge between them.</dd></div>
              <div><dt className="font-bold text-[#25364a]">Medic</dt><dd>Heals wounded enemies in its ring. Prioritise it or interrupt the channel.</dd></div>
              <div><dt className="font-bold text-[#25364a]">Ram</dt><dd>Leaps onto a marked spot. Dash clear before it lands.</dd></div>
              <div><dt className="font-bold text-[#25364a]">Skimmer</dt><dd>Sends a ripple across the greenhouse. Retreat beyond the ring or dash through it.</dd></div>
              <div><dt className="font-bold text-[#25364a]">Tideback</dt><dd>Follow the safe gap through the surge, then move clear of the marked pools.</dd></div>
            </dl>
            <p className="pb-3 text-xs text-[#4c5c58]">Green Repair cells restore health. Blue Charge cells recharge Pulse and Dash.</p>
          </details>
        )}
      </div>
      {panel && question && (
        <ResearchCard key={question.id} title={panel === 'capture' ? 'Wild Shellback' : 'Train Shellback'}
          question={question} showPicture submit={(index) => submit(question, index)}>
          {(correct) => (
            <div className="space-y-2">
              <p>{panel === 'capture'
                ? correct ? 'Shellback joined your roster.' : 'Shellback retreated. Clear another boss for another encounter.'
                : correct && roster.evolved ? 'Shellback can now evolve into Bastion.' : correct ? 'Training recorded.' : 'Try this drill again from the roster.'}</p>
              <button type="button" className={arenaButton} onClick={() => setPanel(null)}>Back to arena</button>
            </div>
          )}
        </ResearchCard>
      )}
    </>
  );
}

const COMPANION_PORTRAIT: Record<Companion, number> = { spore: 100 / 3, shell: 200 / 3, bastion: 100 };
const PICK_BUTTON = 'rounded-xl border border-[#9daea3] px-3 py-2 text-left aria-pressed:border-[#3c6c54] aria-pressed:bg-[#e3efd6]';

function RunSettings({ options, select }: { options: ArenaOptions; select: (next: ArenaOptions) => void }) {
  return (
    <details className="mb-3 rounded-xl border border-[#b2baae] bg-[#fffdf5] px-3">
      <summary className="cursor-pointer py-3 text-sm font-bold text-[#25364a]">
        Run settings <span className="ml-2 font-normal text-[#486052]">{ARENA_MAPS[options.map].name} · {options.length === 'quick' ? 'Quick' : 'Full'} · {WEAPONS[options.weapon ?? 'spore'].name}</span>
      </summary>
      <div className="grid gap-3 pb-3 sm:grid-cols-2">
        <fieldset>
          <legend className="mb-1 text-xs font-bold text-[#486052]">Arena</legend>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(ARENA_MAPS) as ArenaMap[]).map((map) => (
              <button key={map} type="button" aria-pressed={map === options.map}
                className={PICK_BUTTON} onClick={() => select({ ...options, map })}>
                <span aria-hidden="true" className="mb-2 block h-10 rounded-md bg-cover bg-center sm:h-14"
                  style={{ backgroundImage: `url('/monster-arena/${map}.webp')` }} />
                <span className="block text-sm font-bold">{ARENA_MAPS[map].name}</span>
                <span className="block text-xs text-[#4c5c58]">{ARENA_MAPS[map].description}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-1 text-xs font-bold text-[#486052]">Run length</legend>
          <div className="grid grid-cols-2 gap-2">
            {(['quick', 'full'] as const).map((length) => (
              <button key={length} type="button" aria-pressed={length === options.length}
                className={PICK_BUTTON} onClick={() => select({ ...options, length })}>
                <span className="block text-sm font-bold">{length === 'quick' ? 'Quick' : 'Full'}</span>
                <span className="block text-xs text-[#4c5c58]">{length === 'quick' ? 'About 1–2 min of combat' : 'About 4 min of combat'}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className="sm:row-span-2">
          <legend className="mb-1 text-xs font-bold text-[#486052]">Weapon</legend>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(WEAPONS) as Weapon[]).map((weapon) => (
              <button key={weapon} type="button" aria-pressed={weapon === (options.weapon ?? 'spore')}
                className={PICK_BUTTON} onClick={() => select({ ...options, weapon })}>
                <span className="flex items-center gap-2 text-sm font-bold">
                  <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-full border border-[#58606a]"
                    style={{ backgroundColor: WEAPONS[weapon].colour }} />{WEAPONS[weapon].name}
                </span>
                <span className="block text-xs text-[#4c5c58]">{WEAPONS[weapon].description}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-1 text-xs font-bold text-[#486052]">Difficulty</legend>
          <div className="grid gap-2">
            {(Object.keys(DIFFICULTIES) as Difficulty[]).map((difficulty) => (
              <button key={difficulty} type="button" aria-pressed={difficulty === (options.difficulty ?? 'standard')}
                className={PICK_BUTTON} onClick={() => select({ ...options, difficulty })}>
                <span className="block text-sm font-bold">{DIFFICULTIES[difficulty].name}</span>
                <span className="block text-xs text-[#4c5c58]">{DIFFICULTIES[difficulty].description}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-1 text-xs font-bold text-[#486052]">Optional field trial</legend>
          <p className="mb-2 text-xs text-[#4c5c58]">Complete it to restore up to 18 health and recharge Dash and Pulse.</p>
          <div className="grid gap-2">
            <button type="button" aria-pressed={!options.trial} className={PICK_BUTTON}
              onClick={() => select({ ...options, trial: undefined })}>
              <span className="block text-sm font-bold">No field trial</span>
            </button>
            {(Object.keys(FIELD_TRIALS) as FieldTrial[]).map((trial) => (
              <button key={trial} type="button" aria-pressed={trial === options.trial}
                className={PICK_BUTTON} onClick={() => select({ ...options, trial })}>
                <span className="block text-sm font-bold">{FIELD_TRIALS[trial].name}</span>
                <span className="block text-xs text-[#4c5c58]">{FIELD_TRIALS[trial].description}</span>
              </button>
            ))}
          </div>
        </fieldset>
      </div>
    </details>
  );
}
