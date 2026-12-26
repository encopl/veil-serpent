import React from 'react';
import {LOCATIONS,SPELLS,type Location} from './data';
import {personArt} from './art';
import {PEOPLE} from './people';
import {choiceVisible,questBlocked,questOf,questRecord,questScene,questsWith,sceneText,strengths,type Quest} from './quests';
import type {Player} from './engine';
const Giver=({q}:{q:Quest})=><img src={personArt(q.giver)} alt={'Portret: '+PEOPLE[q.giver]} loading="lazy"/>;
const parts=(p:Player,q:Quest)=>{const n=questRecord(p,q.id)?.choices.length??0;return q.steps.length>1?'Scena '+(n+1):'Krótka sprawa'};
function Scene({p,q,run}:{p:Player;q:Quest;run:(a:string)=>void}){
 const s=questScene(p,q)!;
 return <><h4>{s.title}</h4><p>{sceneText(p,s)}</p>{s.choices.map((c,i)=>{if(!choiceVisible(p,c))return null;const a='q:'+q.id+':'+s.id+':'+i,why=questBlocked(p,a),by=strengths(p,c.need);
  return <button className="choice" key={a} disabled={why!==null} onClick={()=>run(a)}><span><b>{c.title}</b><small>{c.desc}{c.spell&&' · '+SPELLS[c.spell].cost+' EM'}{c.fight&&' · starcie'}</small>{by.length>0&&<small className="strength">Dzięki Tobie: {by.join(', ')}</small>}{why&&<small className="why">{why}</small>}</span><i>›</i></button>})}</>;
}
/** Questy, których bieżąca scena rozgrywa się tutaj. Rozpoczęte są otwarte, nowe czekają zwinięte. */
export function LocationQuests({p,run}:{p:Player;run:(a:string)=>void}){
 const here=(s:'active'|'available')=>questsWith(p,s).filter(q=>questScene(p,q)!.location===p.location);
 const head=(q:Quest,label:string)=><><Giver q={q}/><span><small className="eyebrow">{label}</small><b>{q.title}</b><small>{PEOPLE[q.giver]}</small></span></>;
 return <>{here('active').map(q=><article className="school-event quest" key={q.id+questRecord(p,q.id)!.step}><div className="quest-head">{head(q,'QUEST · '+parts(p,q).toUpperCase())}</div><Scene p={p} q={q} run={run}/></article>)}
  {here('available').map(q=><details className="school-event quest" key={q.id}><summary className="quest-head">{head(q,'NOWY QUEST')}<i>›</i></summary><Scene p={p} q={q} run={run}/></details>)}</>;
}
/** Plan szkolny: aktywny krok, osoba i miejsce. */
export function QuestList({p,go}:{p:Player;go:(l:Location)=>void}){
 const row=(q:Quest,state:string)=>{const s=questScene(p,q)!,here=s.location===p.location,shut=s.location==='crypt'&&!p.flags.includes('crypt-open');
  return <button className="choice quest-row" key={q.id} disabled={shut} onClick={()=>go(s.location)}><Giver q={q}/><span><b>{q.title}</b><small>{state} · {PEOPLE[q.giver]}</small><small>{LOCATIONS[s.location].name}{here&&' · jesteś tutaj'}</small>{shut&&<small className="why">Krypta jest zamknięta.</small>}</span><i>›</i></button>};
 const active=questsWith(p,'active'),open=questsWith(p,'available');if(!active.length&&!open.length)return null;
 return <>{active.length>0&&<><h3>Questy w toku</h3>{active.map(q=>row(q,questScene(p,q)!.title))}</>}{open.length>0&&<><h3>Ktoś Cię szuka</h3>{open.map(q=>row(q,'Nowy quest'))}</>}</>;
}
export function QuestJournal({p}:{p:Player}){
 const active=questsWith(p,'active'),done=Object.entries(p.quests??{}).filter(([id,r])=>r.step===null&&questOf(id)).sort((a,b)=>b[1].day-a[1].day);if(!active.length&&!done.length)return null;
 return <><h2>Questy</h2>{active.map(q=>{const s=questScene(p,q)!;return <article className="npc" key={q.id}><span><Giver q={q}/></span><div><b>{q.title}</b><small>{PEOPLE[q.giver]} · od dnia {questRecord(p,q.id)!.started}</small><p>{q.summary}</p><small>Teraz: {s.title} ({LOCATIONS[s.location].name})</small></div></article>})}
  {done.length>0&&<details className="training"><summary>Ukończone questy ({done.length})</summary>{done.map(([id,r])=>{const q=questOf(id)!,e=q.endings.find(x=>x.id===r.ending)!;return <article className="quest-done" key={id}><b>{q.title} · {e.title}</b><small>{PEOPLE[q.giver]} · dzień {r.day}</small><p>{e.text}</p></article>})}</details>}</>;
}
