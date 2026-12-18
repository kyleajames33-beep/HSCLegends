import test from 'node:test';
import assert from 'node:assert/strict';
import { elements, textContent } from '../support/source-harness.mjs';
import { mountRecharge } from '../support/recharge-harness.mjs';

const card = { id:'q1', stem:'Choose one', options:['Alpha', 'Beta'] };
function setup(submit) {
  const events = [];
  const props = {
    cards:[card], index:0, gain:1, last:false, second:false, title:'Topic',
    onAnswer:(right, pick) => events.push(['answer', right, pick]),
    onClose:(answered, more) => events.push(['close', answered, more]),
    issued: {
      attemptId:'deal', moduleCode:'module-5', subject:'biology', turn:2, submit,
      onLeave:() => events.push(['leave']),
    },
  };
  const sheet = mountRecharge(props);
  const buttons = () => elements(sheet.render()).filter(x => x.type === 'button');
  const click = label => buttons().find(x => textContent(x).includes(label)).props.onClick;
  return { props, events, sheet, click, buttons };
}

test('issued answers wait for feedback, ignore duplicate taps and report a single result', async () => {
  let release;
  const calls = [];
  const {sheet, click, events} = setup((key, body) => {
    calls.push([key, body]);
    return new Promise(resolve => { release = resolve; });
  });
  const a = click('Alpha'), b = click('Beta');
  const saving = a();
  await b();
  assert.match(textContent(sheet.render()), /Checking your answer/);
  assert.deepEqual(events, []);
  release({correct:true});
  await saving;
  await a();
  assert.deepEqual(JSON.parse(JSON.stringify(calls)), [['deal', {
    subject:'biology', moduleCode:'module-5', turn:2, slot:1, id:'q1', choice:0,
  }]]);
  const result = textContent(sheet.render());
  assert.match(result, /Correct · \+1 energy/);
  assert.doesNotMatch(result, /Answer ·|Beta/);
  const close = click('Continue');
  close(); close();
  assert.deepEqual(events, [['answer', true, 0], ['close', true, true]]);
});

test('a missing or mistyped receipt only retries the same second pick', async () => {
  const requests = [];
  const {sheet, props, click, buttons, events} = setup(async (key, input) => {
    requests.push([key,input]);
    if (requests.length === 1) throw new Error('lost reply');
    if (requests.length === 2) return {correct:'false'};
    return {correct:false};
  });
  sheet.render({...props, index:1, second:true, last:true});
  await click('Beta')();
  assert.equal(buttons().length, 2);
  await click('Retry answer')();
  assert.deepEqual(events, []);
  await click('Retry answer')();
  assert.equal(requests.length, 3);
  assert.deepEqual(requests, Array(3).fill(requests[0]));
  assert.equal(requests[0][1].slot, 2);
  assert.equal(requests[0][1].choice, 1);
  assert.match(textContent(sheet.render()), /Miss · No energyYour choice · Beta/);
  assert.doesNotMatch(textContent(sheet.render()), /Alpha|Answer ·/);
  click('Return to game')();
  assert.deepEqual(events, [['answer', false, 1], ['close', true, false]]);
});

test('leaving, replacing or unmounting an issued battle retires pending feedback', async () => {
  for (const mode of ['escape','replace','unmount']) {
    let release;
    const {sheet, props, click, events} = setup(() => new Promise(resolve => { release = resolve; }));
    const oldClick = click('Alpha');
    const pending = oldClick();
    if (mode === 'escape') sheet.render().props.onCancel({preventDefault() {}});
    if (mode === 'replace') sheet.render({...props, issued:{...props.issued, attemptId:'next'}});
    if (mode === 'unmount') sheet.unmount();
    release({correct:true});
    await pending;
    await oldClick();
    assert.deepEqual(events, mode === 'escape' ? [['leave']] : []);
  }
});

test('local cards still explain the correct answer and cancellation uses no slot', async () => {
  const {sheet, props, click, events} = setup();
  const local = {...props, issued:undefined, cards:[{...card,correct_index:1,explanation:'Because.'}]};
  sheet.render(local);
  click('Back to game')();
  sheet.render({...local,index:1});
  await click('Alpha')();
  assert.match(textContent(sheet.render()), /Answer · BetaBecause\./);
  click('Back to game')();
  assert.deepEqual(events, [['close', false, false], ['answer', false, 0], ['close', true, false]]);
});
