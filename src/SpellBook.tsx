import React,{useState} from 'react';
import {LOCATIONS,SPELLS,type SpellId} from './data';
import {SPELL_TAG,TAGS} from './enemies';
import {RULES,future as ahead,SPELL_IDS,STAGES,STAGE_NAMES,requirements,sessionGoal,spellStage,studiesHere,studyBlocked,studyOf,studyPath,studyPlace,type Stage} from './spellcraft';
import {hasTalent,pathBlocked} from './talents';
import {DarkPanel} from './TermScreen';
import {FORMS,patronusBlocked,patronusLines} from './patronus';
import type {Player} from './engine';
import {ROMAN,type SchoolYear} from './year';
const FILTERS=['Znane','W nauce','Wszystkie'] as const;
type Kind=typeof SPELLS[SpellId]['category'];
/** Wyszukiwanie bez polskich znaków i wielkości liter. */
export const plain=(t:string)=>t.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/ł/g,'l');
export const matches=(k:SpellId,text:string)=>{const s=SPELLS[k],q=plain(text.trim());return !q||[s.name,s.desc,s.category,SPELL_TAG[k]?TAGS[SPELL_TAG[k]!]:''].some(t=>plain(t).includes(q))};
const actionTitle=(p:Player,k:SpellId)=>spellStage(p,k)==='exam'?'Podejdź do zaliczenia · bez utraty pory dnia':'Ćwiczenia '+(studyOf(p,k).sessions+1)+'/'+RULES[k].sessions+' · 1 pora dnia';
/** Zaklęcia, nad którymi można popracować tu i teraz. */
export function LocationSpells({p,run}:{p:Player;run:(a:string)=>void}){
 const list=studiesHere(p);if(!list.length||p.stage<1)return null;
 return <details className="training"><summary>Nauka zaklęć ({list.length})</summary>{list.map(k=>{const why=studyBlocked(p,k),exam=spellStage(p,k)==='exam';return <button className="choice" key={k} disabled={why!==null} onClick={()=>run('spell:'+k)}><span><b>{SPELLS[k].icon} {SPELLS[k].name}</b><small>{actionTitle(p,k)} · {SPELLS[k].cost} EM</small>{!exam&&<small>Cel: {sessionGoal(k,studyOf(p,k).sessions)}</small>}{why&&<small className="why">{why}</small>}</span><i>›</i></button>})}</details>;
}
function Steps({stage}:{stage:Stage}){const at=STAGES.indexOf(stage);return <ol className="stages" aria-label={'Etap nauki: '+STAGE_NAMES[stage]}>{STAGES.slice(1).map((s,i)=><li key={s} className={i+1<at?'done':i+1===at?'now':''}>{STAGE_NAMES[s]}</li>)}</ol>}
export function SpellBook({p,run,train}:{p:Player;run:(a:string)=>void;train:(k:SpellId)=>void}){
 const [filter,setFilter]=useState<typeof FILTERS[number]>('Znane'),[open,setOpen]=useState<SpellId|null>(null),[kind,setKind]=useState<Kind|null>(null),[text,setText]=useState('');
 const known=(k:SpellId)=>p.spells[k]!==undefined,learning=(k:SpellId)=>!known(k)&&!ahead(p,k)&&spellStage(p,k)!=='undiscovered',all=SPELL_IDS.filter(k=>filter==='Wszystkie'||(filter==='Znane'?known(k):learning(k))),kinds=[...new Set(all.map(k=>SPELLS[k].category))],only=kind&&kinds.includes(kind)?kind:null,list=all.filter(k=>(!only||SPELLS[k].category===only)&&matches(k,text));
 const count=(f:typeof FILTERS[number])=>SPELL_IDS.filter(k=>f==='Wszystkie'||(f==='Znane'?known(k):learning(k))).length;
 return <section><div className="eyebrow">ARS ARCANA · {SPELL_IDS.filter(known).length}/{SPELL_IDS.length}</div><h1>Księga zaklęć</h1><div className="segments three" role="tablist">{FILTERS.map(f=><button key={f} role="tab" aria-selected={filter===f} className={filter===f?'active':''} onClick={()=>setFilter(f)}>{f} ({count(f)})</button>)}</div>
  {all.length>8&&<><input className="search" type="search" value={text} onChange={e=>setText(e.target.value)} placeholder="Szukaj po nazwie, skutku lub rodzaju" aria-label="Szukaj zaklęcia"/>
  <div className="filters" aria-label="Rodzaje zaklęć">{([null,...kinds] as (Kind|null)[]).map(c=><button key={c??'all'} aria-pressed={only===c} className={only===c?'active':''} onClick={()=>setKind(c)}>{c??'Każdy rodzaj'}</button>)}</div></>}
  {list.map(k=>{const s=SPELLS[k],v=p.spells[k],on=open===k,mend=pathBlocked(p,'path:mend'),stage=spellStage(p,k),future=ahead(p,k);return <article className={'spell '+(v===undefined?'locked ':'')+(on?'open':'')} key={k}>
   <button className="spell-toggle" aria-expanded={on} onClick={()=>setOpen(on?null:k)}><div className="spell-heading"><span>{s.icon}</span><div><h3>{s.name}</h3><small>{s.category} · {s.cost} EM · {'★'.repeat(s.difficulty)}</small></div><b className="spell-state">{v!==undefined?v>=100?'✓':v+'%':future?RULE_YEAR(k):stage==='undiscovered'?'':studyBlocked(p,k)===null?'Teraz':STAGE_NAMES[stage]}</b></div></button>{on&&<><p>{s.desc}</p>
   {v!==undefined?<div className="meter"><div><span>Opanowanie</span><b>{v}/100</b></div><div className="track"><i style={{width:v+'%',background:'#c7ac75'}}/></div></div>:!future&&<Steps stage={stage}/>}
   {on&&<dl><dt>Nauka</dt><dd>{studyPath(k)}</dd>{v===undefined&&!future&&<><dt>Wymagania</dt><dd><ul className="needs">{requirements(p,k).map(r=><li key={r.label} className={r.ok?'ok':''}>{r.ok?'✓':'○'} {r.label}</li>)}</ul></dd></>}{SPELL_TAG[k]&&<><dt>Rodzaj</dt><dd>{TAGS[SPELL_TAG[k]!]}</dd></>}<dt>Kontra</dt><dd>{s.counter}</dd><dt>Interakcje</dt><dd>{s.links}</dd>{s.use&&<><dt>Poza walką</dt><dd>{s.use}</dd></>}<dt>Opanowanie</dt><dd>Zaczyna się od zera po poznaniu czaru. Co 25 punktów wzmacnia efekt. Rośnie przez użycie i trening.</dd></dl>}
   {v===undefined?(future?<small>{studyPath(k)}</small>:stage==='undiscovered'?<small>Jeszcze nieodkryte. {studyPath(k)}</small>:<Study p={p} k={k} run={run}/>):<button className="secondary" disabled={p.location!=='court'||!!p.combat||k==='veil'||p.mana<s.cost||v>=100} onClick={()=>train(k)}>{k==='veil'?'Zakazane na dziedzińcu':v>=100?'Opanowane w pełni':p.location!=='court'?'Trening: Dziedziniec':'Trenuj · 1 pora dnia · opanowanie +10'}</button>}
   {k==='patronum'&&v!==undefined&&p.patronus&&<div className="patronus">{patronusLines(p).map(l=><p className="fine left" key={l}>{l}</p>)}<b>Patronus: {FORMS[p.patronus.form].name}</b>{!p.patronus.kept&&<><button className="secondary" onClick={()=>run('patronus:keep')}>To on. Przyjmij tę postać</button><button className="secondary" disabled={patronusBlocked(p,'again')!==null} onClick={()=>run('patronus:again')}>{patronusBlocked(p,'again')??'Przywołaj inne wspomnienie'}</button></>}</div>}
   {k==='mend'&&v!==undefined&&hasTalent(p,'soothing')&&<button className="secondary" disabled={mend!==null} onClick={()=>run('path:mend')}>{mend??'Ulecz się poza walką · '+s.cost+' EM'}</button>}</>}</article>})}{!list.length&&<p className="muted">{all.length?'Nic nie pasuje do wyszukiwania.':filter==='Znane'?'Nie znasz jeszcze żadnego zaklęcia. Zacznij od rozmowy z Lupinem w Wielkiej Sali.':'Nie masz teraz zaklęcia w nauce. Nowe otwierają lekcje i kolejne miesiące.'}</p>}{p.stage>=1&&<DarkPanel p={p} run={run}/>}</section>;
}
/** Zaklęcie z późniejszego roku: w wierszu wystarczy sam rok. */
const RULE_YEAR=(k:SpellId)=>'Rok '+ROMAN[RULES[k].yearMin as SchoolYear];
function Study({p,k,run}:{p:Player;k:SpellId;run:(a:string)=>void}){const why=studyBlocked(p,k);return <button className="secondary" disabled={why!==null} onClick={()=>run('spell:'+k)}>{why??actionTitle(p,k)}{!why&&p.location===studyPlace(k)&&<> · {LOCATIONS[p.location].name}</>}</button>}
