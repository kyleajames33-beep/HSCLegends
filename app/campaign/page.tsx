'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/use-user';
import { getQuizQuestions, SUBJECTS, type Subject } from '@/lib/questions';
import { practiceBoss, practiceDeck, specialMove, strikeDamage, type BattleQuestion } from '@/lib/campaign-practice';
import CampaignLandscape from '@/components/campaign-landscape';
import arena from './arena.module.css';
import BossArt from '@/components/boss-art';
import PlayerFighter, { FIGHTERS, FIGHTER_LABEL, type FighterId } from '@/components/player-fighter';
import AnswerTile from '@/components/answer-tile';
import CountUp from '@/components/count-up';
import MathText from '@/components/math-text';
import { celebrate } from '@/lib/confetti';
import { getCampaign, campaignDefeat, recordCampaignClear, campaignLeaderboard, type CampaignBoss, type DefeatResult, type ClearRow } from '@/lib/campaign';
import { campaignLoot, cardImageSrc, RARITY, type PullCard } from '@/lib/cards';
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

// Battle v3 (Teaching-APP-style AP system). The fight is client-side and resets
// each game; only the UNLOCK persists (campaign_defeat). Answering only earns
// Energy — you choose when to spend it on Hit / Special / Block.
const PLAYER_MAX_HP = 100;
const MAX_AP = 5;
const PLAYER_HIT = 14;       // HP you lose on a wrong answer / timeout
const QUESTION_TIME = 15;    // seconds per question
const BLOCK_HEAL = 16;       // 🛡️ block heals a little too
const HIT_COST = 1, SPECIAL_COST = 3, BLOCK_COST = 1;
const CHARGE_EVERY = 3;      // boss charges a big hit every Nth question
const CHARGE_DMG = 30;       // telegraphed hit damage if you don't Block

type Answered = { correct: boolean; picked: number; blocked?: boolean; timeout?: boolean; chargeLanded?: boolean };

