import { createContext, useContext, type Dispatch, type SetStateAction } from 'react';
import type { Mode } from './missions';

// Only game pieces live here. An undo never rolls back a question or answer.
type Board = Record<string,unknown>;
export type Checkpoint = {
  board:Board; prior:Board|null; energy:number; seed:number; moves:number;
  rewind:boolean;
};
export const BoardContext=createContext<{
  board:Board; update:Dispatch<SetStateAction<Board>>;
}|null>(null);

export function usePiece<T>(field:string,initial:T):[T,(value:T)=>void] {
  const ctx=useContext(BoardContext);
  if (!ctx) throw Error('Missing mission board');
  const {board,update}=ctx;
  return [Object.hasOwn(board,field)?board[field] as T:initial,value=>update(before=>({...before,[field]:value}))];
}

type Slot = Mode|'school'|'rescue';
function key(mode:Slot,night:boolean) {
  return 'blackout.v1.'+(night?'night.':'day.')+mode;
}
export function checkpoint(mode:Slot,night:boolean):Checkpoint|null {
  try {
    const data=JSON.parse(sessionStorage.getItem(key(mode,night))??'null');
    if (data?.board && Number.isInteger(data.energy) && data.energy>=0 && data.energy<=8 && Number.isInteger(data.seed) && data.moves>0) return data;
  } catch { /* Sessions are optional. */ }
  return null;
}
export function save(mode:Slot,night:boolean,data:Checkpoint|null) {
  try {
    if (data) sessionStorage.setItem(key(mode,night),JSON.stringify(data));
    else sessionStorage.removeItem(key(mode,night));
  } catch { /* Storage unavailable. */ }
}
