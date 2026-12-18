'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/use-user';
import { subjectModules, type SyllabusModule } from '@/lib/syllabus';
import { SUBJECTS, type Subject } from '@/lib/questions';
import Battle from './battle';
import { orderedDeck, type ModuleRow } from '@/lib/campaign-turn';
import { practiceBoss, practiceDeck, type BattleQuestion } from '@/lib/campaign-practice';
import CampaignLandscape from '@/components/campaign-landscape';
import arena from './arena.module.css';
import BossArt from '@/components/boss-art';
import PlayerFighter, { FIGHTERS, FIGHTER_LABEL, type FighterId } from '@/components/player-fighter';
import CountUp from '@/components/count-up';
import { celebrate } from '@/lib/confetti';
import { getCampaign, campaignDefeat, recordCampaignClear, campaignLeaderboard, type CampaignBoss, type DefeatResult, type ClearRow } from '@/lib/campaign';
import CardArt from '@/components/card-art';
import { campaignLoot, RARITY, type PullCard } from '@/lib/cards';
import { bossLore } from '@/lib/boss-lore';

const Eclipse = dynamic(() => import('./eclipse'), {
  loading: () => <p role="status">Loading Eclipse Siege…</p>,
});

function EclipseEntry({ open }: { open:()=>void }) {
  return <button onClick={open} className={`${arena.siege} mt-4 w-full rounded-2xl px-4 py-3 text-left text-white`}>
    <b className="block text-lg text-amber-200">Eclipse Siege →</b>
    <span className="text-sm">Biology · Three untimed tactical battles</span>
  </button>;
}

const label = (s: Subject) => SUBJECTS.find((x) => x.id === s)?.label ?? s;

export default function CampaignPage() {
  const auth = useUser();
  return <Campaign key={auth.user?.id ?? 'guest'} {...auth}/>;
}

