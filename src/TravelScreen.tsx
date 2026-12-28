/** Zgoda na wyjścia, wyjazdy, herbata i pamiątki. Ekrany czytają stan i wysyłają akcje `trip:`; reguły są w travel.ts. */
import {fieldCost} from './way';
import React from 'react';
import {personArt} from './art';
import {SPELLS} from './data';
import {POTIONS} from './craft';
import type {PersonId} from './people';
import {villageEarly,WEEKEND,PERMIT_WAYS,TEA_COST,teaCost,tripCost,beatNow,keepsakes,permitted,teaGuests,travelBlocked,travelOf,tripWhen,tripsAhead,tripsNow,type PermitWay} from './travel';
import {WEEK,calendar} from './calendar';
import {nameOf,type Acquaintance} from './social';
import {tripMemory} from './tripMemory';
import type {Player} from './engine';
type Run=(a:string)=>void;
/** Osoby z relacji i osoby z portretów mają różne klucze tylko w przypadku Lupina. */
const face=(who:Acquaintance)=>personArt((who==='warden'?'rook':who) as PersonId);
function Act({title,desc,why,onClick,img}:{title:string;desc:string;why:string|null;onClick:()=>void;img?:string}){return <button className={'choice'+(img?' with-face':'')} disabled={why!==null} onClick={onClick}>{img&&<img src={img} alt="" loading="lazy"/>}<span><b>{title}</b><small>{desc}</small>{why&&<small className="why">{why}</small>}</span><i>›</i></button>}
/** Trwający wyjazd zajmuje cały ekran, jak lekcja albo walka. */
export function TripScreen({p,run}:{p:Player;run:Run}){
 const now=beatNow(p);if(!now)return null;const {trip,who,index,beat}=now,report=p.school?.report,memory=tripMemory(p,trip.id,index,who);
 return <><div className="eyebrow">WYJAZD · {trip.title.toUpperCase()}</div><ol className="stages three">{trip.beats.map((b,i)=><li key={b.title} className={i<index?'done':i===index?'now':''} aria-current={i===index?'step':undefined}>{i+1}</li>)}</ol>
  {report&&<div className="trip-report">{report.lines.map((l,i)=><p key={i} className={i?'fine left':''}>{l}</p>)}</div>}
  <h2>{beat.title}</h2><p>{beat.text}</p><div className="aside"><img src={face(who)} alt={'Portret: '+nameOf(who)}/><p>{beat.asides[who]}{memory&&<><br/><i>{memory}</i></>}</p></div>
  {beat.choices.map((c,i)=><Act key={c.title} title={c.title} desc={(c.spell?SPELLS[c.spell].name+' · '+fieldCost(p,c.spell)+' EM · ':c.potion?POTIONS[c.potion].name+' · ':'')+c.desc} why={travelBlocked(p,'trip:pick:'+index+':'+i)} onClick={()=>run('trip:pick:'+index+':'+i)}/>)}</>;
}
function Permit({p,run}:{p:Player;run:Run}){
 if(permitted(p)||villageEarly(p))return null;
 return <details className="school-event"><summary><b>Zgoda na wyjścia do Hogsmeade</b></summary><p>McGonagall trzyma w ręku formularz i wieczne pióro. „Podpis opiekuna, na dole. Bez podpisu wieś jest dla Ciebie widokiem z okna”.</p>{(Object.keys(PERMIT_WAYS) as PermitWay[]).map(w=>{const why=travelBlocked(p,'trip:permit:'+w);return <Act key={w} title={PERMIT_WAYS[w].title} desc={PERMIT_WAYS[w].desc} why={why&&!PERMIT_WAYS[w].desc.startsWith('Wymaga')?why:why?'Jeszcze nie teraz.':null} onClick={()=>run('trip:permit:'+w)}/>})}</details>;
}
function Trips({p,run}:{p:Player;run:Run}){
 const open=tripsNow(p),ahead=tripsAhead(p);if(!open.length&&!ahead.length)return null;
 return <>{open.map(t=><details className="school-event trip" key={t.id}><summary><b>{t.title}</b><small>{t.place} · 4 pory{t.cost?' · '+tripCost(p,t)+' sykli':''}</small></summary><p>{t.summary}</p>{t.group&&<p className="fine left">Na ferie można wybrać jeden wyjazd w roku.</p>}<p className="fine left">Z kim jedziesz?</p>{t.who.map(w=><Act key={w} img={face(w)} title={nameOf(w)} desc="Wspólna droga zmienia Waszą relację" why={travelBlocked(p,'trip:go:'+t.id+':'+w)} onClick={()=>run('trip:go:'+t.id+':'+w)}/>)}</details>)}
  {ahead.length>0&&<details className="training"><summary>Zapowiedziane wyjazdy ({ahead.length})</summary>{ahead.map(t=><p className="fine left" key={t.id}><b>{t.title}</b>: {tripWhen(t)}{t.cost?', '+tripCost(p,t)+' sykli':''}. {t.summary}</p>)}</details>}</>;
}
function Tea({p,run}:{p:Player;run:Run}){
 const guests=teaGuests(p),taken=Object.values(travelOf(p).tea).includes(Math.floor(p.time/WEEK));
 return <details className="training craft"><summary>Trzy Miotły: herbata we dwoje{taken?' · za miesiąc':''}</summary>{taken?<p className="fine left">Stolik na ten weekend już był Wasz.</p>:!guests.length?<p className="fine left">Najpierw zrób coś razem z kimś, kogo chcesz zaprosić.</p>:guests.map(w=><Act key={w} img={face(w)} title={nameOf(w)} desc={TEA_COST+' sykli · 1 pora · zaufanie +2'} why={travelBlocked(p,'trip:tea:'+w)} onClick={()=>run('trip:tea:'+w)}/>)}</details>;
}
export function LocationTravel({p,run}:{p:Player;run:Run}){
 if(p.stage<1)return null;const c=calendar(p.time);
 return <>{p.location==='hall'&&<><Trips p={p} run={run}/><Permit p={p} run={run}/></>}{p.location==='village'&&<>{c.weekday>=WEEKEND&&<p className="muted">Wieś zostaje otwarta do niedzielnego wieczoru.</p>}<Tea p={p} run={run}/></>}</>;
}
export function Keepsakes({p}:{p:Player}){
 const list=keepsakes(p);if(!list.length)return null;
 return <><h2>Pamiątki</h2>{list.map(k=><details className="item trip" key={k.trip.id}><summary><b>{k.keepsake}</b><small>{k.about}</small></summary><p className="fine left">{k.trip.title}, {nameOf(k.done.who)}, dzień {k.done.day}. {k.text}</p></details>)}</>;
}
