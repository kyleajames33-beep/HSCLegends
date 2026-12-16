import s from './flight.module.css';

type Signal = 'hit' | 'miss' | 'boost';

export function airship(best: number) {
  return best >= 6 ? 'Comet' : best >= 3 ? 'Gold' : 'Swift';
}

// Distance tracks attempts. Hull upgrades use the best streak and never spend energy.
export default function Flight({ completed, total, best, signal }: {
  completed: number; total: number; best: number; signal?: Signal;
}) {
  const distance = completed / total;
  const sky = distance < .34 ? 'dawn' : distance < .67 ? 'sky' : 'night';
  const ship = airship(best).toLowerCase();
  return (
    <svg className={s.scene} viewBox="0 0 660 190" aria-hidden="true">
      <image key={sky} className={s.light} href={'/art/field/'+sky+'.webp'}
        width="660" height="190" preserveAspectRatio="xMidYMid slice"/>
      {sky === 'night' && <g className={s.stars} fill="#fff3ca">
        {[65,144,228,386,512,622].map((x,i) =>
          <path key={x} transform={'translate('+x+' '+(23+i*33%64)+')'} d="M0-8L1-1 6 0 1 1 0 8-1 1-6 0-1-1Z"/>)}
      </g>}
      <g className={s.course} style={{transform:'translate('+(98+461*distance)+'px,'+(93-24*Math.sin(Math.PI*distance))+'px)'}}>
        <g key={signal} className={signal ? s[signal] : s.glide}>
          <g className={s.wake} stroke={signal==='miss' ? '#ffd3a0' : '#f2ffff'} strokeLinecap="round" fill="none">
            <path d="M-55 -9H-131M-59 1H-177M-62 12H-107" strokeWidth="3" strokeDasharray="32 12"/>
          </g>
          {(signal==='hit' || signal==='boost') && (
            <g className={s.ring} fill="none" stroke={signal==='boost' ? '#ffd267' : '#8dfff3'} strokeWidth="5" opacity="0">
              <ellipse rx="32" ry="53"/><ellipse rx="38" ry="61" strokeWidth="2"/>
            </g>
          )}
          <image className={s.ship} href={'/art/field/'+ship+'.webp'} x="-84" y="-51" width="168" height="102"/>
        </g>
      </g>
    </svg>
  );
}
