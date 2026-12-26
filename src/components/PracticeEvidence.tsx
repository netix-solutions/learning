import { SKILL_TEACH, skillTitle } from '@/lib/teaching';
import type { SkillProgress } from '@/lib/types';
import { Icon } from '@/components/ui/Icon';

export type EvidenceSubject = { id:string; name:string; progress:SkillProgress[]; unavailable?:boolean };
export function PracticeEvidence({subjects}:{subjects:EvidenceSubject[]}) {
  const practiced=subjects.flatMap(subject=>subject.progress.filter(p=>p.attempts>0).map(p=>({...p,subject:subject.name})));
  const secure=practiced.filter(p=>p.state==='secure');
  const support=practiced.filter(p=>p.state==='support');
  const rows=[...practiced].sort((a,b)=>(a.state==='support'?0:1)-(b.state==='support'?0:1));
  const unavailable=subjects.filter(subject=>subject.unavailable);
  return <section className="panel" aria-labelledby="practice-evidence-heading">
    <h2 id="practice-evidence-heading">How your child is learning</h2>
    <p className="panel-lede">Recent practice separates success on different questions from practice with help. Older answers without a help record stay unclassified.</p>
    {unavailable.length>0&&<p role="status" className="panel-warn">Practice details for {unavailable.map(subject=>subject.name).join(', ')} couldn’t load. Refresh this page to try again. Missing details don’t mean your child hasn’t practiced.</p>}
    <div className="skill-groups">
      <div><h3>Growing strengths</h3><p>{secure.length?secure.slice(0,3).map(p=>skillTitle(p.skill)).join(', '):unavailable.length?'Some practice details are unavailable. We’ll identify strengths when those details load.':'More independent practice will help us identify secure skills.'}</p></div>
      <div><h3>A little extra support</h3><p>{support.length?support.slice(0,3).map(p=>skillTitle(p.skill)).join(', '):unavailable.length?'Some practice details are unavailable, so this summary is incomplete.':'No repeated recent struggles in the available practice evidence.'}</p><p>Try a short lesson together, then return to a fresh question.</p></div>
    </div>
    {!rows.length?(!unavailable.length&&<p className="panel-fine">After your child practices, you’ll see the skills they are building here.</p>):<>
      <div className="skill-list">{rows.slice(0,VISIBLE_SKILLS).map(p=><SkillRow key={`${p.subject}:${p.skill}`} p={p}/>)}</div>
      {rows.length>VISIBLE_SKILLS&&<details className="p-more"><summary>Show {rows.length-VISIBLE_SKILLS} more skill{rows.length-VISIBLE_SKILLS===1?'':'s'}<Icon name="down" size={20}/></summary>{rows.slice(VISIBLE_SKILLS).map(p=><SkillRow key={`${p.subject}:${p.skill}`} p={p}/>)}</details>}
    </>}
    <p className="panel-fine">Uses the latest answer to each different question, up to 20 per skill in the past 90 days. Challenge levels describe this question bank, not a grade change or a test score.</p>
  </section>;
}

const VISIBLE_SKILLS=5;
function SkillRow({p}:{p:SkillProgress&{subject:string}}) {
  return <article className="skill-row">
    <div className="skill-row-top"><div><h3>{skillTitle(p.skill)}</h3><p>{p.subject}</p></div><span className="skill-state" data-state={p.state}>{p.state==='secure'?'Secure at this level':p.state==='support'?'Practice with support':'Building confidence'}</span></div>
    <dl><div><dt>Independent success</dt><dd>{p.independent_attempts?`${p.independent_correct} of ${p.independent_attempts}`:'Not enough evidence yet'}</dd></div><div><dt>Different questions with help</dt><dd>{p.supported_attempts}</dd></div><div><dt>Next challenge</dt><dd>Level {p.target_difficulty} of {p.max_difficulty}</dd></div></dl>
    {p.unknown_support_attempts>0&&<p className="p-note">{p.unknown_support_attempts} older question{p.unknown_support_attempts===1?'':'s'} have no help record.</p>}
    {SKILL_TEACH[p.skill]&&<details className="p-more"><summary>A way to help at home<Icon name="down" size={20}/></summary><p>{SKILL_TEACH[p.skill].tip}</p></details>}
  </article>;
}
