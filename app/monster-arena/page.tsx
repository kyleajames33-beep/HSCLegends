import type { Metadata } from 'next';
import Link from 'next/link';
import SoloArena from './solo-arena';

export const metadata: Metadata = { title: 'Monster Arena · HSC Legends' };

export default function MonsterArenaPage() {
  return (
    <main className="min-h-dvh bg-[#0b171d] px-4 py-5 text-[#e3f5ef] sm:px-8 sm:py-7">
      <div className="mx-auto max-w-[880px] sm:max-w-[min(880px,max(500px,calc((100dvh-288px)*1.4)))]">
        <Link href="/games" className="inline-flex min-h-11 items-center text-sm font-semibold text-[#9ec7b9] hover:text-white">
          ← Play
        </Link>
        <div className="mb-4 mt-2">
          <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Monster Arena</h1>
          <p className="mt-1 text-sm text-[#aacec2] sm:text-base">Survive the microscope colony and train the creatures you discover.</p>
        </div>
        <SoloArena />
        <Link href="/monster-arena/classroom" className="mt-4 inline-flex min-h-11 items-center text-sm font-bold text-[#aacec2] underline">
          Host or join a classroom run
        </Link>
      </div>
    </main>
  );
}
