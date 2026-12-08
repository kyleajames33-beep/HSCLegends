import type { SupabaseClient } from '@supabase/supabase-js';
import type { CLASS_QUESTION_SETS } from '@/lib/monster-roster';
import type { ClassroomMap, RunLength } from './game';
import type { ArenaResult } from './monster-arena';

export type ClassSettings = { map: ClassroomMap; length: RunLength; questionSet: keyof typeof CLASS_QUESTION_SETS };
export const DEFAULT_CLASS_SETTINGS: ClassSettings = { map: 'microscope', length: 'full', questionSet: 'reproduction' };

export function roomSettings(value?: ClassSettings): ClassSettings {
  return value ?? DEFAULT_CLASS_SETTINGS;
}

export type PlayerStatus = {
  alias: string;
  code: string;
  phase: 'lobby' | 'playing' | 'finished' | 'closed';
  result: ArenaResult | null;
  settings?: ClassSettings;
};

type Score = { alias: string; cleared: boolean | null; wave: number | null; defeated: number | null; seconds: number | null };
export type HostStatus = { code: string; started: boolean; players: Score[]; settings?: ClassSettings };
export type HostAction = 'create' | 'start' | 'read' | 'close';

export function hostRoom(client: SupabaseClient, action: HostAction) {
  return rpc<HostStatus | null>(client, 'monster_class_host', { p_action: action });
}

export function setupRoom(client: SupabaseClient, code: string | null, settings: ClassSettings) {
  // Default rooms also work against installations waiting for the settings migration.
  if (code === null && settings.map === 'microscope' && settings.length === 'full' && settings.questionSet === 'reproduction') {
    return hostRoom(client, 'create');
  }
  return rpc<HostStatus>(client, 'monster_class_setup', {
    p_code: code, p_question_set: settings.questionSet, p_map: settings.map, p_length: settings.length,
  });
}

export function joinRoom(client: SupabaseClient, code: string, alias: string, ticket: string) {
  return rpc<PlayerStatus>(client, 'monster_class_join', { p_code: code, p_alias: alias, p_ticket: ticket });
}

export function readRoom(client: SupabaseClient, ticket: string) {
  return rpc<PlayerStatus | null>(client, 'monster_class_status', { p_ticket: ticket });
}

export function sendResult(client: SupabaseClient, ticket: string, result: ArenaResult) {
  return rpc<PlayerStatus>(client, 'monster_class_finish', {
    p_ticket: ticket, p_won: result.won, p_wave: result.wave,
    p_defeated: result.defeated, p_seconds: result.seconds,
  });
}

async function rpc<T>(client: SupabaseClient, name: string, args: Record<string, unknown>): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const { data, error } = await client.rpc(name, args).abortSignal(controller.signal);
    if (error) throw new Error(error.message);
    return data as T;
  } finally {
    clearTimeout(timer);
  }
}
