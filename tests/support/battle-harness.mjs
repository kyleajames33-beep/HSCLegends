import assert from 'node:assert/strict';
import { elements, loadSourceModule, textContent } from './source-harness.mjs';
import { mountRecharge } from './recharge-harness.mjs';

// Render Battle and its real Recharge sheet. Model a skipped animation and
// accept the unmodified counterattack, without running browser timers or art.
export function encounter(props) {
  let cursor, pending, sheet;
  const slots = [], storage = [];
  const localStorage = {
    getItem(key) { storage.push(['read',key]); return null; },
    setItem(key) { storage.push(['write',key]); },
  };
  const react = {
    useState(initial) {
      const i = cursor++;
      if (!(i in slots)) slots[i] = initial;
      return [slots[i], value => { slots[i] = typeof value === 'function' ? value(slots[i]) : value; }];
    },
    useRef(value) { return slots[cursor++] ??= { current:value }; },
    useMemo(fn) { return fn(); },
    useEffect(fn, deps) {
      const i = cursor++;
      if (!slots[i] || deps.some((v,j) => v !== slots[i][j])) {
        slots[i] = deps;
        pending.push(fn);
      }
    },
  };
  const jsx = (type, props, key) => ({type, props, key});
  const gear = loadSourceModule('lib/campaign-gear.ts', {}, {localStorage});
  const turns = loadSourceModule('lib/campaign-turn.ts', {
    './campaign-practice':loadSourceModule('lib/campaign-practice.ts'), './campaign-gear':gear,
  });
  const { default:Battle } = loadSourceModule('app/campaign/battle.tsx', {
    react, 'react/jsx-runtime':{jsx,jsxs:jsx,Fragment:'fragment'}, 'lucide-react':{},
    '@/components/campaign-landscape':{}, '@/components/player-fighter':{}, '@/components/boss-art':{},
    '@/components/game-screen':{Recharge:'Recharge',Energy:'Energy'},
    '@/lib/boss-lore':{bossLore:()=>({name:'Boss'})},
    '@/lib/campaign-route':{
      lessonStops:() => [{start:0, count:2, label:'Practice', stamp:'practice'}],
      routeFrom:cards => { assert.ok(!props.issued); return cards; },
    },
    '@/lib/campaign-relay':{levels:[],biology:[]},
    '@/lib/campaign-turn':turns, '@/lib/campaign-gear':gear,
    '@/lib/campaign-legacy':loadSourceModule('lib/campaign-legacy.ts',{}, {localStorage}),
    './battle.module.css':{default:{}}, './journey':{}, './training':{}, './relay':{},
    './armoury':{}, './crossing':{}, './defence':{default:'Defence'},
    './use-cues':{useCues:()=>({play(){}})},
  }, {localStorage,window:{matchMedia:()=>({matches:true})}});
  const root = Battle(props);
  function render() {
    cursor = 0;
    pending = [];
    const tree = root.type(root.props);
    for (const effect of pending) effect();
    const charge = elements(tree).find(x => x.type === 'Recharge');
    if (charge) {
      sheet ??= mountRecharge(charge.props);
      return sheet.render(charge.props);
    }
    sheet?.unmount();
    sheet = undefined;
    return tree;
  }
  function button(label) {
    const target = elements(render()).find(x => x.type === 'button' && textContent(x).includes(label));
    assert.ok(target && !target.props.disabled, label);
    return target.props.onClick;
  }
  function attack() {
    button('Use ')();
    button('Skip animation')();
    const next = render();
    if (next.type === 'Defence') next.props.done(next.props.exchange);
  }
  return { render, button, attack, storage };
}
