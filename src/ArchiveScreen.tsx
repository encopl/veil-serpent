/** Karta charakteru, tytuły i półka ukończonych historii. Wszystko tylko czyta zapisy. */
import React,{createContext,useContext,useState} from 'react';
import {compare,endingTitle,profileName,sameHero,shelf,takenBy,wayName,type Difference} from './archive';
import {PLAYER_ART} from './art';
import {PROFILES,profileOf} from './character';
import {HOUSES} from './data';
import type {Player} from './engine';
import {ChronicleScreen} from './LegacyScreen';
import {TITLES,titlesOf} from './titles';
import {ROMAN,yearOf,type SchoolYear} from './year';
/** Pozostałe postacie na tym urządzeniu. Pusta lista, gdy znacznik jest wyłączony. */
export const Others=createContext<readonly Player[]>([]);
const MARKS='veil-other-lives';
export const marksOn=()=>{try{return localStorage.getItem(MARKS)==='1'}catch{return false}};
const saveMarks=(on:boolean)=>{try{localStorage.setItem(MARKS,on?'1':'0')}catch{/* Prywatne okno: ustawienie działa do zamknięcia gry. */}};
export const othersOf=(p:Player,slots:readonly Player[])=>slots.filter(x=>x.id!==p.id&&!sameHero(x,p));
export function Taken({k}:{k:string}){const names=takenBy(useContext(Others),k);return names.length?<small className="other-life">Tak zdecydowała inna Twoja postać: {names.slice(0,2).join(', ')}{names.length>2&&' i jeszcze '+(names.length-2)}</small>:null}
export function MarksSwitch({on,set}:{on:boolean;set:(on:boolean)=>void}){return <label className="switch"><input type="checkbox" checked={on} onChange={e=>{saveMarks(e.target.checked);set(e.target.checked)}}/><span><b>Pokazuj wybory innych postaci</b><small>Mały dopisek przy decyzji, którą inna Twoja postać już podjęła.</small></span></label>}
/** Kim się stajesz: profil i trzy decyzje, z których wynika. */
export function ProfileCard({p}:{p:Player}){
 const v=profileOf(p);return <><h2>Kim się stajesz</h2>{!v?<p className="muted">Jeszcze za wcześnie, żeby to powiedzieć. Zapytaj po kilku decyzjach.</p>:<article className="school-event profile"><h3>{PROFILES[v.id].name}</h3><p>{PROFILES[v.id].text}</p>{v.why.length>0&&<><small className="eyebrow">Skąd to wiadomo</small><ul>{v.why.map(d=><li key={d.from+d.title}><b>{d.title.replace(/[.]$/,'')}</b><small>{d.from} · rok {ROMAN[d.year as SchoolYear]}</small></li>)}</ul></>}<p className="fine">To opis Twoich decyzji. Niczego nie blokuje i nic nie dodaje.</p></article>}</>;
}
export function Titles({p}:{p:Player}){
 const have=titlesOf(p),left=TITLES.length-have.length;return <><h2>Tytuły</h2>{have.length?<ul className="titles">{have.map(t=><li key={t.id}><b>{t.name}</b><span>{t.text}</span></li>)}</ul>:<p className="muted">Jeszcze żadnego.</p>}{left>0&&<p className="fine">Nieodkryte: {left}. Niektóre wykluczają się nawzajem, więc jedna postać nie zbierze wszystkich.</p>}</>;
}
const Face=({p}:{p:Player})=><span className="crest" style={{color:HOUSES[p.house].color}}><img src={PLAYER_ART[p.portrait]} alt={'Portret '+p.name}/></span>;
const Row=({d,a,b}:{d:Difference;a:string;b:string})=><li><b>{d.title}</b><span>{a}: {d.a??'nie było tego w tej historii'}</span><span>{b}: {d.b??'nie było tego w tej historii'}</span></li>;
const both=(d:Difference)=>d.a!==null&&d.b!==null;
function Compare({a,b}:{a:Player;b:Player}){
 const years=compare(a,b).filter(y=>y.list.length||y.same),names=a.name===b.name?[a.name+' (1)',b.name+' (2)']:[a.name,b.name];
 return <><div className="compare-head">{[a,b].map((p,i)=><div key={p.id}><Face p={p}/><b>{names[i]}</b><small>{HOUSES[p.house].name}</small><small>{wayName(p)}</small><small>{profileName(p)}</small><small>{endingTitle(p)}</small></div>)}</div>
  {years.map(y=><details className="chronicle-year" key={y.year}><summary>Rok {ROMAN[y.year as SchoolYear]} <small>inaczej: {y.list.filter(both).length} · tak samo: {y.same} · tylko jedna postać: {y.list.filter(d=>!both(d)).length}</small></summary><ul className="compare">{y.list.map(d=><Row key={d.title} d={d} a={names[0]} b={names[1]}/>)}</ul></details>)}</>;
}
/** Osobny ekran jednej ukończonej historii. */
export function HistoryScreen({p,all,back,open}:{p:Player;all:readonly Player[];back:()=>void;open:(p:Player)=>void}){
 const [other,setOther]=useState<string|null>(null),rest=all.filter(x=>x.id!==p.id),b=rest.find(x=>x.id===other);
 return <main className="create history"><button className="back" onClick={()=>b?setOther(null):back()}>‹ Wstecz</button>{b?<><div className="eyebrow">DWA RÓŻNE ŻYCIA</div><h1>Porównanie</h1><Compare a={p} b={b}/></>:<><div className="eyebrow">UKOŃCZONA HISTORIA</div><ChronicleScreen p={p}/><ProfileCard p={p}/><Titles p={p}/>
  {rest.length>0&&<><h2>Porównaj z inną postacią</h2>{rest.map(x=><button className="choice" key={x.id} onClick={()=>setOther(x.id)}><span><b>{x.name}</b><small>{HOUSES[x.house].name} · {wayName(x)} · {endingTitle(x)}</small></span><i>›</i></button>)}</>}
  <button className="secondary" onClick={()=>open(p)}>Wróć do zamku tą postacią</button></>}</main>;
}
export function FinishedShelf({list,copies,show,remove}:{list:readonly Player[];copies:(p:Player)=>React.ReactNode;show:(p:Player)=>void;remove:(p:Player)=>void}){
 return list.length?<><h2>Ukończone historie</h2>{list.map(p=><React.Fragment key={p.id}><div className="save finished"><button onClick={()=>show(p)}><Face p={p}/><span><b>{p.name}</b><small>{HOUSES[p.house].name} · {wayName(p)} · {profileName(p)}</small><small className="ending">{endingTitle(p)}</small></span><span>›</span></button><button className="delete" aria-label={'Usuń '+p.name} onClick={()=>remove(p)}>×</button></div>{copies(p)}</React.Fragment>)}</>:null;
}
export {shelf};
