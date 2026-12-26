import {comparableSkills,trendDateRange,type PracticeTrends} from '@/lib/practice-trends';
import {skillTitle} from '@/lib/teaching';
import {Icon} from '@/components/ui/Icon';

export function ParentPracticeTrends({data,subjects}:{data:PracticeTrends|null;subjects:{subject_id:string;name:string}[]}) {
 const comparisons=data?comparableSkills(data):[];
 const names=new Map(subjects.map(s=>[s.subject_id,s.name]));
 return <section className="panel" aria-labelledby="practice-trends-heading">
  <h2 id="practice-trends-heading">Practice over the past month</h2>
  {!data?<p role="status" className="panel-lede">The comparison couldn’t load. Refresh to try again. Your child’s saved practice is unchanged.</p>:<>
   <p className="panel-lede">Two 14-day windows for your child’s current grade. Each question counts once per window, using its first answer.</p>
   <div className="trend-pair">{(['previous','recent'] as const).map(period=>{
    const row=data.periods.find(p=>p.period===period);
    if(!row)return null;
    return <div key={period} className={period==='recent'?'is-recent':undefined}>
     <h3>{period==='recent'?'Last 14 days':'Previous 14 days'}</h3>
     <p>{trendDateRange(data.as_of,period)} · UTC</p>
     <p className="trend-figure">{row.questions} <span>different questions</span></p>
     <dl className="p-rows">
      <div><dt>Independent correct</dt><dd>{row.independent?`${row.correct} of ${row.independent}`:"Not yet recorded"}</dd></div>
      <div><dt>With help</dt><dd>{row.helped}</dd></div>
      {row.unknown>0&&<div><dt>Help not recorded</dt><dd>{row.unknown}</dd></div>}
     </dl>
    </div>;
   })}</div>
   <h3 className="panel-sub">Same skill, same challenge level</h3>
   <p className="panel-lede">We compare independent answers only when each window has at least four different questions at the same level. Different questions can still vary in difficulty; these are practice snapshots, not test scores.</p>
   {!comparisons.length?<p className="panel-warn">Not enough matching practice yet. As your child returns to skills, comparisons will appear here.</p>:<details className="p-more mt-3" open={comparisons.length<=3}>
    <summary>{comparisons.length} skill-and-level comparison{comparisons.length===1?'':'s'}<Icon name="down" size={20}/></summary>
    {comparisons.map(s=><article key={`${s.subject_id}:${s.skill}:${s.difficulty}`} className="comparison" data-subject={s.subject_id}>
     <h4>{skillTitle(s.skill)}</h4><p>{names.get(s.subject_id)??s.subject_id}, level {s.difficulty}</p>
     {[{label:'Previous 14 days',percent:s.previousPercent,correct:s.previous_correct,count:s.previous_count},{label:'Last 14 days',percent:s.recentPercent,correct:s.recent_correct,count:s.recent_count}].map((p,i)=><div key={p.label} className={`comparison-row ${i?'':'is-before'}`}>
      <div><span>{p.label}</span><strong>{p.correct}/{p.count} correct · {p.percent}%</strong></div>
      <div aria-hidden="true" className="p-bar"><div style={{width:`${p.percent}%`}} /></div>
     </div>)}
    </article>)}
   </details>}
   {comparisons.length>0&&<p className="panel-fine">A lower result may mean the questions were harder or your child needed a different approach. Use the skill notes below to choose what to practice together.</p>}
  </>}
 </section>;
}
