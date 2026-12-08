import type { Metadata } from 'next';
import Link from 'next/link';
import SoloArena from './solo-arena';

export const metadata: Metadata = { title: 'Monster Arena · HSC Legends' };

export default function MonsterArenaPage() {
  return (
    <main className="min-h-dvh bg-[#f7f2e5] bg-[radial-gradient(ellipse_at_top,#fff9dd,transparent_75%)] px-4 py-5 text-[#25364a] sm:px-8 sm:py-7">
      <div className="mx-auto max-w-[880px] sm:max-w-[min(880px,max(460px,calc((100dvh-320px)*1.4)))]">
        <Link href="/games" className="inline-flex min-h-11 items-center text-sm font-semibold text-[#395652] hover:text-[#24384e]">
          ← Play
        </Link>
        <div className="mb-4 mt-2">
          <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Monster Arena</h1>
          <p className="mt-1 text-sm text-[#486052] sm:text-base">Survive the lab arenas and train the creatures you discover.</p>
        </div>
        <SoloArena />
        <Link href="/monster-arena/classroom" className="mt-4 inline-flex min-h-11 items-center text-sm font-bold text-[#486052] underline">
          Host or join a classroom run
        </Link>
      </div>
    </main>
  );
}
