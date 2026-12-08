'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { CLASS_QUESTION_SETS } from '@/lib/monster-roster';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/use-user';
import MonsterArena, { type ArenaResult } from '../monster-arena';
import { arenaButton } from '../research-card';
import { clearCheckpoint } from '../checkpoint';
import { ARENA_MAPS } from '../game';
import {
  DEFAULT_CLASS_SETTINGS, hostRoom, joinRoom, readRoom, roomSettings, sendResult, setupRoom,
  type ClassSettings, type HostAction, type HostStatus, type PlayerStatus,
} from '../classroom-api';

const SESSION_KEY = 'monster_arena_classroom_v1';
const MODE_KEY = 'monster_arena_classroom_mode';
const ROOM_REFRESH_MS = 2500;
const UI_CARD = 'rounded-xl border border-[#46756a] bg-[#102729] p-4 sm:p-6';

type Ticket = { code: string; alias: string; value: string; pending?: ArenaResult };

function savedTicket(): Ticket | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Ticket;
    return /^[0-9A-F]{8}$/.test(value.code) && typeof value.alias === 'string' &&
      /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(value.value) ? value : null;
  } catch { return null; }
}

function saveTicket(ticket: Ticket | null) {
  try {
    if (ticket) sessionStorage.setItem(SESSION_KEY, JSON.stringify(ticket));
    else sessionStorage.removeItem(SESSION_KEY);
  } catch { /* The current tab still has its in-memory ticket. */ }
}

