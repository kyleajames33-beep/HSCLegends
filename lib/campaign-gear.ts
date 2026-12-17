import type { Skill, Target } from './campaign-turn';
import type { Subject } from './questions';

export const arsenal={
  sabre:{name:'Sun sabre',technique:'Crosscut',prepare:'Strike the arm',finish:'Dash slash',power:8,exposure:0},
  bow:{name:'Storm bow',technique:'Thunderhead',prepare:'Dash slash',finish:'Arc volley',power:12,exposure:4},
  hammer:{name:'Forge hammer',technique:'Fault line',prepare:'Brace',finish:'Dash slash',power:18,exposure:0},
} as const;
export type Weapon=keyof typeof arsenal;
export const weapons=Object.keys(arsenal) as Weapon[];
export const paths={
  balance:{name:'Balance',power:0,exposure:0},
  fury:{name:'Fury',power:6,exposure:6},
  shelter:{name:'Shelter',power:-4,exposure:-8},
};
export type Path=keyof typeof paths;
export type Loadout={weapon:Weapon; path:Path};
export type GearState=Loadout & {primed:boolean; landed:boolean};
export const standard:Loadout={weapon:'sabre',path:'balance'};

export function modifiers({weapon,path}:Loadout){
  return {
    power:arsenal[weapon].power+paths[path].power,
    exposure:arsenal[weapon].exposure+paths[path].exposure,
  };
}

// A setup lasts for the next committed turn. Recharging, aiming, undoing a
// trail move or replaying an exchange cannot advance or consume a combo.
export function technique(gear:GearState,skill:Skill,target:Target){
  const {weapon,path}=gear;
  const triggered=gear.primed&&target==='core'&&skill===(weapon==='bow'?'volley':'slash');
  const primed=weapon==='bow'?skill==='slash':weapon==='hammer'?skill==='guard':skill!=='guard'&&target==='arm';
  return {
    triggered,
    ...(triggered?modifiers(gear):{power:0,exposure:0}),
    next:{weapon,path,primed,landed:gear.landed||triggered},
  };
}

export function earned(gear:GearState|undefined,firstPassCorrect:number,won:boolean) {
  return !!gear?.landed && won && firstPassCorrect>=2;
}

export function armouryKey(subject:Subject,practice:boolean){
  return 'campaign.gear.v1.'+(practice?'practice.':'stage.')+subject;
}

export function readGear(key:string){
  const mastered:Weapon[]=[];
  let choice:Loadout=standard;
  try {
    for(const weapon of weapons){
      if(localStorage.getItem(key+'.'+weapon)==='1')mastered.push(weapon);
    }
    const value=JSON.parse(localStorage.getItem(key)??'null');
    if(value&&weapons.includes(value.weapon)){
      const valid=mastered.includes(value.weapon)&&typeof value.path==='string'&&Object.hasOwn(paths,value.path);
      choice={weapon:value.weapon,path:valid?value.path:'balance'};
    }
  } catch { /* Device storage is optional. */ }
  return {choice,mastered};
}
