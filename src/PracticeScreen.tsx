import React from 'react';
import {SPELLS} from './data';
import {SUBJECTS,type SubjectId} from './curriculum';
import {CYCLE,REPEAT_TASKS,blocked,current,drillMana,repeatGain,repeatQuestion,repeatTask,runCycle,schoolOf,studyGain,type ActiveErrand,type ActiveRepeat,type ActiveSpell} from './education';
import {Action} from './LessonScreen';
import {PATHS,SPELL_AIMS,TRIALS_NEEDED} from './spellTasks';
import {RULES,SESSION_PRACTICE,drillsOf,sessionGoal,spellNeed,studyOf} from './spellcraft';
import {displayOrder} from './shuffle';
import {ERRANDS} from './errands';
import {ERRAND_TIME,MENTORS} from './mentors';
import type {Player} from './engine';
type Props={p:Player;run:(action:string)=>void};
/** Ćwiczenia zaklęcia albo zaliczenie: jedna decyzja naraz. */
export function SpellActivity({p,run,a}:Props&{a:ActiveSpell}){
 const s=studyOf(p,a.spell),drills=drillsOf(p,a),i=a.picks.length,d=drills[i],sessions=RULES[a.spell].sessions;
 return <><div className="eyebrow">{a.trial?'ZALICZENIE · PRÓBA '+(i+1)+'/'+drills.length:'ĆWICZENIA '+(s.sessions+1)+'/'+sessions} · {PATHS[SPELL_AIMS[a.spell].path].name.toUpperCase()}</div><h2>{SPELLS[a.spell].icon} {SPELLS[a.spell].name}</h2>
  <p>{a.trial?'Trzy próby bez podpowiedzi. Wystarczą '+TRIALS_NEEDED+' udane, a wynik poznasz na końcu.':'Cel: '+sessionGoal(a.spell,s.sessions)+'.'}</p><blockquote>{d.text}</blockquote>
  {displayOrder(p,a.spell+d.text,d.options.length).map(n=><Action key={i+'-'+n} p={p} run={run} action={'school:answer:'+n} title={d.options[n]}/>)}
  <p className="muted">{a.trial?'Zaliczenie nie zajmuje pory dnia. Po nieudanym wracasz jutro i nic nie tracisz.':'Ćwiczenia liczą się zawsze. Dobra decyzja daje praktykę +'+SESSION_PRACTICE.good+', słabsza +'+SESSION_PRACTICE.weak+'.'}</p></>;
}
/** Krótkie zadanie na początku nauki własnej. */
export function RepeatActivity({p,run,a}:Props&{a:ActiveRepeat}){
 const q=repeatQuestion(p,a);
 return <><div className="eyebrow">{a.verb==='study'?'NAUKA WŁASNA':'ĆWICZENIA'} · {SUBJECTS[a.subject].name.toUpperCase()}</div><h2>Powtórka: {q.lesson}</h2><blockquote>{q.text}</blockquote>
  {displayOrder(p,'powtórka'+q.text,q.options.length).map(n=><Action key={n} p={p} run={run} action={'school:answer:'+n} title={q.options[n]}/>)}</>;
}
/** Zadanie od nauczyciela: najpierw umiejętność, potem wybór bez złej odpowiedzi. */
export function ErrandActivity({p,run,a}:Props&{a:ActiveErrand}){
 const e=ERRANDS[a.mentor][a.tier],second=a.picks.length>0,right=a.picks[0]===e.ask.correct;
 return <><div className="eyebrow">ZADANIE · {MENTORS[a.mentor].name.toUpperCase()} · KROK {second?2:1}/2</div><h2>{e.title}</h2>
  {second?<><p className={right?'good':'warning'}>{right?'Dobrze. ':'Lepiej: „'+e.ask.options[e.ask.correct]+'”. '}{e.ask.why}</p><p>{e.then}</p>{e.ways.map((w,n)=><Action key={'w'+n} p={p} run={run} action={'school:answer:'+n} title={w.text}/>)}<p className="muted">Tu nie ma złej odpowiedzi. Zadanie zajmie {ERRAND_TIME} pory dnia, a Twój wybór zostanie zapamiętany.</p></>
   :<><p>{e.lead}</p><blockquote>{e.ask.text}</blockquote>{displayOrder(p,e.ask.text,3).map(n=><Action key={n} p={p} run={run} action={'school:answer:'+n} title={e.ask.options[n]}/>)}</>}</>;
}
const periods=(n:number)=>n===1?'1 pora dnia':n+' pory dnia';
/** Nauka własna albo ćwiczenia: dwa krótkie zadania, a potem cykl z dokładnie wyliczonym wynikiem. */
export function RepeatActions({p,run,id,verb}:Props&{id:SubjectId;verb:'study'|'drill'}){
 const study=verb==='study',r=schoolOf(p).subjects[id],count=study?r.studies:r.drills,mana=study?'':drillMana(p)+' EM · ',what=study?'wiedza':'praktyka',action='school:'+verb+':'+id,title=study?'Nauka własna':'Ćwiczenia';
 const need=spellNeed(p,id,study?'knowledge':'practice'),have=current(p,id)[study?'knowledge':'practice'];
 const enough=have>=need&&<p className="muted">{need?'Do zaklęć z tego przedmiotu masz już dość: '+what+' '+have+', potrzeba '+need+'.':'Żadne zaklęcie z tego przedmiotu nie czeka teraz na Ciebie.'} Dalsze powtórki pomagają na egzaminie.</p>;
 if(count<REPEAT_TASKS||blocked(p,action)!==null)return <><Action p={p} run={run} action={action} title={title} desc={mana+'1 pora dnia · '+what+' do +'+(study?studyGain(p,count):repeatGain(count))+(repeatTask(p,id,verb)?' · krótkie pytanie z lekcji':'')}/>{r.lessons>0&&enough}</>;
 const plans=Array.from({length:CYCLE},(_,i)=>runCycle(structuredClone(p),id,verb,i+1)),most=plans[CYCLE-1];
 return <div className="cycle"><b>{title}</b><small>{mana&&mana.replace(' · ','')+' za porę · '}Wybierz, ile pór dnia. {what[0].toUpperCase()+what.slice(1)} rośnie tak samo jak przy pojedynczych powtórkach.</small>
  <div className="cycle-row">{plans.map((x,i)=><button key={i} className="secondary" disabled={x.done<=i} aria-label={title+': '+periods(i+1)+', '+what+' +'+x.gain} onClick={()=>run(action+':'+(i+1))}><b>{i+1}</b><small>{x.done>i?'+'+x.gain:'—'}</small></button>)}</div>
  {most.why&&<small className="why">Najwyżej {periods(most.done)}: {most.why.replace(/\.$/,'')}.</small>}{enough}</div>;
}
