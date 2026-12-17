export type Circuit='sun'|'moon';
export type Relay={mirrors:number[]; sun:number; moon:number; start:number; linked:number[]};

// Five columns, numbered from the top left. A set bit means a falling diagonal.
// Linked mirrors share a motor. The two exits lead to different battle builds.
export const levels:Relay[]=[
  {mirrors:[1,2,15,16],sun:0,moon:20,start:8,linked:[]},
  {mirrors:[4,5,7,15,18],sun:3,moon:23,start:3,linked:[]},
  {mirrors:[1,4,8,16,17,19],sun:0,moon:15,start:8,linked:[]},
  {mirrors:[7,8,11,16,17,18],sun:9,moon:14,start:53,linked:[11,17]},
  {mirrors:[4,13,17,18,23],sun:14,moon:24,start:22,linked:[]},
  {mirrors:[5,8,11,12,13,16,19],sun:9,moon:24,start:31,linked:[]},
  {mirrors:[6,8,10,11,16,17,18],sun:0,moon:20,start:69,linked:[6,11]},
  {mirrors:[0,3,4,6,7,8,23,24],sun:9,moon:20,start:179,linked:[8,23]},
  {mirrors:[0,2,3,9,16,18,20,21],sun:4,moon:23,start:190,linked:[9,16]},
  {mirrors:[1,4,6,7,9,14,15,16],sun:5,moon:20,start:85,linked:[6,15]},
];

export function rotate(level:Relay,mask:number,cell:number){
  if(!level.mirrors.includes(cell))return mask;
  const group=level.linked.includes(cell)?level.linked:[cell];
  return group.reduce((m,index)=>m^(1<<level.mirrors.indexOf(index)),mask);
}

export const source=22;
export const coord=(i:number)=>'ABCDE'[i%5]+(1+Math.floor(i/5));
export function trace(level:Relay,mask:number){
  let x=2,y=4,dx=0,dy=-1;
  const path=[source];
  let circuit:Circuit|undefined;
  // A reversible ray has at most 4 directional states per square.
  for(let i=0;i<100;i++){
    x+=dx; y+=dy;
    if(x<0||x>=5||y<0||y>=5)break;
    const cell=x+y*5;
    path.push(cell);
    if(cell===source)break;
    if(cell===level.sun||cell===level.moon){
      circuit=cell===level.sun?'sun':'moon';
      break;
    }
    const mirror=level.mirrors.indexOf(cell);
    if(mirror>=0)[dx,dy]=mask&(1<<mirror)?[dy,dx]:[-dy,-dx];
  }
  return {path,circuit,dx,dy};
}

// Breadth-first search over legal switches, including coupled motors.
// Give just one move and never mutate the puzzle on a hint.
export function hint(level:Relay,mask:number,goal:Circuit){
  if(trace(level,mask).circuit===goal)return;
  const queue=[{mask,first:-1}];
  const seen=new Set([mask]);
  for(const state of queue){
    const path=trace(level,state.mask).path;
    // Prefer the earliest lit mirror when multiple shortest routes exist.
    for(const cell of [...path,...level.mirrors]){
      const next=rotate(level,state.mask,cell);
      if(seen.has(next))continue;
      const first=state.first<0?cell:state.first;
      if(trace(level,next).circuit===goal)return first;
      seen.add(next);
      queue.push({mask:next,first});
    }
  }
}

export const circuits={
  sun:{name:'Sun',effect:'Core +9 power · Take 5 extra on core replies'},
  moon:{name:'Moon',effect:'Arm +6 power · Block 4 more on arm replies'},
};

type Episode={
  scene:string; title:string; outlets:[string,string]; opening:string; shift:string; ending:string;
  sun:string; moon:string;
};
export const biology:Episode[]=[
  {scene:'field/lagoon',title:'Below the nursery',outlets:['Floodlights','Airlock'],opening:'Kit’s lamp goes dark beneath the reef. The Monarch has wound its roots around the nursery pumps.',
    shift:'The glass flexes. A shadow folds across the reef.',ending:'The pumps kick in. Kit taps twice on the glass.',
    sun:'The floodlights reveal a second hatch.',moon:'The airlock opens. Kit swims through.'},
  {scene:'campus/noon',title:'The silent city',outlets:['Searchlight','Wells'],opening:'A root runs from the reef into the city water tower. Every fountain has stopped at once.',
    shift:'The tower tilts over the square. Mara waves the last families clear.',ending:'Water spills over the fountain steps.',
    sun:'A searchlight picks out the source in the hills.',moon:'Mara opens the public wells.'},
  {scene:'alpine/falls',title:'The last corridor',outlets:['Beacon','Lower gate'],opening:'The herd is trapped between a cliff and a wall of thorns. Kit needs the north pass open before dusk.',
    shift:'The thorns pull loose rock down the slope.',ending:'The herd slips through the pass.',
    sun:'The summit beacon guides the last calf home.',moon:'The lower gate opens a route for the smaller animals.'},
  {scene:'alpine/caldera',title:'After the fire',outlets:['Cargo lift','Fire doors'],opening:'Ash falls over the recovery plots. The Monarch is dragging the last seed crates towards the crater.',
    shift:'Hot stone breaks through the trail. The crates start sliding.',ending:'Mara catches the last crate at the lip.',
    sun:'A flare calls in the cargo lift.',moon:'The fire doors close around the seed store.'},
  {scene:'campaign/biology',title:'The last seed vault',outlets:['Grow lamps','Cold vault'],opening:'The Monarch has sealed the glasshouse. Inside, the last living seed bank is running out of air.',
    shift:'Roots split the glass. The Monarch draws power from the exposed roots.',ending:'Fresh air rushes in and the first green shoot uncurls.',
    sun:'The grow lamps reveal a silver leaf hidden in the canopy.',moon:'The cold vault unlocks. Kit finds a second seed collection.'},
  {scene:'campus/night',title:'The silver orchard',outlets:['Projector','Archive'],opening:'One tree in the archive has silver leaves. The Monarch cuts the power before Mara can read its family record.',
    shift:'Branches tear through the archive roof. Loose pages fill the sky.',ending:'Mara rescues the missing family record.',
    sun:'The projector reveals a tree on a distant island.',moon:'A sealed drawer opens. Inside is a ferry ticket.'},
  {scene:'heist/harbour',title:'The ferry at dusk',outlets:['Lighthouse','Launch'],opening:'The island clinic is waiting for supplies. A tangle of roots has welded the ferry to the wharf.',
    shift:'The tide turns. The mooring posts buckle under the hull.',ending:'The ferry clears the breakwater.',
    sun:'The lighthouse guides the ship straight to the clinic.',moon:'The rescue launch takes the night crew across.'},
  {scene:'tides/sunrise',title:'A city wakes',outlets:['Garden','Backup grid'],opening:'The hospital is on its last battery. Beneath the bridge, the Monarch grips the final power line.',
    shift:'The lights go out across the bay. One window still glows.',ending:'Power returns ward by ward. The city wakes to clear skies.',
    sun:'The rooftop garden opens under a hundred lamps.',moon:'The backup grid comes online. Mara finally goes home.'},
];
