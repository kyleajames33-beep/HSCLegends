import test from 'node:test';
import assert from 'node:assert/strict';
import { elements, textContent } from '../support/source-harness.mjs';
import { encounter } from '../support/battle-harness.mjs';

const deck = ['q2','q1'].map(id=>({id,stem:'Prompt '+id,options:['Alpha','Beta']}));
const direct = {
  id:'attempt', subject:'biology', stage:1, moduleCode:'module-5', fighter:'robot', deck,
  loadout:{weapon:'bow',path:'balance',mastered:false,talent:null},
};

test('issued Battle respects the dealt order, turn slots and one receipt per choice without legacy progress', async () => {
  const requests = [], legacy = [];
  const submit = async (key,input) => {
    requests.push([key, input.subject, input.moduleCode, input.turn, input.slot, input.id, input.choice]);
    return {correct: input.slot === 2};
  };
  const {render, button, attack, storage} = encounter({
    chapter:'Biology', issued:{...direct,submit}, exit:()=>{},
    record:()=>legacy.push('record'), win:()=>legacy.push('win'),
  });
  assert.match(textContent(render()), /Thunderhead|Dash slash → Arc volley/);
  assert.doesNotMatch(textContent(render()), /Chapter map|Armoury|Aim \+25%/);
  button('Recharge')();
  assert.match(textContent(render()), /Prompt q2/);
  button('Back to game')();
  button('Recharge')();
  const tap = button('Alpha');
  await Promise.all([tap(),tap()]);
  assert.match(textContent(render()), /Miss · No energy/);
  button('Continue')();
  assert.match(textContent(render()), /Prompt q1/);
  await button('Beta')();
  button('Return to game')();
  assert.equal(elements(render()).find(x=>x.type==='Energy').props.value, 3);
  button('Supernova')();
  attack();
  button('Next turn')();
  button('Recharge')();
  assert.match(textContent(render()), /Repeat.*Prompt q2/);
  await button('Alpha')();
  button('Continue')();
  await button('Beta')();
  button('Return to game')();
  assert.deepEqual(requests, [
    ['attempt','biology','module-5',1,1,'q2',0], ['attempt','biology','module-5',1,2,'q1',1],
    ['attempt','biology','module-5',2,1,'q2',0], ['attempt','biology','module-5',2,2,'q1',1],
  ]);
  assert.deepEqual(legacy, []);
  assert.deepEqual(storage, []);
});

test('practice still grades the local card and records its first answer', async () => {
  const calls = [];
  const cards = deck.map(card=>({...card,correct_index:0,explanation:'Local answer'}));
  const {render,button} = encounter({
    boss:{subject:'biology',stage:1,max_hp:100}, chapter:'Biology',moduleCode:'module-5',
    fighter:'robot',deck:cards,practice:true,record:(card,correct)=>calls.push([card.id,correct]),
  });
  button('Enter battle directly')();
  button('Recharge')();
  await button('Alpha')();
  assert.match(textContent(render()), /Correct.*Local answer/);
  assert.deepEqual(calls, [['q2',true]]);
});

test('an issued victory offers no local reward or legacy save, including after replay', async () => {
  const legacy = [];
  const {render,button,attack,storage} = encounter({
    chapter:'Biology', issued:{...direct,submit:async()=>({correct:true})},
    record:()=>legacy.push('record'), win:()=>legacy.push('win'), rewards:'Legacy reward',
  });
  for (let i=0; i<5; i++) {
    button('Recharge')();
    await button('Alpha')();
    button('Continue')();
    await button('Alpha')();
    button('Return to game')();
    button('Arc volley')();
    attack();
    if (textContent(render()).includes('Victory')) break;
    button('Next turn')();
  }
  assert.match(textContent(render()), /Victory/);
  button('Replay')();
  button('Skip animation')();
  button('Results')();
  assert.match(textContent(render()), /Mission complete.*No progress saved/);
  assert.doesNotMatch(textContent(render()), /Legacy reward|unlocked|mastered|Chapter map/);
  assert.deepEqual(legacy, []);
  assert.deepEqual(storage, []);
});
