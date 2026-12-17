'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import TabBar from '@/components/tab-bar';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/use-user';
import AcademyScene from '@/components/academy-scene';
import CardDialog from '@/components/card-dialog';
import CardArt from '@/components/card-art';
import CardTile from '@/components/card-tile';
import PackOpening from '@/components/pack-opening';
import {
  getCollection, openPack, sellDupe,
  RARITY, RARITY_ORDER, PACK_COST,
  type OwnedCard, type PullCard,
} from '@/lib/cards';

const SUBJECT_LABEL: Record<string, string> = {
  biology: 'Biology', chemistry: 'Chemistry', physics: 'Physics',
  'maths-standard': 'Maths Standard', 'maths-advanced': 'Maths Advanced', 'maths-ext1': 'Maths Ext 1',
};

export default function CollectionPage() {
  const { user, loading } = useUser();
  if (loading) return <Shell><p role="status">Loading…</p></Shell>;
  if (!user) {
    return (
      <Shell>
        <H>Collection</H>
        <AcademyScene scene="archive" />
        <p className="mt-2 text-inksoft">Open packs and collect Legend Cards. Sign in to start your collection.</p>
        <Link href="/login?next=/collection" className="lg-btn lg-btn-primary mt-6 px-5 py-3 text-center">Sign in</Link>
        <Home />
      </Shell>
    );
  }
  return <CollectionView key={user.id} />;
}

