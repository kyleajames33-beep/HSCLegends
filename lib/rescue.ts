export const routeBeacons = [
  {alt:50,storm:77},{alt:31,storm:57},{alt:62,storm:31},{alt:43,storm:71},
  {alt:22,storm:45},{alt:54,storm:24},{alt:79,storm:54},{alt:45,storm:75},
  {alt:69,storm:32},{alt:40,storm:67},{alt:24,storm:49},{alt:56,storm:26},
];
export const schoolBeacons = [
  {alt:50,storm:80},{alt:24,storm:55},{alt:65,storm:25},
  {alt:38,storm:69},{alt:75,storm:40},{alt:45,storm:76},
];
export const schoolCues = [
  'Hold level. Press Fly to cross the first ring.',
  'Climb to 24. Drag up or use the arrows, then fly.',
  'Dive to 65. Keep steering after this gate.',
  'Climb to 38. Leave the mine below you.',
  'Recharge if empty. Dive to 75 over the bay.',
  'Last turn. Climb to 45 to lead your wingmate in.',
];
export type FlightLog={leg:number;collected:number;hull:number;height:number;radio:string};
export const base:FlightLog={leg:0,collected:0,hull:3,height:50,radio:'Tower here. Steer through gold rings and keep clear of red mines.'};

export function advance(log:FlightLog,height:number,school=false):FlightLog {
  const {alt,storm}=(school?schoolBeacons:routeBeacons)[log.leg];
  const pickup=Math.abs(height-alt)<=10;
  const hit=Math.abs(height-storm)<=11;
  const leg=log.leg+1;
  const radio=school?(hit?'Hull hit.':pickup?'Ring secured.':'Ring missed.') : hit?'Hull hit. Climb or dive away from the next mine.':!pickup?'Missed that beacon. Keep flying.':
    leg===4?'“Visual on your lights. Take us over the ridge.”':
    leg===8?'“There’s the bridge. We’re almost home.”':
    log.collected===7?'All eight pilots linked. Get them to the harbour.':'Beacon recovered. Stay on the gold trail.';
  return {leg,height,collected:log.collected+Number(pickup),hull:log.hull-Number(hit),radio};
}

// Semi-implicit damped pursuit. Bound dt after a stalled frame or background tab.
export function fly(y:number,speed:number,aim:number,elapsed:number) {
  const dt=Math.max(0,Math.min(elapsed,.05));
  const velocity=speed+((aim-y)*40-speed*11)*dt;
  const height=Math.min(90,Math.max(10,y+velocity*dt));
  return {height,velocity,dt};
}
