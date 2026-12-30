// Exercise the real controller with a browser/audio test double. No API calls.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import ts from 'typescript';
import { forSpeech } from '../src/lib/speech-text.ts';

const source = await readFile('src/lib/speech.ts','utf8');
const compiled = ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
let fetchCount = 0;
let systemVoiceCalls = 0;
let fetchImpl = async () => new Response(new Blob(['mock mp3'],{type:'audio/mpeg'}),{headers:{'content-type':'audio/mpeg'}});
let playError = null;
const audios = [];
const revoked = [];
class MockAudio {
  constructor(src) { this.src=src; this.paused=false; audios.push(this); }
  play() { if(playError) return Promise.reject(playError); this.onplaying?.(); return Promise.resolve(); }
  pause() { this.paused=true; }
}
const exports = {};
vm.runInNewContext(compiled,{
  exports,
  require: name => { assert.equal(name,'@/lib/speech-text'); return {forSpeech}; },
  window:{setTimeout,clearTimeout,speechSynthesis:{speak(){systemVoiceCalls++;}}},
  Audio:MockAudio,
  URL:{createObjectURL:()=>`blob:clip-${fetchCount}`,revokeObjectURL:url=>revoked.push(url)},
  fetch:(...args)=>{fetchCount++; return fetchImpl(...args);},
  AbortController, Error, Set, Map,
});
const settle=()=>new Promise(resolve=>setImmediate(resolve));
const player=exports;
function waitStatus(expected) {
  if (player.speechState().status === expected) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { unsubscribe(); reject(new Error(`Expected ${expected}, got ${player.speechState().status}`)); }, 1500);
    const unsubscribe = player.subscribe(() => {
      if (player.speechState().status === expected) { clearTimeout(timer); unsubscribe(); resolve(); }
    });
  });
}
player.speak('recorded','Hello','/audio/lessons/test.mp3');
assert.equal(fetchCount,0,'Recorded clips must not invoke billed synthesis');
assert.equal(audios.at(-1).src,'/audio/lessons/test.mp3');
assert.equal(player.speechState().status,'playing');
const oldEnded=audios.at(-1).onended;
player.speak('recorded','New','/audio/lessons/new.mp3');
oldEnded();
assert.equal(player.speechState().status,'playing','A stale end event must not stop a newer clip with the same ID');
player.stop();
assert.equal(audios.at(-1).paused,true);
assert.equal(player.speakingId(),null);

fetchImpl=async()=>new Response('Unavailable',{status:503});
player.speak('network','Please read this');
await settle();
assert.equal(player.speechState().status,'error','Synthesis failures must show a retry state');
assert.equal(systemVoiceCalls,0,'Never fall back to system speech');
fetchImpl=async()=>new Response(new Blob(['mock mp3'],{type:'audio/mpeg'}),{headers:{'content-type':'audio/mpeg'}});
player.retrySpeech();
await waitStatus('playing');
assert.equal(player.speechState().status,'playing');
const fetched=fetchCount;
player.speak('replay','Please read this');
await settle();
assert.equal(fetchCount,fetched,'Replay uses the audio cache');
audios.at(-1).onerror();
assert.equal(player.speechState().status,'error');
assert.ok(revoked.length,'A broken dynamic clip must be removed from the cache');

let resolveFetch;
let pendingSignal;
fetchImpl=(_url,options)=>{pendingSignal=options.signal;return new Promise(resolve=>{resolveFetch=resolve;});};
player.speak('slow','Slow text');
player.speak('fast','Already recorded','/audio/lessons/fast.mp3');
assert.equal(pendingSignal.aborted,true,'Switching clips cancels the old synthesis request');
const countBefore=audios.length;
resolveFetch(new Response(new Blob(['stale'],{type:'audio/mpeg'}),{headers:{'content-type':'audio/mpeg'}}));
await settle();
assert.equal(audios.length,countBefore,'A stale response must not start audio');
assert.equal(player.speakingId(),'fast');

playError=new Error('blocked'); playError.name='NotAllowedError';
player.speak('blocked','Tap to read','/audio/lessons/blocked.mp3');
await settle();
assert.equal(player.speechState().status,'error');
assert.match(player.speechState().message,/Tap Retry/);
playError=null;
player.retrySpeech();
await waitStatus('playing');
assert.equal(player.speechState().status,'playing');
assert.equal(systemVoiceCalls,0);
player.stop();

