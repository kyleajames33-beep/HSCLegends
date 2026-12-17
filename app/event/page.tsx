'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import AcademyScene from '@/components/academy-scene';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/use-user';
import Avatar from '@/components/avatar';
import { celebrate } from '@/lib/confetti';
import { getEvent, getEventBoard, claimEventReward, type EventInfo, type EventRow } from '@/lib/events';

function daysLeft(ends: string) {
  const ms = new Date(ends).getTime() - Date.now();
  if (ms <= 0) return 'ended';
  const d = Math.floor(ms / 86400000);
  return d >= 1 ? `${d} day${d === 1 ? '' : 's'} left` : 'ends today';
}

export default function EventPage() {
  const { user, loading } = useUser();
  if (loading) return <Shell><p role="status">Loading…</p></Shell>;
  if (!user) {
    return (
      <Shell>
        <H>Championship</H>
        <AcademyScene scene="cup" />
        <p className="mt-2 text-inksoft">A live event with a leaderboard and a reward for hitting the target. Sign in to join.</p>
        <Link href="/login?next=/event" className="lg-btn lg-btn-primary mt-6 px-5 py-3 text-center">Sign in</Link>
        <HomeLink />
      </Shell>
    );
  }
  return <EventView key={user.id} />;
}

function EventView() {
  const sb = useMemo(() => createClient(), []);
  const [info, setInfo] = useState<EventInfo | null>();
  const [rows, setRows] = useState<EventRow[]>([]);
  const [claiming, setClaiming] = useState(false);
  const [flash, setFlash] = useState('');
  const [err, setErr] = useState('');

  const readEvent = useCallback(() => Promise.all([getEvent(sb), getEventBoard(sb)]), [sb]);

  function apply([event, board]: [EventInfo | null, EventRow[]]) {
    setInfo(event ? { ...event, my_points: Number(event.my_points) } : null);
    setRows(board);
  }

  useEffect(() => {
    let active = true;
    readEvent().then(data => { if (active) apply(data); })
      .catch(e => { if (active) setErr(e instanceof Error ? e.message : 'Could not load.'); });
    return () => { active = false; };
  }, [readEvent]);

  async function claim() {
    setClaiming(true); setErr('');
    try {
      const reward = await claimEventReward(sb);
      celebrate(true);
      setFlash(`Claimed: ${reward} 🎉`);
      setInfo(current => current && { ...current, claimed: true });
      apply(await readEvent());
    } catch (e) {
      const m = e instanceof Error ? e.message : 'Could not claim.';
      setErr(m === 'locked' ? 'Reach the target first!' : m === 'already_claimed' ? 'Already claimed.' : m);
    } finally { setClaiming(false); }
  }

  if (info === undefined && !err) return <Shell><H>Championship</H><p className="mt-6 text-inksoft text-sm">Loading…</p><HomeLink /></Shell>;
  if (!info) return (
    <Shell>
      <H>Championship</H>
      <AcademyScene scene="cup" />
      {err ? <p role="alert" className="text-red-800">{err}</p> : <p>No live event right now. Check back soon!</p>}
      <HomeLink />
    </Shell>
  );

  const pct = Math.min(100, Math.floor((info.my_points / info.target) * 100));
  const canClaim = info.my_points >= info.target && !info.claimed;

  return (
    <Shell>
      <H>{info.name}</H>
      <AcademyScene scene="cup" celebrate={!!flash} />
      <p className="mt-1 text-sm text-inksoft">
        Every correct answer counts{info.subject ? ` (${info.subject.replace('-', ' ')})` : ' (all subjects)'} · {daysLeft(info.ends_at)} · {info.player_count} competing
      </p>

      {/* My progress */}
      <div className="lg-card mt-4 px-4 py-4">
        <div className="flex items-baseline justify-between">
          <span className="font-display font-extrabold text-2xl text-ink">{info.my_points} <span className="text-sm text-inksoft font-normal">/ {info.target}</span></span>
          <span className="font-display font-bold text-plum">#{info.my_rank}</span>
        </div>
        <div className="mt-2 h-2.5 rounded-full bg-parchment-deep overflow-hidden">
          <div className="h-full bg-gold motion-safe:transition-[width]" style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-3">
          {info.claimed ? (
            <p className="text-sm font-display font-bold text-emerald-900">✓ Reward claimed — keep climbing the board!</p>
          ) : canClaim ? (
            <button onClick={claim} disabled={claiming} className="lg-btn lg-btn-primary w-full px-4 py-3 disabled:opacity-40">
              {claiming ? '…' : `🎁 Claim ${info.reward_coins} Sparks${info.reward_card ? ' + a card' : ''}`}
            </button>
          ) : (
            <p className="text-sm text-inksoft">Hit <b>{info.target}</b> correct to claim <b>{info.reward_coins} Sparks{info.reward_card ? ' + a card' : ''}</b>.</p>
          )}
        </div>
        {flash && <p role="status" className="mt-2 text-sm font-display font-bold text-amber-950">{flash}</p>}
      </div>

      {/* Leaderboard */}
      <h2 className="mt-6 font-display font-extrabold text-ink">Leaderboard</h2>
      <div className="mt-2 space-y-1.5">
        {rows.map((r) => (
          <div key={r.rank} className={`flex items-center gap-3 rounded-xl px-3 py-2 ${r.is_me ? 'bg-plum/10 border border-plum/30' : 'bg-panel border border-rule'}`}>
            <span className={`grid size-8 shrink-0 place-items-center rounded-full font-display font-extrabold ${r.rank === 1 ? "bg-amber-200 text-amber-950" : r.rank === 2 ? "bg-slate-200 text-slate-900" : r.rank === 3 ? "bg-orange-200 text-orange-950" : "text-inksoft"}`}>{r.rank}</span>
            <Avatar seed={r.avatar_seed || r.name} style={r.avatar_style || 'adventurer'} size={32} className="rounded-full shrink-0" />
            <span className="flex-1 truncate font-medium text-ink">{r.name}{r.is_me ? ' (you)' : ''}</span>
            <span className="font-display font-bold text-ink tabular-nums">{r.points}</span>
          </div>
        ))}
        {rows.length === 0 && <p className="text-inksoft text-sm">Be the first to score — answer some questions!</p>}
      </div>

      {err && <p role="alert" className="mt-4 text-red-800 text-sm">{err}</p>}
      <HomeLink />
    </Shell>
  );
}

const Shell = ({ children }: { children: React.ReactNode }) => (
  <main className="flex flex-1 flex-col px-5 pt-6 pb-10 max-w-md w-full mx-auto">{children}</main>
);
const H = ({ children }: { children: React.ReactNode }) => <h1 className="text-2xl font-extrabold text-ink wrap-anywhere">{children}</h1>;
const HomeLink = () => <Link href="/" className="mt-8 text-center text-sm text-inksoft underline">Home</Link>;
