import React,{useEffect,useRef} from 'react';
import {ATTRS,NPCS,SPELLS} from './data';
import {LESSONS_PER_SUBJECT,blocked,hintedSteps,lessonMana,lessonOf,partnerOf,practiceNeed,silentTeacher,taskFor,teamedUp,workOf,workResult,type ActiveLesson} from './education';
import {SUBJECTS} from './curriculum';
import {KIND_NAMES,CAST,looks,rightPick,type Block,type Person,type Step} from './lessonTasks';
import {ACQUAINTANCES,nameOf,relationOf,type Acquaintance} from './social';
import {displayOrder} from './shuffle';
import {yearOf} from './year';
import type {Player} from './engine';
type Run=(action:string)=>void;
/** Przycisk czynności: powód blokady pochodzi z silnika, UI go nie zgaduje. */
export function Action({p,run,action,title,desc}:{p:Player;run:Run;action:string;title:string;desc?:string}){
 const why=blocked(p,action);
 return <button className="choice" disabled={why!==null} onClick={()=>run(action)}><span><b>{title}</b>{desc&&<small>{desc}</small>}{why&&<small className="why">{why}</small>}</span><i>›</i></button>;
}
const known=(x:Person):x is Acquaintance=>(ACQUAINTANCES as readonly string[]).includes(x);
const personName=(x:Person)=>known(x)?nameOf(x):x;
/** Rada przed zadaniem: co wyróżnia tego nauczyciela. */
const RULE={charms:'Flitwick pozwala raz powtórzyć krok, wolniej.',defence:'Pierwszy odwrót nigdy nie jest błędem.',transfiguration:'McGonagall chce znać Twój cel, zanim zaczniesz.',herbology:'U Sprout wolno sprawdzić trzy tropy zamiast dwóch.',potions:'Snape nie podpowiada. O błędach dowiesz się na końcu.',history:'Binns słucha do końca i dopiero potem poprawia.'} as const;