export default function CampaignPage() {
  const sb = useMemo(() => createClient(), []);
  const { user, loading } = useUser();

  const [siege, setSiege] = useState(false);
  const [bosses, setBosses] = useState<CampaignBoss[]>([]);
  const [active, setActive] = useState<Subject | null>(null);

  // Battle state — boss HP is client-side and full each game.
  const [bhp, setBhp] = useState(100);
  const [bmax, setBmax] = useState(100);
  const [stage, setStage] = useState(1);
  const [queue, setQueue] = useState<BattleQuestion[]>([]);
  const [practice, setPractice] = useState(false);
  const run = useRef(0);
  const [chargeIn, setChargeIn] = useState(CHARGE_EVERY);
  const [qi, setQi] = useState(0);
  const [answered, setAnswered] = useState<Answered | null>(null);
  const [victory, setVictory] = useState<DefeatResult | null>(null);
  const [loot, setLoot] = useState<PullCard | null>(null);
  const [elapsed, setElapsed] = useState(0);      // battle duration (seconds)
  const [myClear, setMyClear] = useState(0);      // your clear time on a win
  const [clears, setClears] = useState<ClearRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  // Your side + resource economy.
  const [playerHp, setPlayerHp] = useState(PLAYER_MAX_HP);
  const [combo, setCombo] = useState(0);
  const [ap, setAp] = useState(0);
  const [shielded, setShielded] = useState(false);
  const [runFailed, setRunFailed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME);
  const [intro, setIntro] = useState(false);
  const [bossCharging, setBossCharging] = useState(false);

  // Combat FX + the player's own character.
  const [bossAnim, setBossAnim] = useState<'hurt' | 'lunge' | null>(null);
  const [playerAnim, setPlayerAnim] = useState<'hurt' | 'lunge' | null>(null);

  const [floatHit, setFloatHit] = useState<{ who: 'boss' | 'player'; text: string; power: boolean; key: number } | null>(null);
  const [fighter, setFighter] = useState<FighterId>('male-adventurer');
  const fxId = useRef(0);
  const defeatedRef = useRef(false);

  useEffect(() => {
    if (!user) return;
    getCampaign(sb).then(setBosses).catch((e) => setErr(msg(e)));
  }, [sb, user]);

  // Remember the player's chosen fighter character.
  useEffect(() => {
    const f = localStorage.getItem('campaign_fighter');
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (f && (FIGHTERS as readonly string[]).includes(f)) setFighter(f as FighterId);
  }, []);
  function chooseFighter(f: FighterId) {
    setFighter(f);
    try { localStorage.setItem('campaign_fighter', f); } catch { /* ignore */ }
  }

  const q: BattleQuestion | undefined = queue[qi];
  const battling = !!active && bhp > 0 && !victory && !runFailed;
  const move = specialMove(bossCharging, combo);

  // Per-question countdown.
  useEffect(() => {
    if (!battling || !q || answered || timeLeft <= 0) return;
    const t = window.setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [battling, q, answered, timeLeft]);

  // Out of time → counts as a miss.
  useEffect(() => {
    if (battling && q && !answered && timeLeft <= 0) answer(-1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, battling, q, answered]);

  // Whole-battle clock — used for speed-clear leaderboard times.
  useEffect(() => {
    if (!battling) return;
    const t = window.setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [battling]);

  // Fire a burst of combat FX. target = who got hit.
  function triggerFx(target: 'boss' | 'player', text: string, power = false) {
    if (target === 'boss') { setBossAnim('hurt'); setPlayerAnim('lunge'); }
    else { setBossAnim('lunge'); setPlayerAnim('hurt'); }

    // Haptics on mobile.
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(power ? [40, 30, 70] : target === 'player' ? 60 : 30);
    }
    fxId.current += 1;
    setFloatHit({ who: target, text, power, key: fxId.current });
    const effect = fxId.current;
    window.setTimeout(() => {
      if (effect !== fxId.current) return;
      setBossAnim(null); setPlayerAnim(null); setFloatHit(null);
    }, 900);
  }

  async function enter(boss: CampaignBoss, demo = false) {
    const session = ++run.current;
    fxId.current++;
    setPractice(demo);
    setQueue([]);
    setBossAnim(null); setPlayerAnim(null); setFloatHit(null);
    setErr('');
    setActive(boss.subject);
    setBhp(boss.max_hp); setBmax(boss.max_hp); setStage(boss.stage);
    setAnswered(null); setVictory(null); setLoot(null); setQi(0);
    setElapsed(0); setMyClear(0); setClears([]);
    setPlayerHp(PLAYER_MAX_HP); setCombo(0); setAp(0); setShielded(false); setRunFailed(false);
    setTimeLeft(QUESTION_TIME);
    defeatedRef.current = false;
    setBossCharging(false);
    setChargeIn(CHARGE_EVERY);
    setIntro(true);
    window.setTimeout(() => { if (session === run.current) setIntro(false); }, 1600);
    setBusy(true);
    try {
      const qs = demo ? practiceDeck : await getQuizQuestions(sb, { subject: boss.subject, count: 10 });
      if (session === run.current) setQueue(qs);
    } catch (e) {
      if (session === run.current) setErr(msg(e));
    } finally {
      if (session === run.current) setBusy(false);
    }
  }

  // Answer a question — this ONLY earns Energy (or hurts you if wrong/timeout).
  function answer(choice: number) {
    if (!active || !q || answered || !battling || busy || defeatedRef.current) return;
    const timeout = choice < 0;
    const correct = !timeout && choice === q.correct_index;
    const chargeLanded = bossCharging; // didn't Block the telegraphed hit in time
    if (bossCharging) setBossCharging(false);

    let dmg = 0;
    let blockedBase = false;
    if (correct) {
      setCombo((c) => c + 1);
      const fast = timeLeft >= QUESTION_TIME * 0.55;
      setAp((a) => Math.min(MAX_AP, a + (fast ? 2 : 1)));
    } else {
      setCombo(0);
      if (shielded) {
        setShielded(false);
        blockedBase = true;
      } else {
        // Enrage: under 40% boss HP it hits 50% harder.
        const enraged = bmax > 0 && bhp > 0 && bhp / bmax < 0.4;
        dmg += enraged ? Math.round(PLAYER_HIT * 1.5) : PLAYER_HIT;
      }
    }
    if (chargeLanded) dmg += CHARGE_DMG;

    setAnswered({ correct, picked: choice, blocked: blockedBase && !chargeLanded, timeout, chargeLanded });

    if (!practice && user && q.id && !timeout) {
      sb.rpc('record_attempt', { p_question_id: q.id, p_subject: q.subject, p_topic: q.topic, p_correct: correct }).then(undefined, () => {});
      sb.rpc('increment_quest', { p_metric: 'answer' }).then(undefined, () => {});
      if (correct) sb.rpc('increment_quest', { p_metric: 'correct' }).then(undefined, () => {});
    }

    if (dmg > 0) {
      const np = Math.max(0, playerHp - dmg);
      setPlayerHp(np);
      triggerFx('player', `−${dmg}`, chargeLanded);
      if (np <= 0) { setRunFailed(true); return; }
    }

    const session = run.current;
    window.setTimeout(() => {
      if (session === run.current && !defeatedRef.current) advance(session);
    }, correct ? 1300 : 2800);
  }

  function advance(session: number) {
    setAnswered(null);
    setTimeLeft(QUESTION_TIME);
    if (chargeIn === 1) setBossCharging(true);
    setChargeIn(chargeIn <= 1 ? CHARGE_EVERY : chargeIn - 1);
    if (qi + 1 < queue.length) { setQi(qi + 1); return; }
    if (practice) { setQi(0); return; }
    setBusy(true);
    setQueue([]);
    getQuizQuestions(sb, { subject: active!, count: 10 })
      .then((qs) => {
        if (session !== run.current) return;
        setQueue(qs); setQi(0);
      })
      .catch((e) => { if (session === run.current) setErr(msg(e)); })
      .finally(() => { if (session === run.current) setBusy(false); });
  }

  // ── Actions: spend Energy to act on the boss ──
  function applyToBoss(dmg: number, power = false) {
    const nb = Math.max(0, bhp - dmg);
    setBhp(nb);
    if (!nb) setBossCharging(false);
    triggerFx('boss', `−${dmg}`, power);
    if (nb <= 0) onBossDefeated();
  }
  function hitBoss() {
    if (ap < HIT_COST || !battling) return;
    setAp((a) => a - HIT_COST);
    applyToBoss(strikeDamage(combo), combo >= 5);
  }
  function specialBoss() {
    if (ap < SPECIAL_COST || !battling) return;
    setAp((a) => a - SPECIAL_COST);
    if (move.interrupt) setBossCharging(false);
    applyToBoss(move.damage, true);
  }
  function blockMove() {
    if (ap < BLOCK_COST || !battling) return;
    setAp((a) => a - BLOCK_COST);
    setShielded(true);
    setPlayerHp((p) => Math.min(PLAYER_MAX_HP, p + BLOCK_HEAL));
    if (bossCharging) setBossCharging(false); // negate the telegraphed hit
  }

  async function onBossDefeated() {
    if (defeatedRef.current || !active) return;
    defeatedRef.current = true;
    const subj = active;
    const clearMs = Math.max(1, elapsed) * 1000;
    const clearedStage = stage;
    setMyClear(elapsed);
    celebrate(true);
    if (practice) {
      setVictory({ stage, max_hp: bmax, reward: 0 });
      return;
    }
    const session = run.current;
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
    }
  }

  function continueBattle() {
    const b = bosses.find((x) => x.subject === active);
    if (b) enter(b);
  }
  function retryRun() {
    if (practice) { enter(practiceBoss, true); return; }
    const b = bosses.find((x) => x.subject === active);
    if (b) enter(b);
  }
  function toMap() {
    run.current++; setBusy(false); setPractice(false);
    setActive(null); setVictory(null); setAnswered(null); setQueue([]); setErr('');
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
            <p className="mt-2 text-sm text-slate-200">Answer to build energy. Spend it to hit the boss, or save it to block a charge. Get the boss to zero HP to win.</p>
            <button onClick={() => enter(practiceBoss, true)} className="lg-btn mt-5 w-full bg-amber-300 p-3 text-ink shadow-[0_3px_0_#b77921]">Start practice battle</button>
          </div>
        </div>
        <EclipseEntry open={() => setSiege(true)}/>
        <Link href="/login?next=/campaign" className="lg-btn lg-btn-primary mt-6 px-5 py-3 text-center">Sign in for the full campaign</Link>
        <p className="mt-3 text-center text-sm text-inksoft">Practice gives no rewards. Sign in to unlock all six subjects and save your progress.</p>
      </Shell>
    );
  }

  // ---------- BATTLE ----------
  if (active) {
    const frac = bmax > 0 ? bhp / bmax : 0;
    const bossPose = bossAnim === 'lunge' ? 'attack' : bossAnim === 'hurt' ? 'hurt' : bossCharging ? 'attack' : undefined;
    const playerPose = playerAnim === 'lunge' ? (floatHit?.power ? 'special' : 'attack')
      : playerAnim === 'hurt' ? 'hurt' : 'idle';
    const enraged = bhp > 0 && bmax > 0 && bhp / bmax < 0.4;
    const lore = bossLore(active);
    const tFrac = timeLeft / QUESTION_TIME;
    const tColor = tFrac > 0.5 ? '#35604d' : tFrac > 0.25 ? '#865006' : '#a02842';
    const compactAnswers = q?.options?.every(o => o.length <= 24 && !o.includes('\\') &&
      o.split(/\s+/).every(word => word.length <= 13));
    return (
      <Shell wide>
        <div className="flex items-center justify-between text-sm text-inksoft">
          <button onClick={toMap} disabled={bhp <= 0 && !victory && !err} className="font-bold text-plumdeep underline disabled:opacity-50">← Map</button>
          <span>{label(active)} · {practice ? 'Practice' : 'Stage ' + stage}</span>
        </div>

        <section className="mt-2 overflow-hidden rounded-3xl bg-[#101d36] text-white shadow-[0_4px_0_#081126]">
          <div className="grid grid-cols-2 gap-4 px-4 pt-3 pb-2">
            <Health name={shielded ? 'Shielded' : 'You'} value={playerHp} max={PLAYER_MAX_HP} />
            <Health name={enraged ? 'Enraged' : 'Boss'} value={bhp} max={bmax} enemy />
          </div>
          <div className={arena.stage}>
            <CampaignLandscape subject={active} />
            <div className={`${arena.contender} ${arena.hero} ${shielded ? arena.shield : ''} ${playerAnim === 'lunge' ? arena.dash : playerAnim === 'hurt' ? arena.recoil : ''}`}>
              <PlayerFighter char={fighter} pose={playerPose}/>
            </div>
            <div className={`${arena.contender} ${arena.boss} ${bossCharging ? arena.charge : ''} ${bossAnim === 'lunge' ? arena.dash : bossAnim === 'hurt' ? arena.recoil : ''}`}>
              <BossArt subject={active} frac={frac} defeated={bhp <= 0} pose={bhp <= 0 ? 'defeat' : bossPose}/>
            </div>
            {floatHit && (
              <div key={floatHit.key} aria-hidden>
                <span className={`${arena.bolt} ${floatHit.who === 'player' ? arena.return : ''}`} />
                <span className={arena.burst} data-power={floatHit.power} data-target={floatHit.who}>
                  {Array.from({ length: floatHit.power ? 12 : 6 }, (_, i) =>
                    <i key={i} style={{ rotate: (i * (floatHit.power ? 30 : 60)) + 'deg' }} />)}
                </span>
                <span className={arena.damage} style={{left: floatHit.who === 'boss' ? '60%' : '13%'}}>{floatHit.text}</span>
              </div>
            )}
            {intro && <div className="absolute inset-x-0 bottom-0 bg-black/75 text-center text-xs font-bold">{lore.name}<span className="hidden sm:inline"> · {lore.title}</span></div>}
          </div>
          {battling && <div className="px-3 pt-2 pb-4">
            <div className="flex items-center justify-between gap-2 text-xs font-bold">
              <span className="flex items-center gap-1 text-amber-200">
                Energy {ap}/{MAX_AP}
                {Array.from({length: MAX_AP}, (_, i) => <span key={i} className={`h-3 w-2 -skew-x-12 rounded-xs ${i < ap ? 'bg-amber-300' : 'bg-slate-600'}`} />)}
              </span>
              <span className="text-teal-200">{combo} streak · {bossCharging ? 'Charging' : `Charge in ${chargeIn}`}</span>
            </div>
            <div role="status" className={`mt-2 rounded-lg px-2 py-1.5 text-center text-xs font-semibold ${bossCharging ? 'bg-rose-900 text-rose-50' : 'bg-white/10'}`}>
              {bossCharging ? (move.interrupt && ap >= SPECIAL_COST ? 'Incoming 30 HP! Block or use Special to interrupt.' : 'Incoming 30 HP! Block before answering.')
                : shielded ? 'Shield active · Your next miss is protected.'
                : ap === MAX_AP ? 'Energy full · Spend some before answering.'
                : ap === 0 ? 'Answer to earn energy · Fast answers give 2.'
                : combo >= 2 ? 'Special interrupts a charge at a 2+ streak.' : 'Block restores 16 HP and shields your next miss.'}
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              <ActionBtn onClick={hitBoss} disabled={ap < HIT_COST || !battling} cost={HIT_COST} bg="#ad3e53" deep="#702238">Hit · {strikeDamage(combo)}</ActionBtn>
              <ActionBtn onClick={specialBoss} disabled={ap < SPECIAL_COST || !battling} cost={SPECIAL_COST} bg="#6343ae" deep="#412578">Special · {move.damage}</ActionBtn>
              <ActionBtn onClick={blockMove} disabled={ap < BLOCK_COST || !battling || (shielded && !bossCharging && playerHp === PLAYER_MAX_HP)} cost={BLOCK_COST} bg="#00776a" deep="#03433d">Block</ActionBtn>
            </div>
          </div>}
        </section>

        {/* Outcome banners / question */}
        {victory && practice ? (
          <div className="lg-card mt-5 p-5 text-center">
            <h2 className="text-2xl font-black">Practice cleared!</h2>
            <p className="mt-1 text-sm text-inksoft">{myClear}s · {playerHp} HP remaining</p>
            {user ? <button onClick={toMap} className="lg-btn lg-btn-primary mt-4 block w-full p-3">Return to campaign</button>
              : <Link href="/login?next=/campaign" className="lg-btn lg-btn-primary mt-4 block p-3">Unlock the campaign</Link>}
            <button onClick={retryRun} className="mt-4 font-bold text-plumdeep">Play again</button>
          </div>
        ) : runFailed ? (
          <div className="lg-card mt-6 px-5 py-6 text-center">
            <div className="lg-pop text-5xl">💀</div>
            <p className="mt-2 font-display font-extrabold text-ink text-lg">You were knocked out!</p>
            <p className="mt-1 text-inksoft">The {label(active)} boss got you. HP resets — jump back in.</p>
            <button onClick={retryRun} disabled={busy} className="lg-btn lg-btn-primary mt-5 w-full px-6 py-4">
              {busy ? 'Loading…' : 'Retry battle'}
            </button>
            <button onClick={toMap} className="mt-3 text-sm text-berrydeep underline">Back to map</button>
          </div>
        ) : victory ? (
          <div className="lg-card mt-6 px-5 py-6 text-center">
            <div className="lg-pop text-5xl">🏆</div>
            <p className="mt-2 font-display font-extrabold text-ink text-lg">
              {label(active)} boss defeated! +<CountUp to={victory.reward} /> ✨
            </p>
            <p className="mt-1 text-inksoft">Stage {victory.stage} unlocked (tougher!)</p>

            {loot && (() => {
              const r = RARITY[loot.rarity];
              const src = cardImageSrc(loot);
              return (
                <div className={`lg-pop mx-auto mt-4 flex max-w-[16rem] items-center gap-3 rounded-2xl border-2 bg-panel px-3 py-2.5 ${r.border}`}>
                  {src ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={src} alt="" className="h-12 w-12 shrink-0 object-contain" />
                  ) : (
                    <span className="text-3xl">{loot.art_kind === 'emoji' ? loot.art_ref : '🃏'}</span>
                  )}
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
                    <p className="mt-2 text-center text-xs font-display font-bold tracking-wide text-muted">FASTEST {label(active).toUpperCase()} CLEARS</p>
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

            <button onClick={continueBattle} disabled={busy} className="lg-btn lg-btn-primary mt-5 w-full px-6 py-4">
              {busy ? 'Loading…' : 'Fight the next stage'}
            </button>
            <button onClick={toMap} className="mt-3 text-sm text-berrydeep underline">Back to map</button>
          </div>
        ) : bhp <= 0 ? (
          <p className="mt-4 text-center" role="status">{err ? 'Return to the map to check your progress.' : 'Saving your victory…'}</p>
        ) : q ? (
          <>
            {/* Countdown */}
            <div className="mt-3 flex items-center gap-2">
              <div className="h-2 flex-1 rounded-full bg-parchment-deep overflow-hidden">
                <div className="h-full motion-safe:transition-all duration-1000 ease-linear" style={{ width: `${Math.max(0, tFrac) * 100}%`, background: tColor }} />
              </div>
              <span className="text-xs font-mono tabular-nums" style={{ color: tColor }}>{Math.max(0, timeLeft)}s</span>
            </div>

            <h2 className="mt-3 text-lg md:text-2xl md:text-center font-display font-bold text-ink leading-snug">
              <MathText text={q.stem ?? ''} />
            </h2>
            <div className={`${arena.answers} mt-3 grid gap-3 md:grid-cols-2 ${compactAnswers ? arena.compact : ''}`}>
              {(q.options ?? []).map((o, i) => (
                <AnswerTile key={i} index={i} disabled={!!answered} onClick={() => answer(i)}
                  reveal={answered ? (i === q.correct_index ? 'correct' : i === answered.picked ? 'wrong' : 'dim') : null}>
                  <MathText text={o} />
                </AnswerTile>
              ))}
            </div>
            {answered && (
              <p role="status" className={`mt-4 font-display font-extrabold ${answered.correct && !answered.chargeLanded ? 'text-emerald-800' : 'text-rose-800'}`}>
                {answered.chargeLanded
                  ? `💥 The charge LANDED! −${CHARGE_DMG} HP — Block it next time!`
                  : answered.correct
                    ? '⚡ +Energy! Spend it on the boss.'
                    : answered.blocked
                      ? '🛡️ Blocked — no damage!'
                      : answered.timeout
                        ? '⏰ Too slow — the boss strikes!'
                        : '✗ The boss strikes back!'}
                {!answered.correct && <span className="block text-sm font-normal text-ink"><MathText text={q.explanation}/></span>}
              </p>
            )}
          </>
        ) : (
          <p className="mt-8 text-center text-muted">{busy ? 'Loading questions…' : 'No questions available for this subject yet.'}</p>
        )}
        {err && <Err>{err}</Err>}
      </Shell>
    );
  }

  // ---------- MAP ----------
  return (
    <Shell map>
      <H>Campaign</H>
      <p className="text-inksoft text-sm mt-1">Take on each subject’s boss solo. Answer questions to charge Energy, then unleash Hit / Special / Block. Beat a boss to unlock a tougher stage.</p>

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
              <p className="mt-1 text-xs text-slate-200">{b.defeated_count} cleared · Enter arena →</p>
            </div>
          </button>
        ))}
        {!bosses.length && !err && <p role="status" className="text-sm text-inksoft">Loading arenas…</p>}
      </div>
      {err && <Err>{err}</Err>}
      <Home />
    </Shell>
  );
}

