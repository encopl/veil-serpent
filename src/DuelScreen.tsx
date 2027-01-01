import React,{useState} from 'react';
import {SPELLS,type SpellId} from './data';
import {DODGE_COST,THIN,focusNeed,tired,MAX_FOCUS,incoming,momentum,rally,moveBlocked,sentinelAspect,sentinelPhase,spellCost,guided,usableSpells,type BattleAction} from './combat';
import {STATUS,STATUS_IDS,type Statuses} from './combatEffects';
import {ENEMIES,INTENT_INFO,SENTINEL_PHASES,TAGS,VOLDEMORT_PHASES} from './enemies';
import {ENCOUNTERS,ENCOUNTER_IDS,HELP_TIME,HELP_XP,TRAINING,doneEncounter,encounterBlocked,encounterOf} from './encounters';
import {combatReady,hasTalent} from './talents';
import {periodsLabel} from './calendar';
import {NPC_ART,foeArt,heroArt,personArt} from './art';
import type {Player} from './engine';
import {ALLIES,helpers} from './legacy';
import {questRecord} from './quests';
import {STYLES,rivalOf} from './duelStyles';
import {PLANS,planText} from './duelAdapt';
import {yearOf} from './year';
import {reviewOf,type DuelRecord} from './duelReview';
const FACES:Partial<Record<string,string>>={duel:NPC_ART.dorian,ginny:personArt('ginny'),cedric:personArt('cedric'),hermione:personArt('hermione'),cho:personArt('cho'),fred:personArt('fred'),harry:personArt('harry'),ron:personArt('ron'),luna:personArt('luna'),neville:NPC_ART.mira,lupin:NPC_ART.warden,percy:personArt('percy'),malfoy:NPC_ART.dorian,mcgonagall:personArt('wray'),flitwick:personArt('marrin'),hagrid:personArt('hagrid'),sprout:personArt('brant'),snape:personArt('crewe'),dumbledore:personArt('dumbledore')};
/** Odbicie ma twarz gracza, odwróconą i chłodną. */
const faceOf=(p:Player,kind:string)=>kind==='mirror'?heroArt(p.portrait,yearOf(p)):FACES[kind]??foeArt(kind);
const GLYPH:Record<string,string>={duel:'⚔',cato:'⚔',linnea:'◇',perrin:'∞',snare:'❦',books:'▤',tonks:'✺',bill:'✠',moody:'◉'};
/** Kolejność: co drugą turę, co trzecią, co drugą po dwie osoby. */
const HELP=['Co drugą turę ktoś z nich wkracza.','Co trzecią turę ktoś z nich wkracza.','Co drugą turę wkraczają dwie osoby naraz.'];
const GROUPS=[['Ofensywa','Magia zakazana'],['Kontrola'],['Obrona','Leczenie','Użytkowe']] as const,GROUP_NAMES=['Atak','Kontrola','Obrona i wsparcie'];
function Effects({of,side}:{of:Statuses|undefined;side:'foe'|'me'}){
 const list=STATUS_IDS.filter(s=>of?.[s]);if(!list.length)return null;
 return <ul className={'effects '+side}>{list.map(s=><li key={s}><b>{STATUS[s].icon} {STATUS[s].name}</b><span>{of![s]}</span><small>{STATUS[s][side]}{side==='me'&&s!=='steady'&&' '+STATUS[s].cure}</small></li>)}</ul>;
}
export function DuelScreen({p,cast}:{p:Player;cast:(a:BattleAction)=>void}){
 const [help,setHelp]=useState(false);const c=p.combat;if(!c)return null;const e=ENEMIES[c.kind],hide=(c.hidden||c.me?.confuse),intent=INTENT_INFO[c.intent],phase=c.kind==='sentinel'?SENTINEL_PHASES[sentinelPhase(c)]:c.kind==='voldemort'?VOLDEMORT_PHASES[sentinelPhase(c)]:null,seer=hasTalent(p,'insight')||!!c.known||(c.kind==='voldemort'&&questRecord(p,'ch13')?.ending==='pact'),speed=momentum(c),rival=rivalOf(p,c),focus=c.focus??0;
 const Move=({a,title,desc,cost,need=0}:{a:BattleAction;title:string;desc:string;cost?:string;need?:number})=>{const why=moveBlocked(p,a),thin=need>focus;return <button className="move" disabled={why!==null} onClick={()=>cast(a)}><b>{title}</b><em>{cost}{need>0&&<span className={thin?'thin':''} aria-label={', koncentracja '+need}> {'●'.repeat(need)}</span>}</em>{thin&&!why&&<small className="thin">Brak koncentracji: {THIN*100}% siły</small>}{(help||why)&&<small className={why?'why':''}>{why??desc}</small>}</button>};
 const spells=usableSpells(p).filter(k=>combatReady(p,k)&&(k!=='riddikulus'||c.kind==='boggart'));
 return <><div className="foe"><div className={'foe-face '+c.kind} aria-hidden="true">{faceOf(p,c.kind)?<img src={faceOf(p,c.kind)} alt=""/>:GLYPH[c.kind]}</div><div><span className="eyebrow">{['TRENING','NIEBEZPIECZEŃSTWO','BOSS'][e.tier-1]} · TURA {c.turn}</span><h2>{e.name}</h2></div></div>
  <div className="meter"><div><span>Zdrowie przeciwnika</span><b>{c.hp}/{c.max}</b></div><div className="track"><i style={{width:100*c.hp/c.max+'%',background:'#c88278'}}/></div></div>
  {!!c.shell&&<p className="shell">◆ Powłoka: {c.shell}</p>}
  {phase&&<div className="phase"><b>{phase.name}{phase.name==='Żar i Szron'&&' · teraz '+sentinelAspect(c)}</b><small>{phase.tip}</small></div>}
  {rival&&(c.plan?<div className="phase plan" role="status"><small>{rival.tell}</small><b>{PLANS[c.plan.id].name}</b><small>{planText(c.plan)} {PLANS[c.plan.id].tip} Jeszcze {c.plan.left===1?'1 tura':c.plan.left+' tury'}.</small></div>:<details className="rival"><summary>{STYLES[rival.style].name}{c.breath!==undefined&&c.breath<=2&&c.intent!=='rest'?' · ciężko oddycha':''}</summary><p>{rival.sign} {STYLES[rival.style].tip}</p></details>)}
  <div className={'intent '+(hide?'':c.intent)}><small>Następny ruch</small><b>{hide?'Nieznany':intent.name}{!hide&&seer&&' · siła '+incoming(p)}</b><small>{hide?(c.hidden?'Przeciwnik przejął inicjatywę. Osłona lub unik to bezpieczny wybór.':'Dezorientacja ukrywa zamiary.'):intent.tip}</small></div>
  <Effects of={c.foe} side="foe"/>{c.kind==='voldemort'&&<p className="muted small">{helpers(p).length?'Obok Ciebie: '+helpers(p).map(a=>ALLIES[a].name).join(', ')+'. '+HELP[rally(helpers(p).length).every-2+(rally(helpers(p).length).at>1?2:0)]:'Nikt nie stoi obok Ciebie.'}</p>}{(seer||c.scouted)&&<p className="muted small">Słabości: {e.weak.map(t=>TAGS[t]).join(', ')||'brak'}{seer&&' · Odporności: '+(e.resist.map(t=>TAGS[t]).join(', ')||'brak')}</p>}
  <div className="stance"><span>Koncentracja <b aria-label={(c.focus??0)+' z '+MAX_FOCUS}>{'●'.repeat(c.focus??0)}{'○'.repeat(MAX_FOCUS-(c.focus??0))}</b></span><span>{c.far?'Na dystans':'W zwarciu'}</span></div>
  {spells.some(k=>guided(p,k))&&<p className="muted small">Nauczyciel czuwa: {spells.filter(k=>guided(p,k)).map(k=>SPELLS[k].name).join(' i ')} działa tu mimo braku opanowania. Poza nadzorem najpierw trzeba je poznać.</p>}
  {tired(p)&&<p className="warning small">Zmęczenie: zaawansowane zaklęcia kosztują teraz 2 EM więcej.</p>}
  {speed>0&&<p className="warning small">Przeciwnik nabiera rozpędu: +{speed} do ataków.</p>}
  <Effects of={c.me} side="me"/>
  <div className="battle-log" aria-live="polite">{c.log.slice(0,5).map((v,i)=><p key={i}>{v}</p>)}</div>
  <div className="moves"><Move a="focus" title="Skupienie" cost="+9 EM" desc="+1 koncentracji. Usuwa rozbrojenie i dezorientację."/><Move a="dodge" title="Unik" cost={DODGE_COST+' EM'} desc="Omija szybki atak i urok, osłabia impuls. +1 koncentracji."/><Move a="step" title={c.far?'Doskocz':'Odskocz'} cost="0 EM" desc="Zmienia dystans. Na dystans obrażenia maleją o 20%."/>{!!p.items.tonic&&<Move a="tonic" title={'Napój ×'+p.items.tonic} cost="raz" desc="Przywraca zdrowie i energię."/>}{hasTalent(p,'menace')&&<Move a="menace" title="Zastraszenie" cost="raz" desc="Przygotowany ruch przepada."/>}</div>
  {GROUPS.map((g,i)=>{const list=spells.filter(k=>(g as readonly string[]).includes(SPELLS[k].category));return list.length?<React.Fragment key={i}><h3>{GROUP_NAMES[i]}</h3><div className="moves">{list.map(k=><Move key={k} a={k} title={SPELLS[k].icon+' '+SPELLS[k].name} cost={spellCost(p,k)+' EM'} need={focusNeed(p,k)} desc={SPELLS[k].desc}/>)}</div></React.Fragment>:null})}
  <button className="secondary" onClick={()=>setHelp(!help)}>{help?'Ukryj opisy ruchów':'Pokaż opisy ruchów'}</button><p className="muted small">Przy pełnej koncentracji następny atak jest o połowę silniejszy i przebija osłonę. Zaklęcia z ● zużywają tyle koncentracji, ile pokazuje znak.</p>
  {e.tier<3&&<button className="secondary" onClick={()=>cast('flee')}>{e.tier===1?'Poddaj pojedynek':'Wycofaj się'}</button>}</>;
}
/** Krótka analiza po walce. Zamyka się jednym dotknięciem. */
export function DuelReview({d,close}:{d:DuelRecord;close:()=>void}){
 const r=reviewOf(d);return <article className="school-event duel-review" aria-label="Analiza pojedynku"><div className="eyebrow">ANALIZA POJEDYNKU</div><h3>{r.title}</h3>
  {r.cause&&<p>{r.cause}</p>}{r.good.length>0&&<><b>Co zadziałało</b><ul>{r.good.map(t=><li key={t}>{t}</li>)}</ul></>}
  {(r.error||r.missed)&&<><b>Co kosztowało najwięcej</b><ul>{[r.error,r.missed].filter(t=>t!==null).map(t=><li key={t}>{t}</li>)}</ul></>}
  {r.tip&&<p className="muted">{r.tip}</p>}<button className="secondary" onClick={close}>Zamknij analizę</button></article>;
}
/** Spotkania i przeciwnicy dostępni w bieżącej lokacji. */
export function LocationEncounters({p,run,duel}:{p:Player;run:(a:string)=>void;duel:(k:typeof TRAINING[number])=>void}){
 const here=ENCOUNTER_IDS.filter(id=>ENCOUNTERS[id].location===p.location&&!doneEncounter(p,id)&&encounterOf(id)!.need(p)===null);
 return <>{here.map(id=>{const e=encounterOf(id)!,act=(k:string)=>'enc:'+id+':'+k,why=(k:string)=>encounterBlocked(p,act(k));return <article className="school-event danger" key={id}><h3>{e.title}</h3><p>{e.text}</p><small>{['','Trening','Niebezpieczne spotkanie','Boss'][ENEMIES[e.enemy].tier]} · {ENEMIES[e.enemy].desc}</small>
   {[...e.alternatives.map((a,i)=>[String(i),a.title,a.desc+(a.spell?' · '+SPELLS[a.spell].cost+' EM':'')]),['fight','Stań do walki: '+ENEMIES[e.enemy].name,'Starcie turowe · nagroda taka sama jak za inne rozwiązania'],['help','Zawołaj profesora Lupina','Bez wymagań · '+periodsLabel(HELP_TIME)+' · '+HELP_XP+' doświadczenia']].map(([k,t,d])=><button className="choice" key={k} disabled={why(k)!==null} onClick={()=>run(act(k))}><span><b>{t}</b><small>{d}</small>{why(k)&&<small className="why">{why(k)}</small>}</span><i>›</i></button>)}</article>})}
  {p.location==='court'&&<details className="training"><summary>Pojedynki treningowe ({TRAINING.length})</summary>{TRAINING.map(k=>{const done=p.flags.includes(k==='duel'?'duel-win':'win:'+k);return <button className="choice" key={k} onClick={()=>duel(k)}><span><b>{GLYPH[k]} {ENEMIES[k].name}{done&&' ✓'}</b><small>{ENEMIES[k].desc}</small></span><i>›</i></button>})}</details>}</>;
}
