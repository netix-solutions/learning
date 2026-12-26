'use client';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Confetti } from '@/components/Confetti';
import { audioSettings, serverAudioSettings, setAudioEnabled, subscribeAudioSettings } from '@/lib/audio-settings';
import { Icon } from '@/components/ui/Icon';
import { playSound, preloadSounds, unlockAudio } from '@/lib/sound';

const samples = [
  { id: 'math', name: 'Math', prompt: 'You have 8 shells and find 7 more. How many shells do you have now?', choices: ['14', '15', '16'], answer: 1, hint: 'Try making ten: 8 plus 2 is 10. There are 5 more to add.', explanation: '8 + 7 = 15. Making a ten can help you add!' },
  { id: 'reading', name: 'Reading', passage: 'Mia planted a seed in a pot. She put the pot by the window and watered it every morning.', prompt: 'Where did Mia put the pot?', choices: ['Under the bed', 'On the roof', 'By the window'], answer: 2, hint: 'Look at the second sentence. It tells you where the pot went.', explanation: 'The story says she put the pot by the window. You found the detail!' },
  { id: 'science', name: 'Science', prompt: 'Which part of a plant takes in water from the soil?', choices: ['Roots', 'Flowers', 'Leaves'], answer: 0, hint: 'Think about the part that grows down into the soil.', explanation: 'Roots take in water from the soil and help hold a plant in place.' },
] as const;

export function PracticeSample() {
  const [subject, setSubject] = useState(0);
  const [focusQuestion, setFocusQuestion] = useState(false);
  const settings = useSyncExternalStore(subscribeAudioSettings, audioSettings, serverAudioSettings);
  useEffect(() => { preloadSounds('win'); }, []);
  const nextSubject = (subject + 1) % samples.length;
  return <div className="sample-card" data-subject={samples[subject].id} data-silent-click>
    <div className="sample-toolbar">
      <div role="group" aria-label="Choose a sample subject" className="sample-tabs">{samples.map((sample, index) => <button key={sample.id} aria-pressed={subject === index} onClick={() => { setFocusQuestion(false); setSubject(index); }}>{sample.name}</button>)}</div>
      <button type="button" className="sample-sound" aria-label="Sample sound effects" title={`Sound ${settings.effects ? 'on' : 'off'}`} aria-pressed={settings.effects} onClick={() => { unlockAudio(); setAudioEnabled('effects', !settings.effects); }}><Icon name="sound" size={24} /></button>
    </div>
    <SampleQuestion key={subject} sample={samples[subject]} nextName={samples[nextSubject].name.toLowerCase()} focusOnMount={focusQuestion} onNext={() => { setFocusQuestion(true); setSubject(nextSubject); }} />
    <p className="sample-note">Example questions. Your child’s saved practice starts in their account.</p>
  </div>;
}
function SampleQuestion({ sample, nextName, focusOnMount, onNext }: { sample: typeof samples[number]; nextName: string; focusOnMount: boolean; onNext: () => void }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [hint, setHint] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!focusOnMount) return;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: 'nearest' });
  }, [focusOnMount]);
  const correct = selected === sample.answer;
  function chooseAnswer(index: number) {
    if (correct) return;
    setSelected(index);
    if (index === sample.answer) playSound('win');
  }
  return <div className="sample-question">
    <Confetti fire={correct ? 1 : 0} count={64} />
    <span className="sample-grade">Grade 2 sample</span>
    {'passage' in sample && <p className="sample-passage">{sample.passage}</p>}
    <h3 ref={heading} tabIndex={-1}>{sample.prompt}</h3>
    <div className="sample-answers" role="group" aria-label="Choose your answer">{sample.choices.map((choice, index) => <button key={choice} type="button" aria-pressed={selected === index} aria-disabled={correct} className={selected === index ? correct ? 'is-correct' : 'try-again' : ''} onClick={() => chooseAnswer(index)}>{choice}{selected === index && <Icon name={correct ? 'check' : 'retry'} size={24} />}</button>)}</div>
    <div className="sample-result" role="status" aria-atomic="true">{correct ? <><strong>You got it!</strong><p>{sample.explanation}</p></> : <p>{selected === null ? 'Give it a try. Every attempt is a step forward.' : 'Not quite yet. Try another answer, or use a hint.'}</p>}</div>
    {correct ? <button type="button" className="sample-next" onClick={onNext}>Try {nextName}<Icon name="right" size={20} /></button> : <button className="sample-hint-button" aria-expanded={hint} onClick={() => setHint(!hint)}><Icon name="bulb" size={20} />{hint ? 'Hide hint' : 'Show a hint'}</button>}
    {hint && !correct && <p className="sample-hint">{sample.hint}</p>}
  </div>;
}
