// Each upgrade powers a different vessel. The first four levels fill the
// glass, with the exact level always available in the shop.
export default function LabReactor({ levels }: { levels: number[] }) {
  const colors = ['#56eece', '#ffca54', '#ff7e90', '#b3a2ff'];
  const names = ['Funding', 'Grant', 'Momentum', 'Auto-Lab'];
  return (
    <svg viewBox="0 0 120 72" className="w-28 max-w-[32%] self-center" role="img"
      aria-label={levels.map((level, i) => names[i] + ' level ' + level).join(', ')}>
      <path d="M14 36V12Q14 6 20 6H100Q106 6 106 12V36M45 6V31M75 6V31"
        stroke="#7298b8" strokeWidth="4" fill="none"/>
      <path d="M14 36V12Q14 6 20 6H100Q106 6 106 12V36M45 6V31M75 6V31"
        stroke="#bceefa" strokeWidth="1" fill="none"/>
      <rect x="1" y="57" width="118" height="13" rx="5" fill="#0b1b32" stroke="#577898"/>
      {levels.map((level, i) => {
        const fill = Math.min(4, level) * 8;
        return (
          <g key={i} transform={`translate(${i * 30} 0)`}>
            <rect x="5" y="16" width="20" height="41" rx="7" fill="#0a213d" stroke="#91dcee" strokeWidth="2"/>
            <rect x="8" y={54 - fill} width="14" height={fill} rx="4" fill={colors[i]} className="motion-safe:transition-all"/>
            {level > 0 && (
              <g key={level} className="lg-pop">
                <circle cx="12" cy={57 - fill} r="1.6" fill="white"/>
                <circle cx="18" cy={60 - fill} r="1" fill="white"/>
              </g>
            )}
            <path d="M10 24V40M19 28H24M19 34H24M19 40H24" stroke="white" strokeOpacity=".55" strokeLinecap="round" strokeWidth="2"/>
            <rect x="4" y="14" width="22" height="6" rx="3" fill="#7a9bb5"/>
            <rect x="4" y="54" width="22" height="6" rx="3" fill="#557490"/>
            <rect x="10" y="63" width="10" height="3" rx="1.5" fill={level ? colors[i] : '#486083'}/>
          </g>
        );
      })}
    </svg>
  );
}
