import React,{useState} from 'react';
import {MILESTONES,SPEC_IDS,SPECIALIZATIONS,TIERS,affinity,earnedPoints,rankOf,type SpecId} from './specializations';
import {COST,RESET_COINS,TALENTS,freePoints,hasTalent,pathBlocked,treeOf,type TalentId} from './talents';
import {yearOf} from './year';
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
export function PathScreen({p,run}:Props){
 const [open,setOpen]=useState<SpecId|null>(()=>[...SPEC_IDS].sort((a,b)=>affinity(p,b)-affinity(p,a))[0]);const reset=pathBlocked(p,'path:reset'),runes=pathBlocked(p,'path:runes');
 return <><p>Biegłość rośnie sama, gdy działasz w danym stylu. Możesz łączyć ścieżki, a dom żadnej nie zamyka.</p>
  <div className="points"><b>{freePoints(p)}</b><span>Wolne punkty talentów<small>Zdobyte: {earnedPoints(p)}</small></span></div>
  {SPEC_IDS.map(id=>{const s=SPECIALIZATIONS[id],v=affinity(p,id);return <article key={id} className={'path '+(open===id?'open':'')} style={{'--spec':s.color} as React.CSSProperties}>
   <button className="path-head" aria-expanded={open===id} onClick={()=>setOpen(open===id?null:id)}><span aria-hidden="true">{s.icon}</span><div><b>{s.name}</b><small>{rankOf(v)}</small><div className="track"><i style={{width:v+'%',background:s.color}}/></div></div><b>{v}</b></button>
   {open===id&&<div className="path-body"><p>{s.desc}</p><small>Rozwija: {s.hint}</small><Tree p={p} run={run} spec={id}/></div>}</article>})}
  {hasTalent(p,'old-runes')&&<button className="choice" disabled={runes!==null} onClick={()=>run('path:runes')}><span><b>Zbadaj dawne runy</b><small>Jednorazowo · 1 pora dnia</small>{runes&&<small className="why">{runes}</small>}</span><i>›</i></button>}
  <details><summary>Skąd biorą się punkty talentów</summary>{MILESTONES.filter(m=>!m.year||yearOf(p)>=m.year).map(m=><p key={m.id}>{m.done(p)?'✓':'○'} {m.label}</p>)}<p className="muted">Trening i powtórki nie dają punktów.</p></details>
  <button className="choice" disabled={reset!==null} onClick={()=>run('path:reset')}><span><b>Przemyśl swoją drogę</b><small>Zwraca wszystkie punkty · 2 pory dnia · {RESET_COINS} sykli</small>{reset&&<small className="why">{reset}</small>}</span><i>›</i></button></>;
}
