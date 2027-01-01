import React from 'react';
import {NPCS} from './data';
import {NPC_ART,MENTOR_ART,personArt} from './art';
import {MENTORS,MENTOR_IDS,mentorOf,mentorTrust} from './mentors';
import {RELATION_KEYS,RELATION_LIMIT,nameOf,relationOf,type Acquaintance} from './social';
import {known,lastReaction} from './reactions';
import {remark,teacherRemark} from './remarks';
import {yearOf} from './year';
import type {Player} from './engine';
const LABELS={trust:'Zaufanie',respect:'Respekt',fear:'Strach'} as const;
const signed=(n:number)=>n>0?'+'+n:n<0?'−'+Math.abs(n):'0';
/** Pasek od środka: w prawo na plus, w lewo na minus. Liczba obok mówi to samo bez koloru. */
function Gauge({k,n}:{k:keyof typeof LABELS;n:number}){
 const size=Math.min(1,Math.abs(n)/RELATION_LIMIT)*50;
 return <span className={'gauge '+k}><small>{LABELS[k]}</small><b>{signed(n)}</b><i aria-hidden="true"><em style={{width:size+'%',left:(n<0?50-size:50)+'%'}}/></i></span>;
}
/** Zwinięty wiersz: trzy liczby w jednej linijce. */
const Brief=({r}:{r:Record<keyof typeof LABELS,number>})=><small className="brief">{RELATION_KEYS.filter(k=>r[k]!==0).map(k=>LABELS[k]+' '+signed(r[k])).join(' · ')||'Jeszcze się nie znacie'}</small>;
/** Od drugiego roku: pierwszy jest zbyt krótki, żeby ktoś miał o kimś zdanie. */
const opinion=(p:Player,who:Acquaintance)=>yearOf(p)>1?remark(p,who):null;
const portrait=(who:Acquaintance)=>who in NPC_ART?NPC_ART[who as keyof typeof NPC_ART]:personArt(who as Exclude<Acquaintance,'warden'>);
export function Relations({p}:{p:Player}){
 const people=known(p),teachers=MENTOR_IDS.filter(id=>id!=='rook'),met=teachers.filter(id=>mentorTrust(p,id)!==0||mentorOf(p,id).talked||mentorOf(p,id).pupil);
 return <>{people.map(who=>{const r=relationOf(p,who),last=lastReaction(p,who);
   return <details className="person" key={who}><summary><span><img src={portrait(who)} alt={'Portret: '+nameOf(who)} loading="lazy"/></span><div><b>{nameOf(who)}</b>{who in NPCS&&<small>{NPCS[who as keyof typeof NPCS].title}</small>}<Brief r={r}/></div></summary><div className="relation"><div className="gauges">{RELATION_KEYS.map(k=><Gauge key={k} k={k} n={r[k]}/>)}</div>{last?<p>{last.text}<small className="source">{last.quest} · dzień {last.day}</small></p>:<p>Nie macie jeszcze za sobą sprawy, którą by zapamiętano.</p>}{opinion(p,who)&&<p className="opinion"><small>Co o Tobie sądzi</small>{opinion(p,who)}</p>}{who==='warden'&&<small>Jako nauczyciel: zaufanie {signed(mentorTrust(p,'rook'))}</small>}</div></details>})}
  <h3>Nauczyciele</h3>{met.length?met.map(id=><article className="npc relation" key={id}><span><img src={MENTOR_ART[id]} alt={'Portret: '+MENTORS[id].name} loading="lazy"/></span><div><b>{MENTORS[id].name}</b><small>{mentorOf(p,id).pupil?'Twój mentor':'Nauczyciel'}</small><div className="gauges"><Gauge k="trust" n={mentorTrust(p,id)}/></div>{yearOf(p)>1&&(id==='wray'||id==='crewe')&&<p>{teacherRemark(p,id)}</p>}</div></article>):<p className="muted">Żaden nauczyciel nie ma jeszcze o Tobie wyrobionego zdania.</p>}</>;
}
