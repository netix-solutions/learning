'use client';
import {useState} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {GridPager} from '@/components/app/GridPager';
import {WORLD_NAMES,readingTime,type BookCard,type ReadingProgress} from '@/lib/books/types';
import type {Grade} from '@/lib/types';
import {Icon} from '@/components/ui/Icon';
import './reading.css';
const levels:Grade[]=['PK','K','1','2','3','4','5'];
export function BookLibrary({books,grade,progress,preview=false}:{books:BookCard[];grade:Grade;progress:ReadingProgress[];preview?:boolean}){
 const [level,setLevel]=useState(grade),[query,setQuery]=useState(''),[world,setWorld]=useState('all');
 const available=books.filter(b=>b.grade===level&&(!query||`${b.title} ${b.genre} ${WORLD_NAMES[b.world]}`.toLowerCase().includes(query.toLowerCase()))&&(world==='all'||b.world===world));
 const byBook=new Map(progress.map(p=>[p.book_id,p]));
 const recent=progress.filter(p=>!p.completed_at).sort((a,b)=>b.updated_at.localeCompare(a.updated_at)).map(p=>books.find(b=>b.id===p.book_id)).find(Boolean);
 const featured=recent||books.find(b=>b.grade===level&&b.world==='forest')!;
 const href=(book:BookCard)=>preview?`/book-preview?grade=${book.grade}&book=${book.id}`:`/reading/${book.id}`;
 const total=progress.reduce((sum,p)=>sum+p.active_ms,0);
 return <main className="app-screen kid-page reading-library" data-grade={grade}>
  <Link href={href(featured)} className="reading-featured" data-flood>
   <Image src={`/images/books/stories/${featured.id}.webp`} alt="" fill sizes="(max-width: 700px) 100vw, 1100px" loading="eager"/>
   <span className="reading-featured-copy"><span>{recent?'Keep reading':'A book to start with'}</span><strong>{featured.title}</strong></span>
   <span className="reading-primary">{recent?'Continue':'Open'}<Icon name="right" size={20}/></span>
  </Link>
  <div className="reading-bar">
   <h1>Your bookshelf{total>0&&<span>{readingTime(total)} book time · {progress.filter(p=>p.completed_at).length} finished</span>}</h1>
   <div className="reading-filters">
    <select aria-label="Reading level" value={level} onChange={e=>setLevel(e.target.value as Grade)}>{levels.map(g=><option key={g} value={g}>{g==='PK'?'Pre-K':g==='K'?'Kindergarten':`Grade ${g}`}{g===grade?' · You':''}</option>)}</select>
    <select aria-label="Collection" value={world} onChange={e=>setWorld(e.target.value)}><option value="all">All stories</option>{Object.entries(WORLD_NAMES).map(([id,name])=><option key={id} value={id}>{name}</option>)}</select>
    <input aria-label="Find a story" type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find a story"/>
    <Link href="/practice/reading">Quick quiz</Link>
   </div>
  </div>
  <p className="sr-only" aria-live="polite">{available.length} books to explore.</p>
  {available.length?<GridPager className="reading-shelf" label="Books" minWidth={148} minHeight={150} maxHeight={380} aspect={0.82} maxCols={6} gap={12} resetKey={`${level}:${world}:${query}`} items={available.map(book=>{const saved=byBook.get(book.id);return {key:book.id,node:<Link className="reading-book" href={href(book)} data-flood data-flood-color><div className="reading-cover" data-flood-art><Image src={`/images/books/stories/${book.id}.webp`} alt="" fill sizes="(max-width: 550px) 50vw, 340px"/>{saved?.completed_at?<span className="reading-finished"><Icon name="check" size={18}/>Read it!</span>:saved&&<span className="reading-finished">Page {saved.page+1}</span>}</div><h2>{book.title}</h2><p>{WORLD_NAMES[book.world]} · {book.pageCount} pages</p></Link>};})}/>
  :<div className="reading-empty"><h2>No stories match just yet.</h2><button onClick={()=>{setQuery('');setWorld('all');}}>Show all books at this level</button></div>}
 </main>;
}
