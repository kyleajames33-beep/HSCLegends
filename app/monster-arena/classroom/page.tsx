import Link from 'next/link';
import Classroom from './classroom';

export const metadata = { title: 'Monster Arena Classroom · HSC Legends' };

export default async function ClassroomPage({ searchParams }: { searchParams: Promise<{ code?: string | string[] }> }) {
  const { code } = await searchParams;
  const initialCode = typeof code === 'string' && /^[0-9a-f]{8}$/i.test(code) ? code.toUpperCase() : '';
  return (
    <main className="min-h-dvh bg-[#0b171d] px-4 py-5 text-[#e3f5ef] sm:px-8">
      <div className="mx-auto max-w-[880px] sm:max-w-[min(880px,max(460px,calc((100dvh-320px)*1.4)))]">
        <Link href="/monster-arena" className="inline-flex min-h-11 items-center text-sm font-bold text-[#aacec2]">← Monster Arena</Link>
        <h1 className="mb-4 font-display text-3xl font-extrabold sm:text-4xl">Classroom Arena</h1>
        <Classroom initialCode={initialCode} />
      </div>
    </main>
  );
}
