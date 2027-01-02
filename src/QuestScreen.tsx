import type {PersonId} from './people';
import {fieldCost} from './way';
import {foresee} from './foresight';
import {Taken} from './ArchiveScreen';
import {reactionTo} from './character';
import React,{useState} from 'react';
import {placeShut} from './travel';
import {LOCATIONS,SPELLS,type Location} from './data';
import {SPECIALIZATIONS} from './specializations';
import {POTIONS} from './craft';
import {personArt} from './art';
import {PEOPLE} from './people';
import {choiceVisible,questBlocked,questRecord,questScene,questsWith,sceneLater,sceneText,strengths,wayEcho,type Quest} from './quests';
import {ROMAN,type SchoolYear} from './year';
import {CATEGORIES,OFFERS,categoryOf,countBy,hints,inOrder,journal,questsHere,trackedQuest,type Category,type JournalStatus} from './questJournal';
import type {Player} from './engine';
const Giver=({q}:{q:Quest})=><img src={personArt(q.giver)} alt={'Portret: '+PEOPLE[q.giver]} loading="lazy"/>;
const parts=(p:Player,q:Quest)=>{const n=questRecord(p,q.id)?.choices.length??0;return q.size!=='short'?'Scena '+(n+1):'Krótka sprawa'};
function Scene({p,q,run}:{p:Player;q:Quest;run:(a:string)=>void}){
 const s=questScene(p,q)!,later=sceneLater(p,s);if(later)return <><h4>{s.title}</h4><p className="muted">{later}</p></>;const first=reactionTo(p,q.id,s.id);
 return <><h4>{s.title}</h4>{wayEcho(p,q)&&<p className="echo">{wayEcho(p,q)}</p>}{first&&<p className="echo">{first}</p>}<p>{sceneText(p,s)}</p>{s.choices.map((c,i)=>{if(!choiceVisible(p,c))return null;const a='q:'+q.id+':'+s.id+':'+i,why=questBlocked(p,a),by=strengths(p,c.need);
  return <button className="choice" key={a} disabled={why!==null} onClick={()=>run(a)}><span><b>{c.title}</b><small>{c.desc}{c.spell&&' · '+fieldCost(p,c.spell)+' EM'}{c.need?.way&&' · droga: '+c.need.way.map(w=>SPECIALIZATIONS[w].name).join(', ')}{c.potion&&' · zużywa: '+POTIONS[c.potion].name}{c.fight&&' · starcie'}</small>{foresee(p,q,c).map(t=><small className="strength" key={t}>{t}</small>)}{by.length>0&&<small className="strength">Dzięki Tobie: {by.join(', ')}</small>}<Taken k={q.id+'/'+s.id+':'+i}/>{why&&<small className="why">{why}</small>}</span><i>›</i></button>})}</>;
}
/** Questy, których bieżąca scena rozgrywa się tutaj. Rozpoczęte są otwarte, najwyżej trzy nowe czekają zwinięte, a reszta mieści się pod jednym przyciskiem. */
export function LocationQuests({p,run,who}:{p:Player;run:(a:string)=>void;/** Tylko questy tej osoby. */who?:PersonId}){
 const here=questsHere(p),mine=(q:Quest)=>!who||q.giver===who,active=here.active.filter(mine),offers=(who?[...here.offers,...here.rest]:here.offers).filter(mine),rest=who?[]:here.rest,tracked=trackedQuest(p)?.id;
 const head=(q:Quest,label:string)=><><Giver q={q}/><span><small className="eyebrow">{q.id===tracked?'★ ':''}{label}</small><b>{q.title}</b><small>{PEOPLE[q.giver]}</small></span></>;
 const offer=(q:Quest)=><details className="school-event quest" key={q.id} open={who&&active.length+offers.length===1?true:undefined}><summary className="quest-head">{head(q,q.size==='chapter'?'NOWY ROZDZIAŁ':'NOWY QUEST')}<i>›</i></summary><Scene p={p} q={q} run={run}/></details>;
 return <>{active.map(q=><article className="school-event quest" key={q.id+questRecord(p,q.id)!.step}><div className="quest-head">{head(q,(q.size==='chapter'?'ROZDZIAŁ · ':'QUEST · ')+parts(p,q).toUpperCase())}</div><Scene p={p} q={q} run={run}/></article>)}
  {offers.map(offer)}{rest.length>0&&<details className="training more-quests"><summary>Pozostałe sprawy w tym miejscu ({rest.length})</summary>{rest.map(offer)}</details>}</>;
}
const shut=(p:Player,l:Location)=>placeShut(p,l)!==null;
/** Plan szkolny: aktywny krok, osoba i miejsce. */
export function QuestList({p,go}:{p:Player;go:(l:Location)=>void}){
 const row=(q:Quest,state:string)=>{const s=questScene(p,q)!,here=s.location===p.location;
  return <button className="choice quest-row" key={q.id} disabled={shut(p,s.location)} onClick={()=>go(s.location)}><Giver q={q}/><span><b>{q.id===trackedQuest(p)?.id?'★ ':''}{q.title}</b><small>{state} · {PEOPLE[q.giver]}</small><small>{LOCATIONS[s.location].name}{here&&' · jesteś tutaj'}</small>{shut(p,s.location)&&<small className="why">{placeShut(p,s.location)}</small>}</span><i>›</i></button>};
 const active=inOrder(p,questsWith(p,'active')),open=inOrder(p,questsWith(p,'available')),fresh=(q:Quest)=>row(q,q.size==='chapter'?'Nowy rozdział':'Nowy quest');if(!active.length&&!open.length)return null;
 return <>{active.length>0&&<><h3>Questy w toku</h3>{active.map(q=>row(q,sceneLater(p,questScene(p,q)!)??questScene(p,q)!.title))}</>}{open.length>0&&<><h3>Ktoś Cię szuka</h3>{open.slice(0,OFFERS).map(fresh)}{open.length>OFFERS&&<details className="training more-quests"><summary>Pozostałe sprawy ({open.length-OFFERS})</summary>{open.slice(OFFERS).map(fresh)}</details>}</>}</>;
}
const STATUS:[JournalStatus,string][]=[['active','W toku'],['available','Czekają'],['finished','Ukończone']];
const EMPTY:Record<JournalStatus,string>={active:'Żadna sprawa nie jest teraz w toku.',available:'Nikt Cię teraz nie szuka. Nowe sprawy pojawią się z czasem.',finished:'Jeszcze żadna sprawa nie ma zakończenia.'};
/** Dziennik questów. Otwieranie, filtrowanie i śledzenie nie zużywa pory dnia. */
export function QuestJournal({p,go,track}:{p:Player;go:(l:Location)=>void;track:(id:string)=>void}){
 const [status,setStatus]=useState<JournalStatus>((['active','available','finished'] as const).find(s=>countBy(p,s))??'active'),[category,setCategory]=useState<Category|'all'>('all');
 if(!STATUS.some(([s])=>countBy(p,s)))return null;
 const list=journal(p,{status,category}),years=[...new Set(list.map(q=>(q.start.year??1) as SchoolYear))].sort((a,b)=>b-a),tracked=trackedQuest(p)?.id,present=(Object.keys(CATEGORIES) as Category[]).filter(c=>countBy(p,status,c)>0);
 return <><div className="segments three" role="tablist" aria-label="Stan questów">{STATUS.map(([s,label])=><button key={s} role="tab" aria-selected={status===s} className={status===s?'active':''} onClick={()=>{setStatus(s);setCategory('all')}}>{label} ({countBy(p,s)})</button>)}</div>
  {present.length>1&&<div className="filters" aria-label="Kategorie questów">{(['all',...present] as const).map(c=><button key={c} className={category===c?'active':''} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c==='all'?'Wszystkie':CATEGORIES[c]}</button>)}</div>}
  {!list.length&&<p className="muted">{EMPTY[status]}</p>}
  {status==='finished'?years.map(y=><details className="training year-group" key={y} open={y===years[0]}><summary>Rok {ROMAN[y]} <small>{list.filter(q=>(q.start.year??1)===y).length}</small></summary>{list.filter(q=>(q.start.year??1)===y).map(entry)}</details>):list.map(entry)}</>;
 function entry(q:Quest){const r=questRecord(p,q.id),s=questScene(p,q);
   if(!s){const e=q.endings.find(x=>x.id===r!.ending);return <details className="quest-entry done" key={q.id}><summary><Giver q={q}/><span><b>{q.title}</b><small>{e?.title} · dzień {r!.day}</small></span></summary><p>{e?.text}</p><small>{PEOPLE[q.giver]} · {CATEGORIES[categoryOf(q)]}</small></details>}
   const need=hints(p,q),here=s.location===p.location;
   return <article className="quest-entry" key={q.id}><div className="quest-top"><Giver q={q}/><span><b>{q.title}</b><small>{PEOPLE[q.giver]} · {CATEGORIES[categoryOf(q)]}{r?' · od dnia '+r.started:''}</small></span></div><p>{q.summary}</p>
    <small>{r?'Teraz: '+s.title+' ('+LOCATIONS[s.location].name+')':'Czeka: '+LOCATIONS[s.location].name}</small>{sceneLater(p,s)?<small className="why">{sceneLater(p,s)}</small>:need.length>0&&<small className="why">Dodatkowa droga wymaga: {need.join('; ')}</small>}
    <div className="quest-tools"><button aria-pressed={q.id===tracked} className={q.id===tracked?'active':''} onClick={()=>track(q.id)}>{q.id===tracked?'★ Śledzisz':'☆ Śledź'}</button>{here?<span>Jesteś na miejscu</span>:shut(p,s.location)?<span>{placeShut(p,s.location)}</span>:<button onClick={()=>go(s.location)}>Idź: {LOCATIONS[s.location].name}</button>}</div></article>}
}