function Campaign({ user, loading }: ReturnType<typeof useUser>) {
  const sb = useMemo(() => createClient(), []);
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);


  const [siege, setSiege] = useState(false);
  const [bosses, setBosses] = useState<CampaignBoss[]>([]);
  const [chapter,setChapter] = useState<SyllabusModule | null>(null);
  const [active,setActive] = useState<CampaignBoss | null>(null);
  const [deck,setDeck] = useState<BattleQuestion[]>([]);
  const [practice,setPractice] = useState(false);
  const run = useRef(0);
  const submittedAttempt = useRef(-1);
  const [mapRevision, setMapRevision] = useState(0);
  const [mapError, setMapError] = useState('');
  useEffect(() => () => { run.current++; }, []);
  const [victory, setVictory] = useState<DefeatResult | null>(null);
  const [loot, setLoot] = useState<PullCard | null>(null);
  const [myClear, setMyClear] = useState(0);      // your clear time on a win
  const [clears, setClears] = useState<ClearRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const [fighter, setFighter] = useState<FighterId>('male-adventurer');
  // Token refresh can replace the user object while a battle is in progress.
  // Only reload for a different learner or an explicit reconciliation.
  const learnerId = user?.id;
  useEffect(() => {
    if (!learnerId) return;
    let live = true;
    getCampaign(sb).then(rows => {
      if (!live) return;
      if (!Array.isArray(rows) || !rows.length) {
        setMapError('No arenas were returned. Please reload the map.');
        return;
      }
      setMapError('');
      setBosses(rows);
    }).catch(e => { if (live) setMapError(msg(e) || 'Could not load the map.'); });
    return () => { live = false; };
  }, [sb, learnerId, mapRevision]);

  // Remember the player's chosen fighter character.
  useEffect(() => {
    let f;
    try { f = localStorage.getItem('campaign_fighter'); } catch { return; }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (f && (FIGHTERS as readonly string[]).includes(f)) setFighter(f as FighterId);
  }, []);
  function chooseFighter(f: FighterId) {
    setFighter(f);
    try { localStorage.setItem('campaign_fighter', f); } catch { /* ignore */ }
  }

  async function enter(boss: CampaignBoss, demo = false, module?: SyllabusModule) {
    const session = ++run.current;
    // Retained callbacks must belong to this run, even after leaving the map
    // and returning, when the run counter has advanced without a new battle.
    setAttempt(session);
    setSaving(false);
    setActive(boss); setPractice(demo); setChapter(module ?? null);
    setVictory(null); setLoot(null); setClears([]); setErr('');
    setDeck(demo && !module ? practiceDeck : []);
    if (!module) return;
    setBusy(true);
    try {
      const { data, error } = await sb.rpc('get_module_questions', {
        p_subject:boss.subject, p_module:module.code, p_limit:48,
      });
      if (session !== run.current) return;
      if (error) throw new Error(error.message);
      const cards = orderedDeck((data ?? []) as ModuleRow[], module.year);
      if (cards.length < 2) throw new Error('This module needs more questions. Choose another module.');
      setDeck(cards);
    } catch (e) { if (session === run.current) setErr(msg(e)); }
    finally { if (session === run.current) setBusy(false); }
  }

  function record(q: BattleQuestion, correct: boolean) {
    if (attempt !== run.current || practice || !active || !user || !q.id) return;
    sb.rpc('record_attempt', { p_question_id:q.id, p_subject:active.subject, p_topic:q.topic, p_correct:correct }).then(undefined, () => {});
    sb.rpc('increment_quest', { p_metric:'answer' }).then(undefined, () => {});
    if (correct) sb.rpc('increment_quest', { p_metric:'correct' }).then(undefined, () => {});
  }

  async function onBossDefeated(elapsed: number) {
    if (!active || attempt !== run.current || submittedAttempt.current >= attempt) return;
    submittedAttempt.current = attempt;
    const subj = active.subject;
    const clearMs = elapsed * 1000;
    const clearedStage = active.stage;
    setMyClear(elapsed);
    celebrate(true);
    if (practice || !user) return;
    const session = run.current;
    setSaving(true);
    try {
      const d = await campaignDefeat(sb, subj);
      if (session !== run.current) return;
      setVictory(d);
      setBosses((bs) => bs.map((b) =>
        b.subject === subj ? { ...b, stage: d.stage, max_hp: d.max_hp, hp: d.max_hp, defeated_count: b.defeated_count + 1 } : b));
      campaignLoot(sb).then(card => { if (session === run.current) setLoot(card); }).catch(() => {}); // free Legend card drop
      recordCampaignClear(sb, subj, clearedStage, clearMs)
        .then(() => campaignLeaderboard(sb, subj, 5))
        .then(rows => { if (session === run.current) setClears(rows); })
        .catch(() => {});
    } catch (e) {
      if (session !== run.current) return;
      setErr('Could not confirm the unlock. ' + msg(e));
    } finally { if (session === run.current) setSaving(false); }
  }

  function toMap() {
    if (attempt !== run.current) return;
    // A lost response may hide a committed win. Read the map again without
    // replaying the award or offering a stale stage while the read is pending.
    if (!practice && submittedAttempt.current === attempt && !victory) {
      setBosses([]);
      setMapRevision(n => n + 1);
    }
    run.current++; setBusy(false); setPractice(false); setSaving(false);
    setActive(null); setVictory(null); setDeck([]); setErr('');
  }

  if (siege) return <Eclipse exit={() => setSiege(false)} />;

  // ---------- SIGN-IN GATE ----------
  if (loading && !active) return <Shell><p role="status">Loading campaign…</p></Shell>;
  if (!loading && !user && !active) {
    return (
      <Shell>
        <Link href="/games" className="mb-4 text-sm font-bold text-plumdeep">← All games</Link>
        <H>Campaign</H>
        <div className="mt-4 overflow-hidden rounded-3xl bg-[#101d36] text-white shadow-lg">
          <div className={arena.stage}>
            <CampaignLandscape subject="biology" />
            <div className={`${arena.contender} ${arena.hero}`}><PlayerFighter char={fighter}/></div>
            <div className={`${arena.contender} ${arena.boss}`}><BossArt subject="biology" frac={1}/></div>
          </div>
          <div className="p-5">
            <p className="text-xs font-bold tracking-widest text-teal-200">BIOLOGY · PRACTICE</p>
            <h2 className="mt-1 text-2xl font-black">{bossLore('biology').name}</h2>
            <p className="mt-2 text-sm text-slate-200">Heredity · Break into the last seed vault. Pick your attacks, then recharge with pairs of questions at your own pace.</p>
            <button onClick={() => enter(practiceBoss, true)} className="lg-btn mt-5 w-full bg-amber-300 p-3 text-ink shadow-[0_3px_0_#b77921]">Start practice battle</button>
          </div>
        </div>
        <details className="mt-3 rounded-2xl bg-white p-3">
          <summary className="cursor-pointer font-bold">Practise a different Biology module</summary>
          <p className="my-2 text-sm">One module per battle. Practice gear stays on this device.</p>
          {subjectModules('biology').map(m=><button className="block w-full min-h-12 border-t border-rule text-left" key={m.code}
            onClick={()=>enter(practiceBoss,true,m)}>M{m.code.split('-')[1]} · {m.name}</button>)}
        </details>
        <EclipseEntry open={() => setSiege(true)}/>
        <Link href="/login?next=/campaign" className="lg-btn lg-btn-primary mt-6 px-5 py-3 text-center">Sign in for the full campaign</Link>
        <p className="mt-3 text-center text-sm text-inksoft">Practice gives no coins. Sign in for all six subjects and saved stage progress.</p>
      </Shell>
    );
  }

  if (active && !deck.length) {
    return <Shell>
      <button onClick={toMap} className="min-h-11 self-start font-bold">← Map</button>
      <H>{label(active.subject)} · Stage {active.stage}</H>
      <p className="my-3">Choose one module for this battle. Questions are grouped by lesson and topic.</p>
      {err && <Err>{err}</Err>}
      {busy && <p role="status">Preparing questions…</p>}
      {[12,11,null].map(year => {
        const modules = subjectModules(active.subject).filter(m => m.year === year);
        return modules.length ? <section key={year ?? 'maths'}>
          <h2 className="mt-4 font-bold text-plumdeep">{year ? 'Year '+year : 'Modules'}</h2>
          {modules.map(m => <button key={m.code} disabled={busy} onClick={() => enter(active,practice,m)}
            className="lg-card my-2 block w-full p-4 text-left font-bold disabled:opacity-50">
            {year && <span className="mr-2 text-plum">M{m.code.split('-')[1]}</span>}{m.name} →
          </button>)}
        </section> : null;
      })}
    </Shell>;
  }
  const modules=active?subjectModules(active.subject):[];
  const unit=chapter??(practice?modules.find(m=>m.code==='module-5'):undefined);
  const next=unit?modules[modules.indexOf(unit)+1]:undefined;
  const nextBoss=active&&victory?{...active,stage:victory.stage,max_hp:victory.max_hp,hp:victory.max_hp}:null;
  if (active) return <Battle key={attempt} moduleCode={unit?.code} saving={saving} boss={active} deck={deck} chapter={chapter?.name ?? 'Biology · Heredity'}
    practice={practice} fighter={fighter} record={record} win={onBossDefeated} exit={toMap}
    retry={() => {
      if (attempt !== run.current || (!practice && submittedAttempt.current === attempt)) return;
      return enter(active,practice,chapter ?? undefined);
    }}
    nextChapter={next&&(practice||nextBoss)&&<button disabled={saving}
      onClick={() => {
        if (attempt === run.current) return enter(nextBoss ?? active, practice, next);
      }}>Continue to {next.name} →</button>}
    rewards={victory ? <div className="rounded-2xl bg-white p-4 text-ink">
            <p className="mt-2 font-display font-extrabold text-ink text-lg">
              {label(active.subject)} boss defeated! +<CountUp to={victory.reward} /> ✨
            </p>
            <p className="mt-1 text-inksoft">Stage {victory.stage} unlocked (tougher!)</p>

            {loot && (() => {
              const r = RARITY[loot.rarity];
              return (
                <div className={`lg-pop mx-auto mt-4 flex max-w-[16rem] items-center gap-3 rounded-2xl border-2 bg-panel px-3 py-2.5 ${r.border}`}>
                  <CardArt card={loot} size={48} />
                  <div className="min-w-0 text-left">
                    <div className={`text-[10px] font-extrabold ${r.text}`}>{r.label.toUpperCase()} CARD</div>
                    <div className="font-display font-bold text-ink leading-tight truncate">{loot.name}</div>
                    <div className="text-xs text-muted">{loot.is_dupe ? `Duplicate · +${loot.refund} ✨` : '✨ New Legend card!'}</div>
                  </div>
                </div>
              );
            })()}

            {myClear > 0 && (
              <div className="mt-4 text-left">
                <p className="text-center text-sm font-display font-extrabold text-ink">⏱ Cleared in {myClear}s</p>
                {clears.length > 0 && (
                  <>
                    <p className="mt-2 text-center text-xs font-display font-bold tracking-wide text-muted">FASTEST {label(active.subject).toUpperCase()} CLEARS</p>
                    <ol className="mt-1 space-y-1">
                      {clears.map((r) => (
                        <li key={r.rank} className={`flex items-center gap-2 rounded-lg px-2 py-1 text-sm ${r.is_me ? 'border border-gold/50 bg-gold/25' : 'bg-parchment-deep/60'}`}>
                          <span className="w-4 text-center font-semibold text-muted">{r.rank}</span>
                          <span className="flex-1 truncate">{r.name}{r.is_me ? ' (you)' : ''}</span>
                          <span className="font-mono text-xs tabular-nums text-inksoft">{(r.clear_ms / 1000).toFixed(0)}s</span>
                        </li>
                      ))}
                    </ol>
                  </>
                )}
              </div>
            )}


      <button className="mt-4 w-full !bg-plum !text-white" onClick={() => {
        if (attempt === run.current && nextBoss) return enter(nextBoss);
      }}>Choose next module →</button>
    </div> : <p role="status">{err || 'Saving your victory…'}</p>}
  />;

  // ---------- MAP ----------
  return (
    <Shell map>
      <H>Campaign</H>
      <p className="text-inksoft text-sm mt-1">Choose a subject and module. Read the enemy’s move, target the core or arm, and recharge between turns.</p>

      {/* Choose your fighter */}
      <div className="mt-4">
        <p className="text-xs font-display font-bold tracking-wide text-muted">YOUR FIGHTER</p>
        <div className="mt-2 grid max-w-sm grid-cols-4 gap-2">
          {FIGHTERS.map((f) => (
            <button key={f} aria-pressed={fighter === f} onClick={() => chooseFighter(f)}
              className={`min-w-0 rounded-2xl py-2 text-center motion-safe:transition ${fighter === f ? 'ring-2 ring-plum bg-parchment-deep' : 'bg-panel border border-rule'}`}>
              <PlayerFighter char={f} pose="idle" className="mx-auto w-full max-w-18" />
              <div className="text-[11px] font-bold text-ink">{FIGHTER_LABEL[f]}</div>
            </button>
          ))}
        </div>
      </div>

      <EclipseEntry open={() => setSiege(true)}/>
      <div className="mt-6 flex items-center justify-between gap-2">
        <h2 className="font-display text-lg font-extrabold">Choose an arena</h2>
        <button onClick={() => enter(practiceBoss, true)} className="rounded-xl bg-plumdeep px-3 py-2 text-sm font-bold text-white">Free practice</button>
      </div>
      <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {bosses.map(b => (
          <button key={b.subject} onClick={() => enter(b)} disabled={busy}
            className="group overflow-hidden rounded-3xl bg-[#101d36] text-left text-white shadow-[0_4px_0_#050d1c] disabled:opacity-60 motion-safe:transition-transform motion-safe:hover:-translate-y-1">
            <div className={`${arena.stage} ${arena.thumbnail}`}>
              <CampaignLandscape subject={b.subject}/>
              <div className={`${arena.contender} ${arena.boss}`}>
                <BossArt subject={b.subject} frac={1}/>
              </div>
              <div className="absolute bottom-6 left-4 rounded-xl bg-slate-950/80 px-3 py-2 text-xs font-bold text-white">
                Stage {b.stage}<br/><span className="text-teal-200">{b.max_hp} HP</span>
              </div>
            </div>
            <div className="px-4 pt-2 pb-4">
              <p className="text-xs font-bold uppercase tracking-wider text-teal-200">{label(b.subject)}</p>
              <h3 className="mt-1 font-bold">{bossLore(b.subject).name}</h3>
              <p className="mt-1 text-xs text-slate-200">{b.defeated_count} cleared · Choose module →</p>
            </div>
          </button>
        ))}
        {!bosses.length && !mapError && <p role="status" className="text-sm text-inksoft">Loading arenas…</p>}
      </div>
      {mapError && <div>
        <p role="status" className="mt-3 text-brick text-sm">{mapError}</p>
        <button className="mt-2 min-h-11 font-bold underline" onClick={() => {
          setMapError('');
          setMapRevision(n => n + 1);
        }}>Retry loading arenas</button>
      </div>}
      <Home />
    </Shell>
  );
}

const msg = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong.');
const Shell = ({ children, map = false }: { children: React.ReactNode; map?: boolean }) => (
  <main
    className={`flex flex-1 flex-col px-3 pt-4 pb-10 w-full mx-auto ${
      map ? 'max-w-md md:max-w-5xl' : 'max-w-md'
    }`}
  >
    {children}
  </main>
);
const H = ({ children }: { children: React.ReactNode }) => <h1 className="text-2xl font-extrabold text-ink">{children}</h1>;
const Err = ({ children }: { children: React.ReactNode }) => <p className="mt-3 text-brick text-sm">{children}</p>;
const Home = () => <Link href="/" className="mt-6 text-center text-sm text-muted underline">Home</Link>;