export default function Classroom({ initialCode }: { initialCode: string }) {
  const { user, loading } = useUser();
  const [mode, setMode] = useState<'join' | 'host'>('join');

  useEffect(() => {
    if (initialCode) return;
    let mounted = true;
    queueMicrotask(() => {
      try {
        if (mounted && sessionStorage.getItem(MODE_KEY) === 'host') setMode('host');
      } catch { /* Join is the default. */ }
    });
    return () => { mounted = false; };
  }, [initialCode]);

  function switchMode(next: 'join' | 'host') {
    setMode(next);
    try { sessionStorage.setItem(MODE_KEY, next); } catch { /* Mode remains selected in this visit. */ }
  }

  return (
    <>
      <div className="mb-4 flex gap-3">
        {(['join', 'host'] as const).map((option) => (
          <button key={option} type="button" aria-pressed={mode === option}
            className="min-h-11 rounded-xl border border-[#5d9788] px-4 font-bold aria-pressed:bg-[#29524b]"
            onClick={() => switchMode(option)}>{option === 'join' ? 'Join as student' : 'Host a class'}</button>
        ))}
      </div>
      <div hidden={mode !== 'join'}><StudentRoom active={mode === 'join'} initialCode={initialCode} /></div>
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

  async function act(action: () => Promise<HostStatus | null>) {
    if (mutating.current) return;
    mutating.current = true;
    version.current++;
    setBusy(true);
    setError('');
    try {
      setRoom(await action());
    } catch {
      setError('The room action could not be confirmed. Check the room and try again.');
    } finally {
      mutating.current = false;
      setBusy(false);
    }
  }

  function control(action: HostAction) {
    return act(() => hostRoom(client, action));
  }

  const settings = roomSettings(room?.settings);
  return (
    <section className={UI_CARD}>
      {error && <p role="alert" className="mb-3 text-[#ffd2ba]">{error}</p>}
      {!room ? (
        <SettingsForm initial={DEFAULT_CLASS_SETTINGS} busy={busy} label="Create room"
          save={(next) => void act(() => setupRoom(client, null, next))} />
      ) : (
        <div className="space-y-3">
          <h2 className="font-display text-2xl font-bold">Room code <span className="ml-2 tracking-widest text-[#aff0ba]">{room.code}</span></h2>
          <ShareRoom code={room.code} />
          <p>{room.players.length} joined · {room.players.filter((player) => player.cleared !== null).length} finished</p>
          <SettingsSummary settings={settings} />
          {!room.started && (
            <details className="rounded-xl border border-[#365951] p-3">
              <summary className="cursor-pointer font-bold">Edit room settings</summary>
              <div className="mt-3">
                <SettingsForm key={`${room.code}:${settings.questionSet}:${settings.map}:${settings.length}`}
                  initial={settings} busy={busy} label="Save room settings"
                  save={(next) => void act(() => setupRoom(client, room.code, next))} />
              </div>
            </details>
          )}
          <div className="flex flex-wrap gap-2">
            {!room.started && <button type="button" className={arenaButton} disabled={busy || room.players.length === 0} onClick={() => void control('start')}>Start together</button>}
            <button type="button" className="min-h-11 rounded-xl border border-[#5d9788] px-4" disabled={busy} onClick={() => void control('close')}>Close room</button>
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

function SettingsSummary({ settings }: { settings: ClassSettings }) {
  return <p className="text-sm text-[#b4d3c9]">
    {CLASS_QUESTION_SETS[settings.questionSet].title} · {ARENA_MAPS[settings.map].name} · {settings.length === 'quick' ? 'Quick' : 'Full'}
  </p>;
}

function SettingsForm({ initial, busy, label, save }: {
  initial: ClassSettings; busy: boolean; label: string; save: (settings: ClassSettings) => void;
}) {
  const [settings, setSettings] = useState(initial);
  const selectClass = 'min-h-11 w-full rounded-lg border border-[#5d9788] bg-[#071618] px-2 text-[#e3f5ef]';
  return (
    <form className="grid gap-3" onSubmit={(event) => { event.preventDefault(); save(settings); }}>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="grid gap-1 text-sm font-bold">Question set
          <select className={selectClass} value={settings.questionSet} disabled={busy}
            onChange={(event) => setSettings({ ...settings, questionSet: event.target.value as ClassSettings['questionSet'] })}>
            {Object.entries(CLASS_QUESTION_SETS).map(([id, set]) => <option key={id} value={id}>{set.title}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-bold">Arena
          <select className={selectClass} value={settings.map} disabled={busy}
            onChange={(event) => setSettings({ ...settings, map: event.target.value as ClassSettings['map'] })}>
            {(['microscope', 'thermal'] as const).map((id) => <option key={id} value={id}>{ARENA_MAPS[id].name}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-bold">Run length
          <select className={selectClass} value={settings.length} disabled={busy}
            onChange={(event) => setSettings({ ...settings, length: event.target.value as ClassSettings['length'] })}>
            <option value="quick">Quick · 1–2 min combat</option>
            <option value="full">Full · about 4 min combat</option>
          </select>
        </label>
      </div>
      <button type="submit" disabled={busy} className={`${arenaButton} justify-self-start`}>{label}</button>
    </form>
  );
}

function ShareRoom({ code }: { code: string }) {
  const [status, setStatus] = useState('');
  const href = `/monster-arena/classroom?code=${code}`;
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <Link href={href} target="_blank" rel="noopener noreferrer" className="underline">Open student join link</Link>
      <button type="button" className="min-h-11 rounded-lg border border-[#5d9788] px-3" onClick={async () => {
        try {
          await navigator.clipboard.writeText(new URL(href, window.location.origin).href);
          setStatus('Join link copied.');
        } catch {
          setStatus('Open the student link to copy its address.');
        }
      }}>Copy join link</button>
      {status && <span role="status">{status}</span>}
    </div>
  );
}

function StudentRoom({ active, initialCode }: { active: boolean; initialCode: string }) {
  const client = useMemo(() => createClient(), []);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [player, setPlayer] = useState<PlayerStatus | null>(null);
  const [code, setCode] = useState(initialCode);
  const [alias, setAlias] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);
  const [connectionLost, setConnectionLost] = useState(false);
  const sending = useRef(false);
  const versions = useRef(0);
  const attempted = useRef<string | null>(null);

  useEffect(() => {
    let mounted = true;
    queueMicrotask(() => {
      if (!mounted) return;
      const saved = savedTicket();
      if (saved && (!initialCode || saved.code === initialCode)) {
        setCode(saved.code);
        setAlias(saved.alias);
        setTicket(saved);
      }
      setReady(true);
    });
    return () => { mounted = false; };
  }, [initialCode]);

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
          if (mounted && version === versions.current) {
            setConnectionLost(false);
            setPlayer(next);
            if (next?.result) clearCheckpoint(ticketValue!);
          }
        } catch {
          if (mounted && version === versions.current) setConnectionLost(true);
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
    if (ticket && ticket.value !== next.value) clearCheckpoint(ticket.value);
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

  const queueResult = useCallback((result: ArenaResult) => {
    if (!ticket || ticket.pending) return;
    const next = { ...ticket, pending: result };
    saveTicket(next);
    setTicket(next);
  }, [ticket]);

  const finish = useCallback(async () => {
    if (!ticket?.pending || sending.current) return;
    sending.current = true;
    versions.current++;
    setBusy(true);
    setError('');
    try {
      const receipt = await sendResult(client, ticket.value, ticket.pending);
      if (!receipt?.result) throw new Error('Missing result receipt');
      setPlayer(receipt);
      setConnectionLost(false);
      const confirmed = { ...ticket, pending: undefined };
      saveTicket(confirmed);
      setTicket(confirmed);
      clearCheckpoint(ticket.value);
    } catch {
      setError('Your result is saved in this tab. Retry the send when you’re connected.');
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }, [client, ticket]);

  useEffect(() => {
    if (!active || player?.phase !== 'playing' || !ticket?.pending) return;
    const onOnline = () => { void finish(); };
    window.addEventListener('online', onOnline);
    const timer = setTimeout(() => {
      if (attempted.current === ticket.value) return;
      attempted.current = ticket.value;
      void finish();
    }, 0);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('online', onOnline);
    };
  }, [active, finish, player?.phase, ticket]);

  function leave() {
    versions.current++;
    if (ticket) clearCheckpoint(ticket.value);
    saveTicket(null);
    setTicket(null);
    setPlayer(null);
    setConnectionLost(false);
    setError('');
  }

  if (!ready) return <p role="status">Checking for a classroom run…</p>;

  if (player?.phase === 'playing' && ticket) return ticket.pending
    ? <div className={`${UI_CARD} space-y-3`}>
        <h2 className="font-display text-xl font-bold">Round complete</h2>
        <p>{ticket.pending.defeated} defeated · {ticket.pending.seconds}s</p>
        {error ? <p role="alert">{error}</p> : <p role="status">Sending your result to the class…</p>}
        {error && <button type="button" className={arenaButton} disabled={busy} onClick={() => void finish()}>Retry result</button>}
      </div>
    : <>
        {connectionLost && <p role="status" className="mb-2 text-sm text-[#ffd2ba]">Reconnecting to the room. You can keep playing.</p>}
        <ClassRun active={active} ticket={ticket.value} settings={roomSettings(player.settings)} queue={queueResult} />
      </>;

  if (player) return (
    <section className={UI_CARD}>
      <h2 className="font-display text-xl font-bold">
        {player.phase === 'lobby' ? 'Waiting for the teacher' : player.phase === 'finished' ? 'Result sent' : 'Room closed'}
      </h2>
      <p className="mt-2">{player.alias} · {player.code}</p>
      <SettingsSummary settings={roomSettings(player.settings)} />
      {connectionLost && <p role="status" className="text-sm text-[#ffd2ba]">Reconnecting to the room…</p>}
      {player.result && <p>{player.result.won ? `${ARENA_MAPS[roomSettings(player.settings).map].bossName} cleared` : `Reached ${player.result.wave === 4 ? 'the boss' : `wave ${player.result.wave}`}`} · {player.result.defeated} defeated · {player.result.seconds}s</p>}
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
      {connectionLost && <p role="status" className="text-[#ffd2ba]">Retrying the saved room connection…</p>}
      <button className={arenaButton} disabled={busy}>{busy ? 'Joining…' : 'Join room'}</button>
    </form>
  );
}

function ClassRun({ active, ticket, settings, queue }: {
  active: boolean; ticket: string; settings: ClassSettings; queue: (result: ArenaResult) => void;
}) {
  const { map, length, questionSet } = settings;
  const options = useMemo(() => ({ map, length }), [map, length]);
  return <MonsterArena questions={CLASS_QUESTION_SETS[questionSet].questions} options={options}
    checkpointKey={ticket} autoStart allowReplay={false} suspended={!active} resultAction={(result) =>
      <QueueResult result={result} queue={queue} />
    } />;
}

function QueueResult({ result, queue }: { result: ArenaResult; queue: (result: ArenaResult) => void }) {
  const { won, wave, defeated, seconds } = result;
  useEffect(() => { queue({ won, wave, defeated, seconds }); }, [won, wave, defeated, seconds, queue]);
  return null;
}
