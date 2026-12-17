import { notFound } from 'next/navigation';
import Arcade from '../arcade';
import { isMode, route } from '../missions';

export function generateStaticParams() {
  return route.map(mode => ({mode}));
}

export default async function Mission({params}:{params:Promise<{mode:string}>}) {
  const { mode } = await params;
  if (!isMode(mode)) notFound();
  return <Arcade key={mode} mode={mode}/>;
}
