import React,{useState} from 'react';
import {MILESTONES,SPEC_IDS,SPECIALIZATIONS,TIERS,affinity,earnedPoints,rankOf,type SpecId} from './specializations';
import {COST,RESET_COINS,TALENTS,freePoints,hasTalent,pathBlocked,treeOf,type TalentId} from './talents';
import {yearOf} from './year';
import {PERKS,SKILLS,type SkillYear} from './skills';
import {HEAD_TALK,SKILL_COST,WAYS,WAY_YEAR,pairOf,skillsOf,wayOf} from './way';
import type {Player} from './engine';
type Props={p:Player;run:(action:string)=>void};
function Node({p,id,on,pick}:{p:Player;id:TalentId;on:boolean;pick:()=>void}){
 const known=hasTalent(p,id),open=pathBlocked(p,'path:learn:'+id)===null;
 return <button className={'talent '+(known?'known ':open?'open ':'closed ')+(on?'on':'')} aria-expanded={on} onClick={pick}><span aria-hidden="true">{known?'✦':open?'✧':'·'}</span><b>{TALENTS[id].name}</b><small>{known?'Poznany':COST[TALENTS[id].tier]+' pkt'}</small></button>;
}
function Tree({p,run,spec}:Props&{spec:SpecId}){
 const [picked,setPicked]=useState<TalentId>(treeOf(spec)[0]);const t=TALENTS[picked],why=pathBlocked(p,'path:learn:'+picked);
 return <div className="tree">{TIERS.map((tier,i)=>{const row=treeOf(spec).filter(x=>TALENTS[x].tier===i),reached=affinity(p,spec)>=tier.need;return <div key={tier.name} className={'tier '+(reached?'reached':'')}><small>{tier.name} · biegłość {tier.need}</small><div className={row.length>1?'fork':''}>{row.map((x,n)=><React.Fragment key={x}>{n>0&&<em>albo</em>}<Node p={p} id={x} on={picked===x} pick={()=>setPicked(x)}/></React.Fragment>)}</div></div>})}
  <article className="school-event" aria-live="polite"><h3>{t.name}</h3><p>{t.desc}</p>{t.excludes&&<small>Wyklucza się z talentem: {TALENTS[t.excludes].name}</small>}{!hasTalent(p,picked)&&<button className="primary" disabled={why!==null} onClick={()=>run('path:learn:'+picked)}>{why??'Poznaj talent'} <span>{COST[t.tier]} pkt</span></button>}</article></div>;
}
/** Opis drogi: co umie, co jej ciąży i pytanie, na które nie ma jednej odpowiedzi. */
function WayText({id}:{id:SpecId}){const w=WAYS[id];return <><p><b>Umiesz:</b> {w.able}</p><p><b>Ciąży:</b> {w.weak}</p><p><b>Pytanie:</b> {w.question}</p></>}
function WayPick({p,run}:Props){
 const [on,setOn]=useState<SpecId|null>(null),now=wayOf(p);
 return <div className="ways">{SPEC_IDS.filter(id=>id!==now).map(id=>{const s=SPECIALIZATIONS[id],why=pathBlocked(p,'path:way:'+id);return <article key={id} className={'path '+(on===id?'open':'')} style={{'--spec':s.color} as React.CSSProperties}>
  <button className="path-head" aria-expanded={on===id} onClick={()=>setOn(on===id?null:id)}><span aria-hidden="true">{s.icon}</span><div><b>{s.name}</b><small>Biegłość {affinity(p,id)} · {rankOf(affinity(p,id))}</small></div><b>{on===id?'−':'+'}</b></button>
  {on===id&&<div className="path-body"><WayText id={id}/><button className="primary" disabled={why!==null} onClick={()=>run('path:way:'+id)}>{why??'To moja droga'} <span>{now?'2 pory':'1 pora'}</span></button></div>}</article>})}</div>;
}
const YEARS:readonly [SkillYear,string][]=[[4,'IV'],[5,'V'],[6,'VI'],[7,'VII']];
/** Umiejętności drogi: w każdym roku od czwartego jedna z dwóch, poza walką. */
function Skills({p,run}:Props){
 const way=wayOf(p)!,mine=skillsOf(p);
 return <><h3>Umiejętności drogi</h3><p className="muted small">W latach IV–VII wybierasz jedną z dwóch. Każda kosztuje {SKILL_COST} punkty i działa poza walką.</p>{YEARS.map(([y,label])=>{const pair=pairOf(way,y),got=pair.find(x=>mine.includes(x));return <div className="skill-year" key={y}><small>Rok {label}</small>{pair.filter(x=>!got||x===got).map(x=>{const s=SKILLS[x],why=pathBlocked(p,'path:skill:'+x);return got?<div className="skill known" key={x}><b>✦ {s.name}</b><small>{PERKS[s.perk]}</small></div>:<button className="choice" key={x} disabled={why!==null} onClick={()=>run('path:skill:'+x)}><span><b>{s.name}</b><small>{s.text}</small><small>{PERKS[s.perk]}</small>{why&&<small className="why">{why}</small>}</span><i>›</i></button>})}</div>})}</>;
}
function Way({p,run}:Props){
 const now=wayOf(p);if(yearOf(p)<WAY_YEAR)return null;
 if(!now)return <article className="school-event"><span className="eyebrow">GŁÓWNA DROGA</span><h3>Jeszcze niewybrana</h3><p>Opiekun domu czeka na rozmowę w pokoju wspólnym. Bez głównej drogi możesz poznać tylko jeden talent Mistrza i nie masz umiejętności drogi. Nic nie nagli.</p></article>;
 const s=SPECIALIZATIONS[now];return <article className="school-event way" style={{'--spec':s.color} as React.CSSProperties}><span className="eyebrow">GŁÓWNA DROGA</span><h3>{s.icon} {s.name}</h3><WayText id={now}/><Skills p={p} run={run}/>
  <details><summary>Zmień drogę</summary><p className="fine left">Raz w roku, we wrześniu, w pokoju wspólnym. Trwa 2 pory dnia. Talenty zostają, a punkty za umiejętności starej drogi wracają. Kronika zapamięta zmianę.</p><WayPick p={p} run={run}/></details></article>;
}
/** Rozmowa z opiekunem domu, od września trzeciego roku. Można ją odłożyć na dowolnie długo. */
export function WayBoard({p,run}:Props){
 if(p.location!=='dorm'||yearOf(p)<WAY_YEAR||wayOf(p)||p.stage<1)return null;
 return <details className="school-event"><summary><b>Rozmowa z opiekunem domu</b> <small>Główna droga · można odłożyć</small></summary><p>{HEAD_TALK[p.house]}</p><p className="fine left">Droga daje talenty Mistrza, cztery umiejętności i własne sceny. Nie mówi nic o tym, czy ktoś jest dobry. Zmienisz ją raz w roku, we wrześniu.</p><WayPick p={p} run={run}/></details>;
}
export function PathScreen({p,run}:Props){
 const [open,setOpen]=useState<SpecId|null>(()=>[...SPEC_IDS].sort((a,b)=>affinity(p,b)-affinity(p,a))[0]);const reset=pathBlocked(p,'path:reset'),runes=pathBlocked(p,'path:runes');
 return <><p>Biegłość rośnie sama, gdy działasz w danym stylu. Możesz łączyć ścieżki, a dom żadnej nie zamyka.</p>
  <Way p={p} run={run}/>
  <div className="points"><b>{freePoints(p)}</b><span>Wolne punkty talentów<small>Zdobyte: {earnedPoints(p)}</small></span></div>
  {SPEC_IDS.map(id=>{const s=SPECIALIZATIONS[id],v=affinity(p,id);return <article key={id} className={'path '+(open===id?'open':'')} style={{'--spec':s.color} as React.CSSProperties}>
   <button className="path-head" aria-expanded={open===id} onClick={()=>setOpen(open===id?null:id)}><span aria-hidden="true">{s.icon}</span><div><b>{s.name}</b><small>{rankOf(v)}</small><div className="track"><i style={{width:v+'%',background:s.color}}/></div></div><b>{v}</b></button>
   {open===id&&<div className="path-body"><p>{s.desc}</p><small>Rozwija: {s.hint}</small><Tree p={p} run={run} spec={id}/></div>}</article>})}
  {hasTalent(p,'old-runes')&&<button className="choice" disabled={runes!==null} onClick={()=>run('path:runes')}><span><b>Zbadaj dawne runy</b><small>Jednorazowo · 1 pora dnia</small>{runes&&<small className="why">{runes}</small>}</span><i>›</i></button>}
  <details><summary>Skąd biorą się punkty talentów</summary>{MILESTONES.filter(m=>!m.year||yearOf(p)>=m.year).map(m=><p key={m.id}>{m.done(p)?'✓':'○'} {m.label}</p>)}<p className="muted">Trening i powtórki nie dają punktów.</p></details>
  <button className="choice" disabled={reset!==null} onClick={()=>run('path:reset')}><span><b>Przemyśl swoją drogę</b><small>Zwraca wszystkie punkty · 2 pory dnia · {RESET_COINS} sykli</small>{reset&&<small className="why">{reset}</small>}</span><i>›</i></button></>;
}