// Several clips in a row, as a Pre-K question and its spoken answers use.
fetchImpl=async()=>new Response(new Blob(['mock mp3'],{type:'audio/mpeg'}),{headers:{'content-type':'audio/mpeg'}});
const heard=[];
player.speakInTurn('turn',['Which one rhymes?','Hat.','Dog.'],part=>heard.push(part));
await waitStatus('playing');
audios.at(-1).onended(); await settle(); audios.at(-1).onended(); await settle();
assert.equal(heard.join(),'0,1,2','Each clip is announced as it starts');
assert.equal(player.speechState().status,'playing');
audios.at(-1).onended();
assert.equal(player.speechState().status,'idle');
assert.equal(audios.length,1,'One audio element is reused, so an iPad keeps it unlocked');
assert.equal(forSpeech('3 × 4 = 12'), '3 times 4 equals 12');
assert.equal(forSpeech('7 ___ 17'), '7 blank 17');
assert.equal(forSpeech('1/2 ≠ 1/3'), '1 over 2 is not equal to 1 over 3');
// Shortened units must reach the voice as whole words.
for (const [written, said] of [
  ['A rectangle is 6 cm by 10 cm. What is its perimeter?', 'A rectangle is 6 centimeters by 10 centimeters. What is its perimeter?'],
  ['In the sun: Time to melt, 15 min. In the shade: Time to melt, 1 min.', 'In the sun: Time to melt, 15 minutes. In the shade: Time to melt, 1 minute.'],
  ['A, 63 sq cm. B, 1 sq cm. C, 24 cubic cm. D, 5 × 5 = 25 square cm', 'A, 63 square centimeters. B, 1 square centimeter. C, 24 cubic centimeters. D, 5 times 5 equals 25 square centimeters'],
  ['May: Rain, 3 in. June: Rain, 7 in.', 'May: Rain, 3 inches. June: Rain, 7 inches.'],
  ['What is the value of the 1 in 104? There are 2 in one room and 3 in another. $25 in costs.', 'What is the value of the 1 in 104? There are 2 in one room and 3 in another. 25 dollars in costs.'],
  ['Water left, 65 mL. Time, 110 sec. Before, 52 g; After, 52 g.', 'Water left, 65 milliliters. Time, 110 seconds. Before, 52 grams; After, 52 grams.'],
  ['January, 75°F; Start, 50°C; After 10 min, 44°C.', 'January, 75 degrees Fahrenheit; Start, 50 degrees Celsius; After 10 minutes, 44 degrees Celsius.'],
  ['28° N, 81° W. The equator is 0° latitude.', '28 degrees north, 81 degrees west. The equator is 0 degrees latitude.'],
  ['A quarter (25¢) beats 1¢.', 'A quarter (25 cents) beats 1 cent.'],
  ['The line is 0.5 cm, 1/2 cm, 2 1/2 cm, or a 5-cm line. Measure in cm.', 'The line is 0.5 centimeters, 1 over 2 centimeter, 2 1 over 2 centimeters, or a 5-centimeter line. Measure in centimeters.'],
  ['It is 5 min. long. He said "10 min."', 'It is 5 minutes long. He said "10 minutes."'],
  ['Empty cart: Speed, 100 cm/s. You push a 5 kg box.', 'Empty cart: Speed, 100 centimeters per second. You push a 5 kilogram box.'],
  ["Count by 10s. I'm 5. Dinner is at 6:10 p.m. in the 1800s, Washington, D.C.", "Count by 10s. I'm 5. Dinner is at 6:10 p.m. in the 1800s, Washington, D.C."],
  ['Which word starts with the /m/ sound? The letters m and g.', 'Which word starts with the /m/ sound? The letters m and g.'],
]) {
  assert.equal(forSpeech(written), said);
  assert.equal(forSpeech(said), said, 'The browser and the server both clean the text, so a second pass must change nothing');
}
console.log('Speech checks passed: recorded playback, cache/retry, errors, autoplay, cancellation, stale events, math normalization, whole-word units, and no system voice fallback.');
