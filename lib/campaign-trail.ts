import type { Subject } from './questions';
import type { Bonus } from './campaign-turn';

export const startTile=22;
export const gate=2;
export type Trail = { missing:number[]; scout:number; medic:number; offset:number; rift:boolean };
export type Crossing = { path:number[]; time:number; crew:Bonus[] };

const regions:Record<Subject,[string,string,number[],number,number]> = {
  biology:['Canopy walk','The vines are pulling the walkways apart. Two voices call from the glasshouse.',[6,18],10,14],
  chemistry:['Cooling gantry','A valve blew. Two of the night crew are still above the furnace.',[8,16],5,19],
  physics:['Orbital tether','The station split in two. Two emergency suits are still transmitting.',[11,13],15,9],
  'maths-standard':['North span','The last train has stopped. Two signal operators are cut off.',[8,17],10,19],
  'maths-advanced':['Sea wall','A wall of ice is closing over the harbour. Two flares rise from the piers.',[7,16],5,14],
  'maths-ext1':['Falling steps','The stair is unravelling. Two climbers are still on the far side.',[6,13],15,4],
};

export function trail(subject:Subject,rift=false) {
  const [name,story,missing,scout,medic]=regions[subject];
  const offset=Object.keys(regions).indexOf(subject);
  return rift
    ? {name:'Rift · '+name,story,missing:[[6,18],[6,18],[5,18],[6,17],[7,18],[6,19]][offset],scout:9,medic:15,offset:offset+2,rift}
    : {name,story,missing,scout,medic,offset,rift};
}

export function depart():Crossing {
  return {path:[startTile],time:0,crew:[]};
}

// A wave moves one column after each step or wait. It strikes on landing.
// The rift adds a second wave moving against it, leaving the exit safe.
export function danger(map:Trail,time:number,tile:number) {
  if(tile===gate||tile===startTile)return false;
  const row=Math.floor(tile/5);
  const col=tile%5;
  const wave=(time+map.offset)%5;
  return col===wave || (map.rift && (col+row+wave)%5===0);
}

export function adjacent(a:number,b:number) {
  return Math.abs(a%5-b%5)+Math.abs(Math.floor(a/5)-Math.floor(b/5))===1;
}

export function step(map:Trail,state:Crossing,tile:number):Crossing|null {
  const current=state.path.at(-1)!;
  if(current===gate||!Number.isInteger(tile)||tile<0||tile>24||map.missing.includes(tile))return null;
  if(danger(map,state.time,tile)||tile===gate&&!state.crew.length)return null;
  if(tile===current)return {...state,time:state.time+1};
  if(!adjacent(tile,current)||state.path.includes(tile))return null;
  const crew=[...state.crew];
  if(tile===map.scout)crew.push('pierce');
  if(tile===map.medic)crew.push('ward');
  return {path:[...state.path,tile],time:state.time+1,crew};
}
