/** Egzaminy roczne, SUM-y i OWUTEM-y. Zasady są w silniku, ekran pokazuje tylko to, co wynika ze stanu. */
import React from 'react';
import {ATTRS,SPELLS} from './data';
import {SUBJECTS,SUBJECT_IDS,practicalSets,theorySets} from './curriculum';
import {CHOSEN,LEVEL_NAMES,POINTS,STUDY_POINTS,chosen,degreeBlocked,degreeOf,degreeSeason,sheetOf,studyPoints,wayBlocked} from './degrees';
import type {Level} from './degreeSheets';
import {EXAM_NAMES,EXAM_WEIGHTS,blocked,examProgress,focusOf,gradeOf,type ActiveExam,type ActiveFinal} from './education';
import {theorySheet} from './examSheet';
import {Action} from './LessonScreen';
import {displayOrder} from './shuffle';
import {SPECIALIZATIONS} from './specializations';
import {maxHP,maxMana,type Player} from './engine';
import {yearOf} from './year';
type Props={p:Player;run:(action:string)=>void};
const answer=(n:number)=>'school:answer:'+n;
function Paper({p,run,a,head}:Props&{a:ActiveExam;head:(i:number,n:number)=>React.ReactNode}){
 const sheet=theorySheet(yearOf(p),a.set),at=examProgress(p,a)!.now!,x=sheet[at.index],b=x.block,key='egzamin'+x.subject+a.set;
 const order=displayOrder(p,key,b.t==='order'?b.items.length:b.options.length),rows=b.t==='order'?(order.every((v,i)=>v===i)?[...order.slice(1),order[0]]:order).filter(i=>!at.picks.includes(i)):b.fixed?b.options.map((_,i)=>i):order;
 return <>{head(at.index+1,sheet.length)}<h2>{SUBJECTS[x.subject].name}</h2>{x.lead&&<p>{x.lead}</p>}{x.docs?.map(([t,text])=><article className="school-event doc" key={t}><h3>{t}</h3><p>{text}</p></article>)}
  {b.t==='order'?<><h3>Ułóż po kolei</h3><ol className="placed">{b.items.map((_,n)=><li key={n} className={n<at.picks.length?'set':''}>{n<at.picks.length?b.items[at.picks[n]]:'…'}</li>)}</ol>{rows.map(i=><Action key={at.index+'-'+i} p={p} run={run} action={answer(i)} title={b.items[i]}/>)}{at.picks.length>0&&<button className="secondary" onClick={()=>run('school:undo')}>Cofnij ostatni ruch</button>}</>
   :<><blockquote>{b.text}</blockquote>{rows.map(i=><Action key={at.index+'-'+i} p={p} run={run} action={answer(i)} title={(b.fixed==='lines'?(i+1)+'. ':'')+b.options[i]}/>)}</>}
  <p className="muted">Odpowiedzi {EXAM_WEIGHTS.answers}, wiedza {EXAM_WEIGHTS.knowledge}, koncentracja {a.focus}/{EXAM_WEIGHTS.focus}. Omówienie poznasz po egzaminie.</p></>;
}
export function ExamActivity({p,run,a}:Props&{a:ActiveExam}){
 const i=a.answers.length,year=yearOf(p),head=(n:number,of:number)=><div className="eyebrow">{EXAM_NAMES[a.exam].toUpperCase()} · {n}/{of}</div>;
 if(a.exam==='theory'&&a.focus!==undefined)return <Paper p={p} run={run} a={a} head={head}/>;
 if(a.exam==='theory'){const set=theorySets(year)[a.set],q=set[i];return <>{head(i+1,set.length)}<h2>{SUBJECTS[q.subject].name}</h2><p>{q.text}</p>{displayOrder(p,q.text,3).map(n=><Action key={i+'-'+n} p={p} run={run} action={answer(n)} title={q.answers[n]}/>)}<p className="muted">Wynik zależy w 60% od odpowiedzi, a w 40% od średniej wiedzy.</p></>}
 const set=practicalSets(year)[a.set],s=set[i];
 return <>{head(i+1,set.length)}<h2>{s.title}</h2><p>{s.text}</p>{displayOrder(p,s.title,s.options.length).map(n=>[s.options[n],n] as const).map(([o,n])=><Action key={i+'-'+n} p={p} run={run} action={answer(n)} title={o.text} desc={o.spell?'Liczy się opanowanie: '+SPELLS[o.spell].name:'Liczy się cecha: '+ATTRS[o.attr!]}/>)}
  <p className="muted">Punkty: trafność pomysłu, opanowanie i praktyka z przedmiotu {SUBJECTS[s.subject].name}.{a.focus!==undefined&&' Koncentracja: '+a.focus+'/'+EXAM_WEIGHTS.focus+'.'}</p></>;
}
/** Koncentracja widoczna przed wejściem, z radą, gdy warto odpocząć. */
export function Focus({p}:{p:Player}){const n=focusOf(p);return <p className={n<8?'warning':'good'}>Koncentracja teraz: {n}/{EXAM_WEIGHTS.focus}.{n<8&&' Zależy od energii ('+p.mana+'/'+maxMana(p)+') i zdrowia ('+p.hp+'/'+maxHP(p)+'). Opłaca się odpocząć.'}</p>}
/** Omówienie ostatniego arkusza teorii, zgodne z zasadami, według których był pisany. */
export function TheoryReview({p,set,marks,focus}:{p:Player;set:number;marks:readonly number[];focus?:number}){
 if(focus===undefined)return <>{theorySets(yearOf(p))[set].map((q,i)=><p key={i}>{marks[i]?'✓':'✗'} <b>{SUBJECTS[q.subject].name}.</b> {q.explain}</p>)}</>;
 return <>{theorySheet(yearOf(p),set).map((x,i)=><p key={i}>{marks[i]===2?'✓':marks[i]?'½':'✗'} <b>{SUBJECTS[x.subject].name}.</b> {x.block.why}</p>)}<p>Koncentracja: {focus}/{EXAM_WEIGHTS.focus}.</p></>;
}
export function FinalActivity({p,run,a}:Props&{a:ActiveFinal}){
 const x=sheetOf(a),second=a.picks.length>0,head=<div className="eyebrow">{LEVEL_NAMES[a.level]} · {SUBJECTS[a.subject].name.toUpperCase()} · {second?2:1}/2</div>;
 if(!second)return <>{head}<h2>Pytanie komisji</h2><blockquote>{x.ask.text}</blockquote>{displayOrder(p,x.ask.text,3).map(n=><Action key={n} p={p} run={run} action={answer(n)} title={x.ask.options[n]}/>)}<p className="muted">Odpowiedź omówi komisja na końcu.</p></>;
 return <>{head}<h2>{x.title}</h2><p>{x.text}</p>{displayOrder(p,x.title,x.ways.length).filter(n=>!('spec' in x.ways[n])||wayBlocked(p,x.ways[n])===null).map(n=>{const w=x.ways[n];return <Action key={'w'+n} p={p} run={run} action={answer(n)} title={w.text} desc={'spell' in w?'Liczy się opanowanie: '+SPELLS[w.spell].name:'spec' in w?'Twoja specjalizacja: '+SPECIALIZATIONS[w.spec].name:'Liczy się cecha: '+ATTRS[w.attr]}/>})}
  <p className="muted">Punkty: trafność pomysłu i to, jak dobrze umiesz go wykonać. Biegłość w specjalizacji czasem daje własne podejście.</p></>;
}
/** SUM-y w piątym roku i na początku szóstego, OWUTEM-y w siódmym. */
export function DegreePanel({p,run}:Props){
 return <>{(['sum','owutem'] as const).filter(l=>degreeSeason(p,l)).map(l=><Degree key={l} p={p} run={run} level={l}/>)}</>;
}
function Degree({p,run,level}:Props&{level:Level}){
 const mine=chosen(p),left=CHOSEN-mine.length,sum=level==='sum',list=sum||left>0?SUBJECT_IDS:mine;
 return <><h3>{sum?'SUM-y':'OWUTEM-y'}</h3><p>{sum?'Osobna ocena z każdego z sześciu przedmiotów: nauka '+STUDY_POINTS+', pytanie '+POINTS.sum.ask+', stacja '+POINTS.sum.station+'. Ocena P albo W otwiera w ostatnich latach zadanie nauczyciela bez wymaganego zaufania. Poprawiasz do końca października szóstego roku.':'Wybierz trzy przedmioty. '+(left?'Zostało wyborów: '+left+'. Przystąpienie do egzaminu jest wyborem.':'Wybrane: '+mine.map(s=>SUBJECTS[s].name).join(', ')+'.')+' Nauka '+STUDY_POINTS+', pytanie '+POINTS.owutem.ask+', trudniejsza stacja '+POINTS.owutem.station+'. Oceny opisze kronika.'} Zły wynik niczego nie zamyka.</p>
  {list.map(s=>{const r=degreeOf(p,level,s);return <div key={s}>{r&&<p className="degree"><b>{SUBJECTS[s].name}: <span className="gold">{gradeOf(r.best).name}</span></b> ({r.best}/100) · podejścia: {r.tries}</p>}{(!r||r.best<85)&&<Action p={p} run={run} action={'school:degree:'+level+':'+s} title={(r?'Popraw: ':'Przystąp: ')+SUBJECTS[s].name} desc={'1 pora dnia · nauka daje dziś '+studyPoints(p,level,s)+'/'+STUDY_POINTS}/>}</div>})}</>;
}
/** Skrót w Wielkiej Sali podczas sesji. */
export function DegreesHere({p,run}:Props){
 const open=(['sum','owutem'] as const).flatMap(l=>SUBJECT_IDS.filter(s=>degreeBlocked(p,l,s)===null&&blocked(p,'school:degree:'+l+':'+s)===null).map(s=>({l,s})));
 return open.length?<details className="training"><summary>{LEVEL_NAMES[open[0].l]}: sesja trwa ({open.length})</summary>{open.map(({l,s})=><Action key={l+s} p={p} run={run} action={'school:degree:'+l+':'+s} title={(degreeOf(p,l,s)?'Popraw: ':'Przystąp: ')+SUBJECTS[s].name} desc="1 pora dnia · pytanie i stacja"/>)}</details>:null;
}
