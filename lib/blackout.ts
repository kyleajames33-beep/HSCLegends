// Deterministic maps keep retries reproducible and avoid random server/client markup.
export const walls = [6,8,13,16,18];
export const jewels = [0,12,24];
export function adjacent(a:number,b:number,width=5) {
  return Math.abs(a%width-b%width)+Math.abs(Math.floor(a/width)-Math.floor(b/width))===1;
}
// Only one axis fires per step so every opening has a safe exit route.
export function laser(tile:number,turn:number) {
  return !walls.includes(tile) && tile!==4 && (turn%2 ? tile%5===(turn+2)%5 : Math.floor(tile/5)===(turn+3)%5);
}

export function cluster(board:number[], start:number) {
  const group = [start];
  for (const tile of group) {
    board.forEach((kind,i)=>{
      if (kind===board[start] && adjacent(tile,i) && !group.includes(i)) group.push(i);
    });
  }
  return group;
}
export function shuffled<T>(items:T[], seed:number) {
  const copy=items.slice();
  let value=seed+3761;
  for (let i=copy.length-1;i>0;i--) {
    value=value*16807%2147483647;
    const j=value%(i+1);
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}

export function lift(board:number[],group:number[],seed:number) {
  const fresh=shuffled(Array.from({length:28},(_,i)=>i%4),seed);
  const next=board.slice();
  for (let col=0;col<5;col++) {
    const keep=board.filter((_,i)=>i%5===col && !group.includes(i));
    for (let row=4;row>=0;row--) next[row*5+col]=keep.pop()??fresh.pop()!;
  }
  return next;
}

export const wind = ['Beam','Tail','Squall','Beam','Tail','Tail','Squall','Beam','Tail'] as const;
export const pilot = [5,7,2,5,6,6,2,4,5];
export function sail(turn:number, boost:number) {
  const gust=wind[turn];
  return [
    {name:'Trim',gain:gust==='Squall'?1:4,boost:Math.min(2,boost+1)},
    {name:'Fly',gain:gust==='Tail'?10:gust==='Beam'?6:0,boost:boost-1},
    {name:'Reef',gain:gust==='Squall'?5:2,boost},
  ];
}

export const labStart = {farm:2, pumps:1, stock:4, tanks:0, day:0};
export const builds = ['Harvest','Grow farm','Add pump'] as const;
export function produce(lab:typeof labStart,action:number) {
  const price=[0,2,4][action];
  if (lab.stock<price || lab.day>=9 || lab.tanks>=32) return null;
  const farm=lab.farm+Number(action===1);
  const pumps=lab.pumps+Number(action===2);
  const harvested=lab.stock-price+farm+(action===0?4:0);
  const made=Math.min(harvested,3*pumps);
  return {farm,pumps,stock:harvested-made,tanks:lab.tanks+made,day:lab.day+1};
}
