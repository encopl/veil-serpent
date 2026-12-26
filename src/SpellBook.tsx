import React,{useState} from 'react';
import {SPELLS,type SpellId} from './data';
import {SPELL_TAG,TAGS} from './enemies';
import {STUDIES,STUDY_TIME,studyBlocked} from './spellcraft';
import {hasTalent,pathBlocked} from './talents';
import {DarkPanel} from './TermScreen';
import type {Player} from './engine';
const FILTERS=['Znane','Do nauki','Wszystkie'] as const;
export function SpellBook({p,run,train}:{p:Player;run:(a:string)=>void;train:(k:SpellId)=>void}){
 const [filter,setFilter]=useState<typeof FILTERS[number]>('Znane'),[open,setOpen]=useState<SpellId|null>(null);
 const all=Object.keys(SPELLS) as SpellId[],known=(k:SpellId)=>p.spells[k]!==undefined,list=all.filter(k=>filter==='Wszystkie'||(filter==='Znane')===known(k));
 return <section><div className="eyebrow">ARS ARCANA · {all.filter(known).length}/{all.length}</div><h1>Księga zaklęć</h1><p>Dotknij zaklęcia, aby zobaczyć wymagania, kontry i zastosowania.</p>
  <div className="filters" role="tablist">{FILTERS.map(f=><button key={f} role="tab" aria-selected={filter===f} className={filter===f?'active':''} onClick={()=>setFilter(f)}>{f}</button>)}</div>
  {list.map(k=>{const s=SPELLS[k],v=p.spells[k],why=v===undefined&&STUDIES[k]?studyBlocked(p,k):null,on=open===k,mend=pathBlocked(p,'path:mend');return <article className={'spell '+(v===undefined?'locked':'')} key={k}>
   <button className="spell-toggle" aria-expanded={on} onClick={()=>setOpen(on?null:k)}><div className="spell-heading"><span>{s.icon}</span><div><h3>{s.name}</h3><small>{s.category} · {s.cost} EM · trudność {'★'.repeat(s.difficulty)}</small></div></div></button><p>{s.desc}</p>
   {v!==undefined&&<div className="meter"><div><span>Opanowanie</span><b>{v}/100</b></div><div className="track"><i style={{width:v+'%',background:'#c7ac75'}}/></div></div>}
   {on&&<dl><dt>Nauka</dt><dd>{s.unlock}</dd>{SPELL_TAG[k]&&<><dt>Rodzaj</dt><dd>{TAGS[SPELL_TAG[k]!]}</dd></>}<dt>Kontra</dt><dd>{s.counter}</dd><dt>Interakcje</dt><dd>{s.links}</dd>{s.use&&<><dt>Poza walką</dt><dd>{s.use}</dd></>}<dt>Opanowanie</dt><dd>Co 25 punktów wzmacnia efekt. Rośnie przez użycie i ćwiczenia.</dd></dl>}
   {v===undefined?(STUDIES[k]?<button className="secondary" disabled={why!==null} onClick={()=>run('spell:'+k)}>{why??'Naucz się · '+STUDY_TIME}</button>:<small>Poznasz: {s.unlock}</small>):<button className="secondary" disabled={p.location!=='court'||!!p.combat||k==='veil'||p.mana<s.cost||v>=100} onClick={()=>train(k)}>{k==='veil'?'Zakazane na dziedzińcu':v>=100?'Opanowane w pełni':p.location!=='court'?'Ćwiczenia: Dziedziniec':'Ćwicz zaklęcie'}</button>}
   {k==='mend'&&v!==undefined&&hasTalent(p,'soothing')&&<button className="secondary" disabled={mend!==null} onClick={()=>run('path:mend')}>{mend??'Ulecz się poza walką · '+s.cost+' EM'}</button>}</article>})}{!list.length&&<p className="muted">Nie ma tu już żadnych zaklęć.</p>}{p.stage>=1&&<DarkPanel p={p} run={run}/>}</section>;
}
