'use client';

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { CLASS_QUESTIONS } from '@/lib/monster-roster';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/use-user';
import MonsterArena, { type ArenaResult } from '../monster-arena';
import { arenaButton } from '../research-card';
import { hostRoom, joinRoom, readRoom, sendResult, type HostAction, type HostStatus, type PlayerStatus } from '../classroom-api';

const SESSION_KEY = 'monster_arena_classroom_v1';
const ROOM_REFRESH_MS = 2500;
const UI_CARD = 'rounded-xl border border-[#46756a] bg-[#102729] p-4 sm:p-6';

type Ticket = { code: string; alias: string; value: string; pending?: ArenaResult };

function savedTicket(): Ticket | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Ticket;
    return /^[0-9A-F]{8}$/.test(value.code) && typeof value.alias === 'string' &&
      /^[0-9a-f-]{36}$/.test(value.value) ? value : null;
  } catch { return null; }
}

function saveTicket(ticket: Ticket | null) {
  try {
    if (ticket) sessionStorage.setItem(SESSION_KEY, JSON.stringify(ticket));
    else sessionStorage.removeItem(SESSION_KEY);
  } catch { /* The current tab still has its in-memory ticket. */ }
}

export default function Classroom() {
  const { user, loading } = useUser();
  const [mode, setMode] = useState<'join' | 'host'>('join');

  return (
    <>
      <div className="mb-4 flex gap-3">
        {(['join', 'host'] as const).map((option) => (
          <button key={option} type="button" aria-pressed={mode === option}
            className="min-h-11 rounded-xl border border-[#5d9788] px-4 font-bold aria-pressed:bg-[#29524b]"
            onClick={() => setMode(option)}>{option === 'join' ? 'Join as student' : 'Host a class'}</button>
        ))}
      </div>
      <div hidden={mode !== 'join'}><StudentRoom active={mode === 'join'} /></div>
      {mode === 'host' && (user ? <HostRoom key={user.id} /> : (
        <p className={UI_CARD}>{loading ? 'Checking sign-in…' : <Link href="/login?next=/monster-arena/classroom" className="underline">Sign in to host a classroom run.</Link>}</p>
      ))}
    </>
  );
}

function HostRoom() {
  const client = useMemo(() => createClient(), []);
  const [room, setRoom] = useState<HostStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const version = useRef(0);
  const mutating = useRef(false);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    async function poll() {
      if (!mutating.current) {
        const request = version.current;
        try {
          const next = await hostRoom(client, 'read');
          if (active && request === version.current) { setRoom(next); setError(''); }
        } catch {
          if (active && request === version.current) setError('Room updates are temporarily unavailable. Retrying…');
        }
      }
      if (active) timer = setTimeout(poll, ROOM_REFRESH_MS);
    }
    void poll();
    return () => { active = false; clearTimeout(timer); };
  }, [client]);

  async function act(action: HostAction) {
    if (mutating.current) return;
    mutating.current = true;
    version.current++;
    setBusy(true);
    setError('');
    try {
      setRoom(await hostRoom(client, action));
    } catch {
      setError('The room action could not be confirmed. Check the room and try again.');
    } finally {
      mutating.current = false;
      setBusy(false);
    }
  }

  return (
    <section className={UI_CARD}>
      {error && <p role="alert" className="mb-3 text-[#ffd2ba]">{error}</p>}
      {!room ? (
        <button type="button" className={arenaButton} disabled={busy} onClick={() => void act('create')}>Create room</button>
      ) : (
        <div className="space-y-3">
          <h2 className="font-display text-2xl font-bold">Room code <span className="ml-2 tracking-widest text-[#aff0ba]">{room.code}</span></h2>
          <p>{room.players.length} joined · {room.players.filter((player) => player.cleared !== null).length} finished</p>
          <div className="flex flex-wrap gap-2">
            {!room.started && <button type="button" className={arenaButton} disabled={busy || room.players.length === 0} onClick={() => void act('start')}>Start together</button>}
            <button type="button" className="min-h-11 rounded-xl border border-[#5d9788] px-4" disabled={busy} onClick={() => void act('close')}>Close room</button>
          </div>
          {room.players.length > 0 && (
            <table className="w-full text-left text-sm">
              <caption className="mb-2 text-left font-bold">Class results</caption>
              <thead><tr><th scope="col">Nickname</th><th scope="col">Progress</th><th scope="col">Defeated</th><th scope="col">Time</th></tr></thead>
              <tbody>{room.players.map((player) => (
                <tr key={player.alias} className="border-t border-[#365951]">
                  <th scope="row" className="break-all py-2 pr-2">{player.alias}</th>
                  <td>{player.cleared ? 'Cleared' : player.wave === 4 ? 'Boss' : player.wave ? `Wave ${player.wave}` : 'Waiting'}</td>
                  <td>{player.defeated ?? '–'}</td>
                  <td>{player.seconds === null ? '–' : `${player.seconds}s`}</td>
                </tr>
              ))}</tbody>
            </table>
          )}
        </div>
      )}
    </section>
  );
}

