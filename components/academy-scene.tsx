import styles from './academy-scene.module.css';

type Props = {
  scene: 'archive' | 'cup';
  celebrate?: boolean;
};

export default function AcademyScene({ scene, celebrate = false }: Props) {
  const archive = scene === 'archive';
  return (
    <svg viewBox="0 0 900 296" className={styles.scene} aria-hidden="true">
      <image href={'/art/academy/' + scene + '.webp'} width="900" height="296" />
      {archive ? (
        <g fill="#ffe8a0">
          {Array.from({ length: 24 }, (_, i) => (
            <circle key={i} className={styles.dust} cx={293 + i * 53 % 320} cy={223 + i * 11 % 42}
              r={2 + i % 3} style={{ animationDelay: i * .08 + 's' }} />
          ))}
        </g>
      ) : (
        <g key={String(celebrate)} fill="#fff1bf">
          {[70, 133, 176, 450, 724, 767, 830].map((x, i) => (
            <g transform={'translate(' + x + ' ' + [33,60,80,87,80,60,33][i] + ')'} key={x}>
              <path className={styles.glint} d="M0 -26 5 -5 25 0 5 5 0 26 -5 5 -25 0 -5 -5Z"
                style={{ animationDelay: i * .16 + 's' }} />
            </g>
          ))}
          {celebrate && Array.from({ length: 30 }, (_, i) => (
            <g key={i} transform={'translate(450 87) rotate(' + i * 12 + ')'}>
              <path d="M0 -23 4 -2 -4 -2Z" className={styles.ray} style={{ animationDelay: i % 3 * .12 + 's' }} />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
