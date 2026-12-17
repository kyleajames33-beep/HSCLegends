import type { FighterId } from '@/components/player-fighter';
import type { Tactic, Talent } from './campaign-turn';
import type { Subject } from './questions';

export const talents={
  flare:{name:'Solar flare',effect:'+10 power through armour',goal:'Win after breaking armour.'},
  tide:{name:'Tide shield',effect:'Block up to 16 damage',goal:'Win after draining power.'},
  eclipse:{name:'Total eclipse',effect:'+8 power and block 10',goal:'Earn both skills, then beat the twin-form Nemesis.'},
} as const;
export const talentOrder=Object.keys(talents) as Talent[];
export type Legacy={skills:Talent[]; rival?:Tactic};
export const fresh:Legacy={skills:[]};

export function legacyKey(practice:boolean,subject:Subject,fighter:FighterId){
  return 'campaign.hero.v1.'+(practice?'practice.':'stage.')+subject+'.'+fighter;
}

export function readLegacy(key:string):Legacy{
  try {
    const raw=JSON.parse(localStorage.getItem(key)??'null');
    const skills=talentOrder.filter(id=>Array.isArray(raw?.skills)&&raw.skills.includes(id));
    const rival=raw?.rival==='breach'||raw?.rival==='drain'?raw.rival:undefined;
    return {skills,rival};
  } catch {return fresh;}
}

// Only winning exchanges with two distinct first-pass successes qualify.
// Never award from reviewing, replays, or a practice-to-stage transfer.
export function promote(prior:Legacy,win:boolean,correct:number,phase?:Tactic,twin=false):Legacy{
  if(!win||correct<2)return prior;
  const skills=new Set(prior.skills);
  if(phase)skills.add(phase==='breach'?'flare':'tide');
  if(twin&&prior.skills.includes('flare')&&prior.skills.includes('tide'))skills.add('eclipse');
  return {skills:talentOrder.filter(id=>skills.has(id)),rival:phase??prior.rival};
}

// Store only device-local map stamps. No answers, marks, question IDs or profile data.
export function readStamps(key:string):string[]{
  try {
    const data=JSON.parse(localStorage.getItem(key)??'[]');
    return Array.isArray(data)?data.filter(x=>typeof x==='string'):[];
  } catch {return [];}
}

export function stamp(key:string,id:string){
  const visits=new Set(readStamps(key));
  visits.add(id);
  localStorage.setItem(key,JSON.stringify([...visits]));
  return [...visits];
}
