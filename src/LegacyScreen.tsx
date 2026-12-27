/** Dziedzictwo w trakcie siódmego roku i kronika po finale. Oba ekrany tylko czytają postać. */
import React from 'react';
import {chronicle} from './chronicle';
import type {Player} from './engine';
import {ALLIES,ALLY_IDS,isAlly,mightOf,shadowOf} from './legacy';
import {questOf,questStatus} from './quests';
import {ROMAN,yearOf,type SchoolYear} from './year';
const Stat=({label,value,of}:{label:string;value:number;of?:number})=><div><small>{label}</small><b>{value}{of!==undefined&&<em>/{of}</em>}</b></div>;
/** Kto stanie obok, kto jeszcze może, ile waży potęga i cień. */
export function LegacyPanel({p}:{p:Player}){
 if(yearOf(p)<7||chronicle(p))return null;const by=ALLY_IDS.filter(id=>isAlly(p,id)),away=ALLY_IDS.filter(id=>!by.includes(id)),shadow=shadowOf(p);
 return <details className="training legacy"><summary>Dziedzictwo siedmiu lat</summary><p>Finał liczy wszystko, co wybrano od pierwszej nocy w krypcie. Tu widać, z czym do niego idziesz.</p>
  <div className="legacy-stats"><Stat label="Potęga" value={mightOf(p)} of={100}/><Stat label="Sojusznicy" value={by.length} of={ALLY_IDS.length}/><Stat label="Cień" value={shadow.length}/></div>
  <h4>Staną obok Ciebie</h4>{by.length?<ul>{by.map(id=><li key={id}><b>{ALLIES[id].name}</b> · {ALLIES[id].why}</li>)}</ul>:<p className="muted">Na razie nikt.</p>}
  {away.length>0&&<><h4>Jeszcze nie są z Tobą</h4><ul>{away.map(id=>{const q=questOf(ALLIES[id].quest)!,s=questStatus(p,q);return <li key={id}><b>{ALLIES[id].name}</b> · {ALLIES[id].missing}{['available','active'].includes(s)&&<small className="good">Można to zmienić: „{q.title}”.</small>}</li>})}</ul></>}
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
  <p className="chronicle-last">{c.last}</p></article>;
}
