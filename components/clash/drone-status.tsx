import { DRONE_HP, DRONE_REWARD, type DroneRun, type Team } from '@/lib/clash/sim';
import s from './clash.module.css';

export function DroneStatus({ run, team, time }: { run: DroneRun | null; team?: Team; time: number }) {
  if (!run) return null;
  const north = run.lane === 'north';
  const destination = north ? 'North' : 'South';
  let title: string, detail: string;
  if (run.phase === 'ready') {
    title = 'Drone launch open';
    detail = team ? `Press E at either ${run.lane} corner console. Answer correctly to launch.`
      : `First correct answer at either ${run.lane} corner console launches a drone.`;
  } else if (run.phase === 'flight') {
    const owner = run.team === 'blue' ? 'Blue' : 'Orange';
    title = team ? (team === run.team ? 'Escort your drone' : 'Intercept their drone') : `${owner} drone airborne`;
    detail = `${destination} reactor · ${run.hp}/${DRONE_HP} hull · ${DRONE_REWARD} pts on arrival`;
  } else {
    const owner = run.team === 'blue' ? 'Blue' : 'Orange';
    title = run.phase === 'delivered' ? `${owner} drone delivered · +${DRONE_REWARD}` : `${owner} drone intercepted`;
    detail = `${north ? 'South' : 'North'} consoles open in ${Math.max(0, Math.ceil(run.until - time))}s`;
  }
  return <aside aria-label="Survey drone" className={s.droneStatus}><strong>{title}</strong><span>{detail}</span></aside>;
}
