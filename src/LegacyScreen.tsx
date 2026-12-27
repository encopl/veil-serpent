/** Dziedzictwo w trakcie siódmego roku i kronika po finale. Oba ekrany tylko czytają postać. */
import React from 'react';
import {chronicle} from './chronicle';
import type {Player} from './engine';
import {BOND_STATES,STATE_NAMES} from './bonds';
import {ALLIES,ALLY_IDS,bond,isAlly,mightOf,shadowOf,type AllyId} from './legacy';
import {mendingOf} from './mending';
import {questOf,questStatus} from './quests';
import {ROMAN,yearOf,type SchoolYear} from './year';
const Stat=({label,value,of}:{label:string;value:number;of?:number})=><div><small>{label}</small><b>{value}{of!==undefined&&<em>/{of}</em>}</b></div>;
/** Jedna osoba: czy przyjdzie, na czym stoi Wasza relacja i co z niej pamięta. Bez punktów, bo ich nikt nie liczy na głos. */
function Bond({p,id,comes}:{p:Player;id:AllyId;comes:boolean}){
 const v=bond(p,id),a=ALLIES[id],q=questOf(a.quest)!,s=questStatus(p,q),open=s==='available'||s==='active',mend=mendingOf(p,id);
 const lines=[...v.open.slice(0,2).map(h=>({text:h.text,kind:'open'})),...v.healed.slice(0,1).map(h=>({text:h.text+' To już naprawione.',kind:'healed'})),...v.good.map(text=>({text,kind:'good'}))].slice(0,3);
 const next=comes?null:mend==='late'?'Na naprawę jest już za późno.':mend==='later'?'Czeka na prawdę i na czyn.':mend?'Najpierw prawda, potem czyn: „'+mend.open+'”.':open?'Jest jeszcze wspólna sprawa: „'+q.title+'”.':null;
 return <li className={'bond '+v.state}><b>{a.name}</b> <span className="bond-state">{comes&&v.state==='conditional'?'Przyjdzie, ale patrzy uważnie':STATE_NAMES[v.state]}</span>
  <ul>{lines.length?lines.map(l=><li key={l.text} className={l.kind}>{l.text}</li>):<li>{comes?a.why:a.missing}</li>}</ul>{next&&<small className={mend==='late'?'why':'good'}>{next}</small>}</li>;
}
/** Kto przyjdzie i dlaczego, ile waży potęga i cień. */
export function LegacyPanel({p}:{p:Player}){
 if(yearOf(p)<7||chronicle(p))return null;const rank=(id:AllyId)=>BOND_STATES.indexOf(bond(p,id).state),sorted=[...ALLY_IDS].sort((a,b)=>rank(a)-rank(b)),by=sorted.filter(id=>isAlly(p,id)),rest=sorted.filter(id=>!by.includes(id)),away=rest.filter(id=>rank(id)<3),against=rest.filter(id=>rank(id)>=3),shadow=shadowOf(p);
 const group=(title:string,ids:AllyId[],comes=false)=>ids.length>0&&<><h4>{title}</h4><ul className="bonds">{ids.map(id=><Bond key={id} p={p} id={id} comes={comes}/>)}</ul></>;
 return <details className="training legacy"><summary>Dziedzictwo: kto przyjdzie i dlaczego</summary><p>Ludzie pamiętają, co naprawdę się między Wami zdarzyło. Jedna miła rozmowa nie zamyka dużej krzywdy.</p>
  <div className="legacy-stats"><Stat label="Potęga" value={mightOf(p)} of={100}/><Stat label="Sojusznicy" value={by.length} of={ALLY_IDS.length}/><Stat label="Cień" value={shadow.length}/></div>
  {by.length?group('Staną obok Ciebie',by,true):<><h4>Staną obok Ciebie</h4><p className="muted">Na razie nikt.</p></>}
  {group('Jeszcze się wahają',away)}{group('Nie przyjdą',against)}
  {shadow.length>0&&<><h4>Cień, który On zna</h4><ul>{shadow.map(t=><li key={t}>{t}</li>)}</ul></>}</details>;
}
/** Epilog. Każde zdanie wynika z decyzji, która naprawdę zapadła. */
export function ChronicleScreen({p}:{p:Player}){
 const c=chronicle(p);if(!c)return null;const years=[...new Set(c.pages.map(x=>x.year))];
 return <article className={'chronicle '+c.tone}><header><span className="eyebrow">KRONIKA SIEDMIU LAT</span><h2>{p.name}</h2><p className="chronicle-title">{c.title}</p><div className="legacy-stats"><Stat label="Potęga" value={c.might} of={100}/><Stat label="Sojusznicy" value={c.allies} of={ALLY_IDS.length}/><Stat label="Cień" value={c.shadow}/></div></header>
  <section className="epilogue"><h3>Co było dalej</h3>{c.epilogue.map(x=><div key={x.title}><h4>{x.title}</h4>{x.text.split('\n').map(t=><p key={t}>{t}</p>)}</div>)}</section>
  <section><h3>Co się z nimi stało</h3><ul className="fates">{c.people.map(x=><li key={x.name} className={x.by?'by':''}><b>{x.name}</b><span>{x.text}</span></li>)}</ul></section>
  <section><h3>Siedem lat</h3><p className="chronicle-lens">{c.lens}</p></section>
  {years.map(y=><details className="chronicle-year" key={y} open={y===7}><summary>Rok {ROMAN[y as SchoolYear]}</summary><section>{c.pages.filter(x=>x.year===y).map(x=><p key={x.title}><b>{x.title}.</b> {x.text}</p>)}{c.notes[y]&&<p className="chronicle-note">{c.notes[y]}</p>}</section></details>)}
  {c.profile.length>0&&<section><h3>Dyplom</h3>{c.profile.map(t=><p key={t}>{t}</p>)}</section>}
  {c.traces.length>0&&<details className="chronicle-year"><summary>Co po Tobie zostało w zamku</summary><section>{c.traces.map(t=><p key={t}>{t}</p>)}</section></details>}
  <p className="chronicle-last">{c.last}</p></article>;
}
