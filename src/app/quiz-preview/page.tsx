import { notFound } from 'next/navigation';
import { PracticeClient, type PracticePreview } from '@/app/practice/[subject]/PracticeClient';
import type { Grade, PracticeQuestion, SubmittedAnswer } from '@/lib/types';
import {mathProgressionQuestions} from '../../../scripts/math-progression-content.mjs';
import {questionUpgradeRows,readBank} from '../../../scripts/generate-question-upgrade.mjs';
import {prekRows} from '../../../scripts/generate-prek-upgrade.mjs';
import {QUESTION_VISUAL_SAMPLES} from '../../../scripts/question-visual-samples.mjs';
import {numberLineQuestions} from '../../../scripts/number-line-content.mjs';
import {READING_STORIES} from '@/lib/content/reading-stories';
import {SCIENCE_OBSERVATIONS} from '@/lib/content/science-observations';
export default async function Page({searchParams}: {searchParams: Promise<{grade?: string; scenario?:string; show?:string; friends?:string}>}) {
  if(process.env.NODE_ENV === 'production') notFound();
  const {grade = 'K',scenario='math',show='reading',friends} = await searchParams;
  if(!['PK','K','1','2','3','4','5'].includes(grade)) notFound();
  const previews:PracticePreview=[];
  function add(question:PracticeQuestion,answer:SubmittedAnswer|{index:number},explanation:string){const correct=typeof answer==='object'&&'index' in answer?answer.index:answer;previews.push({question,result:{is_correct:true,correct,correct_index:typeof correct==='number'?correct:0,explanation,xp_earned:0,new_xp:0,new_streak:0,new_badges:[]}});}
  if(scenario==='numberline'){
    if(!['1','2'].includes(grade))notFound();
    const bank=numberLineQuestions().filter(q=>q.grade===grade);
    for(const [i,q] of [bank[0],bank[1],bank[12],bank[24]].entries())add({...q,id:`numberline-${i}`,choices:[]} as PracticeQuestion,q.answer,q.explanation);
  } else if(scenario==='categorize'){
    add({id:'sort-shapes',grade:grade as Grade,subject_id:'math',prompt:'Sort the shapes into flat shapes and solid shapes.',choices:[],kind:'categorize',payload:{items:['Triangle','Cube','Circle','Sphere'],buckets:['Flat shape','Solid shape']},standard:null,skill:`${grade}.shapes`,xp:0},[0,1,0,1],'Triangles and circles are flat. Cubes and spheres are solid shapes.');
  } else if(scenario==='truefalse'){
    add({id:'true-false',grade:grade as Grade,subject_id:'science',prompt:'A plant needs light to grow.',choices:['True','False'],kind:'truefalse',standard:null,skill:`${grade}.plants`,xp:0},0,'Plants use light to make their food.');
  } else if(scenario==='arithmetic'){
    const prompt=grade==='K'?'5 - 2 = ?':grade==='1'?'15 - 7 = ?':'63 - 28 = ?';
    const correct=grade==='K'?3:grade==='1'?8:35;
    add({id:'stacked-math',grade:grade as Grade,subject_id:'math',prompt,choices:[correct,correct+1,correct-1,correct+(grade==='2'?10:2)].map(String),kind:'mcq',standard:null,skill:`${grade}.addsub`,xp:0},0,`The answer is ${correct}.`);
  } else if(scenario==='reading'){
    const story=READING_STORIES.filter(s=>s.grade===grade).sort((a,b)=>b.passage.length-a.passage.length)[0];
    if(story)for(const [i,q] of story.questions.entries())add({id:`story-${i}`,grade:grade as Grade,subject_id:'reading',prompt:`Read: "${story.passage}" ${q.prompt}`,choices:[...q.choices],kind:'mcq',standard:story.standard,skill:story.skill,xp:0},q.answer,q.explanation);
  } else if(scenario==='science'){
    const activity=SCIENCE_OBSERVATIONS.find(a=>a.grade===grade);
    if(activity)for(const [i,q] of activity.questions.entries())add({id:`science-${i}`,grade:grade as Grade,subject_id:'science',prompt:q.prompt,choices:q.choices,kind:'mcq',payload:{observation:activity.observation,observationQuestion:q.prompt},standard:null,skill:`${grade}.observation`,xp:0},q.answer,q.explanation);
  } else if(scenario==='visuals'){
    // One question for each kind of picture. show=<number> starts further down the list.
    for(const [i,q] of QUESTION_VISUAL_SAMPLES.slice(Number(show)||0).entries())add({...q,id:`visual-${i}`,kind:'mcq',standard:null,xp:0} as PracticeQuestion,q.answer_index,'');
  } else if(scenario==='coach'){
    // Lessons after a miss: any skill from the whole bank, such as show=2.addsub. One question per wording.
    const seen=new Set<string>();
    const bank=[...readBank("supabase/seeds/questions.sql"),...questionUpgradeRows(),...mathProgressionQuestions()].filter(q=>q.grade===grade&&q.skill?.startsWith(show)).filter(q=>{const k=q.kind+q.prompt.replace(/\d+/g,'0');return !seen.has(k)&&seen.add(k);});
    for(const [i,q] of bank.slice(0,30).entries())add({...q,id:`coach-${i}`,choices:q.choices??[]} as PracticeQuestion,(q.kind&&q.kind!=='mcq'?q.answer:q.answer_index) as SubmittedAnswer,q.explanation);
  } else if(scenario==='prek'){
    // Pre-K questions. show=<number> starts further down the list, show=<skill> picks one skill.
    if(grade!=='PK')notFound();
    const rows=prekRows();
    const picked=/^\d+$/.test(show)?rows.slice(Number(show)):rows.filter(q=>q.skill===show);
    for(const [i,q] of (picked.length?picked:rows).slice(0,6).entries())add({...q,id:`prek-${i}`,standard:null} as unknown as PracticeQuestion,q.answer_index,q.explanation);
  } else if(scenario==='upgrade'){
    // The longest prompts of the December 2026 upgrade, one kind or subject at a time.
    const bank=questionUpgradeRows().filter(q=>q.grade===grade&&(show==='tap'?q.kind!=='mcq':q.kind==='mcq'&&q.subject_id===show)).sort((a,b)=>b.prompt.length+(b.choices??[]).join('').length-a.prompt.length-(a.choices??[]).join('').length);
    for(const [i,q] of bank.slice(0,6).entries())add({...q,id:`upgrade-${i}`,choices:q.choices??[]} as PracticeQuestion,(q.kind==='mcq'?q.answer_index:q.answer) as SubmittedAnswer,q.explanation);
  } else {
    const bank=mathProgressionQuestions().filter(q=>q.grade===grade&&(scenario==='math'?q.kind==='mcq'&&q.difficulty===3:q.kind===scenario));
    for(const [i,q] of bank.slice(0,4).entries())add({...q,id:`math-${i}`,choices:q.choices??[]} as PracticeQuestion,q.kind==='mcq'?q.answer_index:q.answer,q.explanation);
  }
  return <PracticeClient friends={friends?.split(",")} grade={grade as Grade} preview={previews} studentId="isolated-quiz-preview" subject={{id:'daily',name:'Practice quizzes',emoji:'⭐',color:'blue',sort:0}} />;
}