function StudentRoom({ active }: { active: boolean }) {
  const client = useMemo(() => createClient(), []);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [player, setPlayer] = useState<PlayerStatus | null>(null);
  const [code, setCode] = useState('');
  const [alias, setAlias] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);
  const sending = useRef(false);
  const versions = useRef(0);

  useEffect(() => {
    let mounted = true;
    queueMicrotask(() => {
      if (!mounted) return;
      const saved = savedTicket();
      if (saved) {
        setCode(saved.code);
        setAlias(saved.alias);
        setTicket(saved);
      }
      setReady(true);
    });
    return () => { mounted = false; };
  }, []);

  const ticketValue = ticket?.value;

  useEffect(() => {
    if (!ticketValue || !active) return;
    let mounted = true;
    let timer: ReturnType<typeof setTimeout>;

    async function poll() {
      if (!sending.current) {
        const version = versions.current;
        try {
          const next = await readRoom(client, ticketValue!);
          if (mounted && version === versions.current) setPlayer(next);
        } catch {
          // Keep the current game mounted when a classroom refresh fails.
        }
      }
      if (mounted) timer = setTimeout(poll, ROOM_REFRESH_MS);
    }
    void poll();
    return () => { mounted = false; clearTimeout(timer); };
  }, [active, client, ticketValue]);

  async function join(event: FormEvent) {
    event.preventDefault();
    if (sending.current) return;
    sending.current = true;
    versions.current++;
    setBusy(true);
    setError('');
    const next = ticket?.code === code && ticket.alias === alias.trim()
      ? ticket : { code, alias: alias.trim(), value: crypto.randomUUID() };
    saveTicket(next);
    setTicket(next);
    try {
      setPlayer(await joinRoom(client, next.code, next.alias, next.value));
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not join the room.');
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  async function finish(result: ArenaResult) {
    if (!ticket || sending.current) return;
    sending.current = true;
    versions.current++;
    setBusy(true);
    setError('');
    const next = { ...ticket, pending: result };
    saveTicket(next);
    setTicket(next);
    try {
      const receipt = await sendResult(client, ticket.value, result);
      setPlayer(receipt);
      const confirmed = { ...ticket, pending: undefined };
      saveTicket(confirmed);
      setTicket(confirmed);
    } catch {
      setError('Your result is saved in this tab. Send it again to update the class results.');
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  function leave() {
    versions.current++;
    saveTicket(null);
    setTicket(null);
    setPlayer(null);
    setError('');
  }

  const resultButton = (result: ArenaResult) => (
    <div className="mt-3 space-y-2">
      {error && <p role="alert">{error}</p>}
      <button type="button" className={arenaButton} disabled={busy} onClick={() => void finish(result)}>
        {busy ? 'Sending…' : 'Send result to class'}
      </button>
    </div>
  );

  if (!ready) return <p role="status">Checking for a classroom run…</p>;

  if (player?.phase === 'playing') return ticket?.pending
    ? <div className={UI_CARD}>{resultButton(ticket.pending)}</div>
    : <MonsterArena questions={[CLASS_QUESTIONS[0], CLASS_QUESTIONS[1]]} autoStart allowReplay={false} suspended={!active} resultAction={resultButton} />;

  if (player) return (
    <section className={UI_CARD}>
      <h2 className="font-display text-xl font-bold">
        {player.phase === 'lobby' ? 'Waiting for the teacher' : player.phase === 'finished' ? 'Result sent' : 'Room closed'}
      </h2>
      <p className="mt-2">{player.alias} · {player.code}</p>
      {player.result && <p>{player.result.won ? 'Colony cleared' : `Reached ${player.result.wave === 4 ? 'the boss' : `wave ${player.result.wave}`}`} · {player.result.defeated} defeated · {player.result.seconds}s</p>}
      <button type="button" className="mt-3 min-h-11 underline" onClick={leave}>Leave room</button>
    </section>
  );

  return (
    <form onSubmit={(event) => void join(event)} className={`${UI_CARD} grid gap-3`}>
      <label className="grid gap-1 font-bold">
        Room code
        <input required minLength={8} maxLength={8} pattern="[A-Fa-f0-9]{8}" autoComplete="off"
          className="min-h-11 rounded-lg border border-[#5d9788] bg-[#071618] px-3 text-white"
          value={code} onChange={(event) => setCode(event.target.value.toUpperCase().trim())} />
      </label>
      <label className="grid gap-1 font-bold">
        Nickname
        <input required minLength={2} maxLength={24} autoComplete="off"
          className="min-h-11 rounded-lg border border-[#5d9788] bg-[#071618] px-3 text-white"
          value={alias} onChange={(event) => setAlias(event.target.value)} />
      </label>
      {error && <p role="alert" className="text-[#ffd2ba]">{error}</p>}
      <button className={arenaButton} disabled={busy}>{busy ? 'Joining…' : 'Join room'}</button>
    </form>
  );
}
