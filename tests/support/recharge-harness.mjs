import { loadSourceModule } from './source-harness.mjs';

// Execute Recharge and AnswerTile with the same hook slots across renders.
// Only model the keyed sheet lifecycle, not native dialog focus or the DOM.
export function mountRecharge(initialProps) {
  let slots = [], cursor = 0, key, cleanup;
  const react = {
    useState(value) {
      const i = cursor++;
      if (!(i in slots)) slots[i] = value;
      return [slots[i], next => { slots[i] = next; }];
    },
    useRef(value) {
      const i = cursor++;
      return slots[i] ??= { current:value };
    },
    useLayoutEffect(effect) { cleanup ??= effect(); },
  };
  const jsx = (type, props, key) => ({type, props, key});
  const dependencies = {
    react,
    'react/jsx-runtime': { jsx, jsxs:jsx, Fragment:'fragment' },
    'lucide-react': {},
    './game-screen.module.css': { default:{} },
    './math-text': { default:({text}) => text },
  };
  const { Recharge } = loadSourceModule('components/game-screen.tsx', {
    ...dependencies, './answer-tile':loadSourceModule('components/answer-tile.tsx', dependencies),
  });
  let props = initialProps;
  return {
    render(next = props) {
      props = next;
      const sheet = Recharge(props);
      if (key !== sheet.key) {
        cleanup?.();
        cleanup = undefined;
        slots = [];
        key = sheet.key;
      }
      cursor = 0;
      return sheet.type(sheet.props);
    },
    unmount() { cleanup?.(); },
  };
}
