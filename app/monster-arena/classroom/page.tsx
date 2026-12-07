import Link from 'next/link';
import Classroom from './classroom';

export const metadata = { title: 'Monster Arena Classroom · HSC Legends' };

export default function ClassroomPage() {
  return (
    <main className="min-h-dvh bg-[#0b171d] px-4 py-5 text-[#e3f5ef] sm:px-8">
      <div className="mx-auto max-w-[880px] sm:max-w-[min(880px,max(500px,calc((100dvh-288px)*1.4)))]">
        <Link href="/monster-arena" className="inline-flex min-h-11 items-center text-sm font-bold text-[#aacec2]">← Monster Arena</Link>
        <h1 className="mb-4 font-display text-3xl font-extrabold sm:text-4xl">Classroom Arena</h1>
        <Classroom />
      </div>
    </main>
  );
}