function Result({s,silent}:{s:Step;silent:boolean}){
 if(s.block.t==='look')return null;
 if(silent)return <p className="muted">Zapisane. Nauczyciel nie mówi nic.</p>;
 return <p className={s.wrong?'warning':'good'}>{s.picks[0]===CAST?'Zaklęcie załatwiło ten krok. ':s.wrong?s.block.t==='choose'?'To nie to. Lepiej: „'+s.block.options[s.block.correct]+'”. ':(s.block.t==='order'?'Nie w tej kolejności. ':'Nie do końca. '):'Dobrze. '}{s.block.why}</p>;
}
/** Tropy, które już sprawdzono. Zostają na ekranie do końca zadania. */
function Clues({p,a}:{p:Player;a:ActiveLesson}){
 const at=workOf(p,a)!,b=taskFor(p,a)!.blocks[0];if(b.t!=='look')return null;
 const seen=(at.steps[0]?.picks??at.now?.picks??[]);return seen.length?<dl className="clues">{seen.map(i=><React.Fragment key={i}><dt>{b.clues[i][0]}</dt><dd>{b.clues[i][1]}</dd></React.Fragment>)}</dl>:null;
}
function BlockView({p,run,a,b,picks,index}:{p:Player;run:Run;a:ActiveLesson;b:Block;picks:readonly number[];index:number}){
 const key=lessonOf(p,a).title+index,pick=(i:number)=>'school:pick:'+i,hinted=hintedSteps(p,a).includes(index);
 const undo=picks.length>0&&b.t!=='look'&&<button className="secondary" onClick={()=>run('school:undo')}>Cofnij ostatni ruch</button>;
 if(b.t==='look'){const left=looks(a.subject==='herbology')-picks.length;return <><h3>Co sprawdzisz?</h3><p className="muted">Możesz obejrzeć jeszcze {left===1?'jedną rzecz':left+' rzeczy'}.</p>{displayOrder(p,key,b.clues.length).filter(i=>!picks.includes(i)).map(i=><Action key={index+'-'+i} p={p} run={run} action={pick(i)} title={b.clues[i][0]}/>)}</>}
 if(b.t==='order'){
  const shown=displayOrder(p,key,b.items.length),same=shown.every((x,i)=>x===i),list=same?[...shown.slice(1),shown[0]]:shown;
  return <><h3>Ułóż po kolei</h3><ol className="placed">{b.items.map((_,n)=><li key={n} className={n<picks.length?'set':''}>{n<picks.length?b.items[picks[n]]:'…'}</li>)}</ol>
   {hinted&&!picks.length&&<p className="strength">Podpowiedź: zacznij od „{b.items[0]}”.</p>}
   {list.filter(i=>!picks.includes(i)).map(i=><Action key={index+'-'+i} p={p} run={run} action={pick(i)} title={b.items[i]}/>)}{undo}</>;
 }
 if(b.t==='pair'){
  const n=picks.length,people=b.people,right=rightPick(b,n);
  return <><h3>{people?'Kto to zrobi?':'Co do czego?'}</h3><ol className="placed">{b.needs.map((x,i)=><li key={i} className={i<n?'set':i===n?'next':''}>{x}{i<n&&<b>{people?personName(people[picks[i]]):b.tools[picks[i]]}</b>}</li>)}</ol>
   {hinted&&n===0&&<p className="strength">Podpowiedź: tu pasuje {people?personName(people[right]):'„'+b.tools[right]+'”'}.</p>}
   {displayOrder(p,key,b.tools.length).map(i=>{const who=people?.[i],close=!!who&&known(who)&&relationOf(p,who).trust>=4,job=b.use.indexOf(i);
    return <Action key={index+'-'+i} p={p} run={run} action={pick(i)} title={who?personName(who):b.tools[i]} desc={who?b.tools[i]+(close?job>=0?' · ufa Ci i mówi wprost, że woli: '+b.needs[job].toLowerCase():' · ufa Ci i mówi wprost, że dziś to nie jest zadanie dla tej osoby':''):undefined}/>})}{undo}</>;
 }
 const ids=b.fixed?b.options.map((_,i)=>i):displayOrder(p,key,b.options.length);
 return <><blockquote>{b.text}</blockquote>{ids.map(i=><Action key={index+'-'+i} p={p} run={run} action={pick(i)} title={(b.fixed==='lines'?(i+1)+'. ':'')+b.options[i]}/>)}</>;
}
function Task({p,run,a}:{p:Player;run:Run;a:ActiveLesson}){
 const top=useRef<HTMLDivElement>(null),done=workOf(p,a)!.steps.length;
 // Po zamknięciu kroku następny zaczyna się od góry, a nie w miejscu, w którym był palec.
 useEffect(()=>{if(done)top.current?.scrollIntoView({block:'start'})},[done]);
 const t=taskFor(p,a)!,at=workOf(p,a)!,steps=at.steps,last=steps[steps.length-1],silent=silentTeacher(a.subject),trick=lessonOf(p,a).trick,w=a.work!;
 if(a.subject==='transfiguration'&&w.bold===undefined)return <><p>{t.lead}</p><blockquote>„Jaki ma być efekt?”, pyta McGonagall. „Proszę powiedzieć to, zanim ruszy różdżka”.</blockquote>
  <Action p={p} run={run} action="school:aim:sure" title="Pewna robota" desc="Cecha może uratować jeden błąd"/><Action p={p} run={run} action="school:aim:bold" title="Wzorowa robota" desc="Bez zapasu na błąd · dodatkowy punkt domu, jeśli wyjdzie"/></>;
 const progress=<div ref={top} className="eyebrow task-step">{KIND_NAMES[t.kind].toUpperCase()} · {at.now?'KROK '+(at.now.index+1)+'/'+t.blocks.length:'OMÓWIENIE'}</div>;
 if(!at.now){
  const r=workResult(p,a);
  return <div>{progress}<h2>{r.quality===2?'Wzorowo':r.quality===1?'Częściowo':'Do powtórki'}</h2>
   {r.saved&&<p className="strength">{ATTRS[SUBJECTS[a.subject].attr]} ratuje jeden błąd.</p>}
   <ul className="review">{steps.filter(s=>s.block.t!=='look').map(s=><li key={s.index}><Result s={s} silent={false}/></li>)}</ul>
   {!!last?.wrong&&blocked(p,'school:again')===null&&<Action p={p} run={run} action="school:again" title="Jeszcze raz, wolniej" desc="Flitwick pozwala powtórzyć ostatni krok"/>}
   <Action p={p} run={run} action="school:finish" title="Zakończ lekcję" desc="1 pora dnia"/></div>;
 }
 const fresh=!at.now.picks.length;
 return <div>{progress}{(!steps.length||t.docs)&&<p>{t.lead}</p>}{t.docs?.map(([title,text])=><article className="school-event doc" key={title}><h3>{title}</h3><p>{text}</p></article>)}
  <div role="status">{last&&fresh&&<Result s={last} silent={silent}/>}</div><Clues p={p} a={a}/>
  {last&&fresh&&blocked(p,'school:again')===null&&<Action p={p} run={run} action="school:again" title="Jeszcze raz, wolniej" desc="Flitwick pozwala powtórzyć ten krok, raz na lekcję"/>}
  <BlockView p={p} run={run} a={a} b={at.now.block} picks={at.now.picks} index={at.now.index}/>
  {trick&&!w.cast&&fresh&&at.now.block.t!=='look'&&p.spells[trick.spell]!==undefined&&<Action p={p} run={run} action="school:cast" title={trick.title} desc={SPELLS[trick.spell].name+' · '+SPELLS[trick.spell].cost+' EM · rozwiązuje ten krok, raz na lekcję'}/>}
 </div>;
}
export function LessonActivity({p,run,a}:{p:Player;run:Run;a:ActiveLesson}){
 const subject=SUBJECTS[a.subject],year=yearOf(p),lesson=lessonOf(p,a),q=lesson.question,partner=NPCS[partnerOf(p,a)],task=taskFor(p,a);
 const head=<><div className="eyebrow">{subject.name.toUpperCase()} · LEKCJA {a.lesson+1}/{LESSONS_PER_SUBJECT}</div><h2>{lesson.title}</h2><small>{subject.teacher}</small></>;
 if(a.work&&task)return <>{head}<Task p={p} run={run} a={a}/></>;
 if(a.answer===null)return <>{head}<p>{lesson.intro}</p><blockquote>{q.text}</blockquote>{displayOrder(p,q.text,3).map(n=><Action key={n} p={p} run={run} action={'school:answer:'+n} title={q.answers[n]} desc="Odpowiedz przed klasą"/>)}</>;
 const need=ATTRS[subject.attr]+' '+practiceNeed(a.lesson,year)+'+ (masz '+p.attrs[subject.attr]+')';
 return <>{head}<p className={a.answer===q.correct?'good':'warning'}>{a.answer===q.correct?'Dobra odpowiedź.':'To nie to.'} {q.explain}</p><blockquote>{lesson.task}</blockquote>
  {task&&<p className="muted">{KIND_NAMES[task.kind]}. {RULE[a.subject]}</p>}
  <Action p={p} run={run} action="school:approach:practice" title={task?'Zrób to samodzielnie':subject.practical?'Ćwicz praktycznie':'Pracuj ze źródłem'} desc={lessonMana(p)+' EM · '+(subject.practical?'najwięcej praktyki':'najwięcej wiedzy')+(task?' · jeden błąd ratuje ':' przy cesze ')+need}/>
  {!task&&lesson.trick&&<Action p={p} run={run} action="school:approach:trick" title={lesson.trick.title} desc={SPELLS[lesson.trick.spell].name+' · '+SPELLS[lesson.trick.spell].cost+' EM · zawsze wychodzi wzorowo'}/>}
  <Action p={p} run={run} action="school:approach:help" title={task?'W parze: '+partner.name:'Pomóż: '+partner.name} desc={task?'Zaufanie i podpowiedź w pierwszym kroku'+(teamedUp(p,a)?', a także w ostatnim':' · w ostatnim też, przy empatii 5+ lub zaufaniu 4+'):'Relacja i punkty domu · lepiej przy empatii 5+ lub zaufaniu 4+'}/>
  <Action p={p} run={run} action="school:approach:solo" title="Zostań przy notatkach" desc={(task?'Bez zadania · n':'N')+'ajwięcej wiedzy · lepiej przy intelekcie 5+'}/></>;
}