function CollectionView() {
  const sb = useMemo(() => createClient(), []);
  const [coins, setCoins] = useState<number | null>(null);
  const [cards, setCards] = useState<OwnedCard[]>([]);
  const [pull, setPull] = useState<PullCard | null>(null);
  const [selected, setSelected] = useState<OwnedCard | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const readCollection = useCallback(async () => {
    const [wallet, cards] = await Promise.all([sb.rpc('get_wallet'), getCollection(sb)]);
    if (wallet.error) throw new Error(wallet.error.message);
    return { coins: wallet.data?.coins ?? wallet.data?.[0]?.coins ?? 0, cards };
  }, [sb]);

  function apply({ coins, cards }: { coins: number; cards: OwnedCard[] }) {
    setCoins(coins);
    setCards(cards);
  }

  useEffect(() => {
    let active = true;
    readCollection().then(data => { if (active) apply(data); })
      .catch(e => { if (active) setErr(msg(e)); });
    return () => { active = false; };
  }, [readCollection]);

  async function buyPack() {
    if (busy || coins == null || coins < PACK_COST) return;
    setBusy(true); setErr('');
    try {
      const c = await openPack(sb);
      setPull(c);
    } catch (e) { setErr(msg(e)); } finally { setBusy(false); }
  }

  async function closePull() {
    setPull(null);
    setBusy(true);
    try { apply(await readCollection()); }
    catch (e) { setCoins(null); setErr(msg(e)); }
    finally { setBusy(false); }
  }

  async function sell(card: OwnedCard) {
    if (busy) return;
    setBusy(true); setErr('');
    try {
      const newBal = await sellDupe(sb, card.card_id);
      setCoins(newBal);
      setSelected(null);
      apply(await readCollection());
    } catch (e) { setErr(msg(e)); } finally { setBusy(false); }
  }

  // --- group cards by subject (null = Legends) for sectioned grid, with set-completion ---
  const groups = useMemo(() => {
    const map = new Map<string, OwnedCard[]>();
    for (const c of cards) {
      const key = c.subject ?? '__legends__';
      let arr = map.get(key);
      if (!arr) { arr = []; map.set(key, arr); }
      arr.push(c);
    }
    return Array.from(map.entries()).map(([key, list]) => ({
      key, list,
      have: list.filter((c) => c.count > 0).length,
      total: list.length,
    }));
  }, [cards]);

  const owned = cards.filter((c) => c.count > 0).length;

  return (
    <Shell>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <H>Collection</H>
        <span className="rounded-full bg-parchment-deep px-3 py-1 font-display font-bold text-ink tabular-nums">
          {coins ?? '—'} ✨
        </span>
      </div>
      <AcademyScene scene="archive" />
      <div className="mt-1">
        <div className="flex items-center justify-between text-sm text-inksoft">
          <span>{owned}/{cards.length} cards collected</span>
          <span className="tabular-nums font-semibold">{cards.length ? Math.floor((owned / cards.length) * 100) : 0}%</span>
        </div>
        <div className="mt-1.5 h-2 rounded-full bg-parchment-deep overflow-hidden">
          <div className="h-full bg-gold motion-safe:transition-[width]" style={{ width: `${cards.length ? (owned / cards.length) * 100 : 0}%` }} />
        </div>
      </div>

      {/* Open pack */}
      <button
        onClick={buyPack}
        disabled={busy || coins == null || coins < PACK_COST}
        className="lg-btn lg-btn-primary mt-5 w-full px-2 py-3 text-base sm:text-lg disabled:opacity-40"
      >
        {busy ? 'Updating…' : `Open Standard Pack · ${PACK_COST} ✨`}
      </button>
      {coins != null && coins < PACK_COST && (
        <p className="mt-2 text-center text-xs text-inksoft">Not enough Sparks — earn more by playing.</p>
      )}

      {/* Published-odds disclosure */}
      <p className="mt-3 text-center text-xs leading-relaxed text-inksoft">
        Drop rates:{' '}
        {RARITY_ORDER.map((r, i) => (
          <span key={r}>
            <span className="whitespace-nowrap font-semibold text-ink">{RARITY[r].label} {RARITY[r].odds}%</span>
            {i < RARITY_ORDER.length - 1 ? ' · ' : ''}
          </span>
        ))}
      </p>
      <p className="mt-1 text-center text-xs text-inksoft">
        Specimen cards never drop from packs. Earn them in{' '}
        <Link href="/specimens" className="font-semibold text-plum underline">Specimen Lab</Link>.
      </p>

      {err && !selected && <Err>{err}</Err>}

      {/* Sectioned grid */}
      <div className="mt-6 space-y-6">
        {groups.map(({ key, list, have, total }) => {
          const complete = total > 0 && have === total;
          const oneAway = total > 0 && have === total - 1;
          return (
          <section key={key}>
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-inksoft">
                {key === '__legends__' ? '👑 Legends' : (SUBJECT_LABEL[key] ?? key)}
              </h2>
              <span className={`shrink-0 text-xs font-bold tabular-nums ${complete ? 'text-amber-900' : oneAway ? 'text-rose-900' : 'text-inksoft'}`}>
                {complete ? '✅ COMPLETE' : oneAway ? `${have}/${total} · one to go!` : `${have}/${total}`}
              </span>
            </div>
            <div className="grid grid-cols-2 min-[365px]:grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
              {list.map((c) => (
                <CardTile
                  key={c.card_id}
                  card_id={c.card_id}
                  name={c.name}
                  rarity={c.rarity}
                  art_kind={c.art_kind}
                  art_ref={c.art_ref}
                  count={c.count}
                  onClick={c.count > 0 ? () => { setErr(''); setSelected(c); } : undefined}
                />
              ))}
            </div>
          </section>
          );
        })}
      </div>

      <Home />

      {/* Card detail / sell-dupe sheet */}
      {selected && (
        <CardDialog label={selected.name} onDismiss={() => setSelected(null)}>
          <div className="lg-card flex w-80 max-w-[84vw] flex-col items-center p-4 text-center">
            <div className="mb-2 flex w-full items-center justify-between">
              <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${RARITY[selected.rarity].chip}`}>
                {RARITY[selected.rarity].label}
              </span>
              <button onClick={() => setSelected(null)} className="min-h-11 rounded-xl bg-parchment px-3 font-bold text-plumdeep">
                Close
              </button>
            </div>
            <CardArt card={selected} size={152} />
            <h3 className="mt-3 text-xl font-extrabold wrap-anywhere">{selected.name}</h3>
            <p className="mt-1 text-sm italic text-inksoft">{selected.flavor}</p>
            <p className="mt-2 text-sm text-inksoft">Owned: ×{selected.count}</p>
            {selected.count > 1 && (
              <button onClick={() => sell(selected)} disabled={busy}
                className="lg-btn lg-btn-primary mt-4 w-full px-4 py-3 disabled:opacity-40">
                Sell dupe (+{RARITY[selected.rarity].dupe} ✨)
              </button>
            )}
            {err && <Err>{err}</Err>}
          </div>
        </CardDialog>
      )}

      {/* Pack reveal overlay */}
      {pull && <PackOpening card={pull} onClose={closePull} />}
    </Shell>
  );
}

const msg = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong.');
const Shell = ({ children }: { children: React.ReactNode }) => (
  <main className="flex flex-1 flex-col px-4 pt-6 pb-4 max-w-md md:max-w-5xl w-full mx-auto">{children}<TabBar active="cards" /></main>
);
const H = ({ children }: { children: React.ReactNode }) => <h1 className="text-2xl font-extrabold text-ink">{children}</h1>;
const Err = ({ children }: { children: React.ReactNode }) => <p role="alert" className="mt-3 text-red-800 text-sm">{children}</p>;
const Home = () => <Link href="/" className="mt-8 text-center text-sm text-inksoft underline">Home</Link>;
