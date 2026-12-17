import { memo } from 'react';
import type { Subject } from '@/lib/questions';
import styles from './campaign-landscape.module.css';

const accents: Record<Subject, string> = {
  biology: '#a3ffbc',
  chemistry: '#ff9951',
  physics: '#ffc0fd',
  'maths-standard': '#ffd590',
  'maths-advanced': '#a8f8ff',
  'maths-ext1': '#ffbf66',
};

// Isolate scenery from the question timer. Particle paths are deterministic
// so opening the map never changes a scene on hydration.
export default memo(function CampaignLandscape({ subject, scene }: { subject: Subject; scene?: string }) {
  return (
    <div aria-hidden className={styles.scene} data-world={subject}
      style={{ backgroundImage: `url(/art/${scene??'campaign/'+subject}.webp)`, color: accents[subject] }}>
      <div className={styles.motes}>
        {Array.from({ length: 18 }, (_, i) => <i key={i} style={{
          left: (i*29%99)+'%', bottom: (i*13%70)+'%', animationDelay: (i%7)*.19+'s',
        }}/>)}
      </div>
    </div>
  );
});