function Health({ name, value, max, enemy = false }: { name: string; value: number; max: number; enemy?: boolean }) {
  return (
    <div>
      <div className="flex flex-wrap justify-between gap-1 text-xs font-bold tabular-nums">
        <span>{name}</span><span>{value}/{max}</span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/15">
        <div className={`h-full motion-safe:transition-all ${enemy ? 'bg-rose-400' : 'bg-teal-300'}`} style={{width: (value / max * 100) + '%'}} />
      </div>
    </div>
  );
}

function ActionBtn({ children, onClick, disabled, cost, bg, deep }: {
  children: React.ReactNode; onClick: () => void; disabled?: boolean; cost: number; bg: string; deep: string;
}) {
  return (
    <button onClick={onClick} disabled={disabled}
      className="lg-btn relative min-h-11 px-1 py-2 text-xs sm:text-sm text-white disabled:opacity-60 active:translate-y-0.5"
      style={{ background: bg, boxShadow: `0 4px 0 ${deep}` }}>
      {children}
      <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-extrabold text-ink">
        {cost}⚡
      </span>
    </button>
  );
}

const msg = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong.');
const Shell = ({ children, wide = false, map = false }: { children: React.ReactNode; wide?: boolean; map?: boolean }) => (
  <main
    className={`flex flex-1 flex-col px-3 pt-4 pb-10 w-full mx-auto ${
      wide ? 'max-w-2xl' : map ? 'max-w-md md:max-w-5xl' : 'max-w-md'
    }`}
  >
    {children}
  </main>
);
const H = ({ children }: { children: React.ReactNode }) => <h1 className="text-2xl font-extrabold text-ink">{children}</h1>;
const Err = ({ children }: { children: React.ReactNode }) => <p className="mt-3 text-brick text-sm">{children}</p>;
const Home = () => <Link href="/" className="mt-6 text-center text-sm text-muted underline">Home</Link>;
