/** Arena pojedynków: dwie postacie naprzeciw siebie, paski, menu czterech zaklęć i tura opowiedziana krok po kroku. Zasady są w combat.ts, a kolejność komunikatów w arena.ts. */
import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {FoeFigure,HeroFigure} from './ArenaFigure';
import {firstName,known,script,type FxKind,type Side,type Step} from './arena';
import {colorOf,hitAt,runFx} from './arenaFx';
import {DODGE_COST,MAX_FOCUS,THIN,battle,focusNeed,guided,incoming,momentum,moveBlocked,rally,sentinelAspect,sentinelPhase,snapOf,spellCost,tired,type BattleAction,type Beat,type Snap} from './combat';
import {STATUS,STATUS_IDS,type Status,type Statuses} from './combatEffects';
import {SPELLS,type SpellId} from './data';
import {PLANS,planText} from './duelAdapt';
import {STYLES,rivalOf} from './duelStyles';
import {ENEMIES,INTENT_INFO,SENTINEL_PHASES,SPELL_TAG,TAGS,VOLDEMORT_PHASES,type Tag} from './enemies';
import {maxHP,maxMana,type Player} from './engine';
import {KIT,battleSpells,kitOf,pin} from './kit';
import {ALLIES,helpers} from './legacy';
import {questRecord} from './quests';
import {play} from './sound';
import type {Cue} from './soundWaves';
import {hasTalent} from './talents';
import {ROUNDS,TOURNAMENT,roundOf} from './tournament';
import {beatNow} from './travel';
type Menu='root'|'spells'|'moves'|'bag'|'book'|'foe';
type Props={p:Player;calm:boolean;/** Tylko cztery zaklęcia. */four:boolean;save:(p:Player)=>void;leave?:()=>void;status?:string};
const GROUPS=[['Atak',['Ofensywa','Magia zakazana']],['Kontrola',['Kontrola']],['Obrona i wsparcie',['Obrona','Leczenie','Użytkowe']]] as const;
const CUE:Partial<Record<FxKind,Cue>>={focus:'charm',blow:'impact',burst:'cut'};
const ICON:Record<Tag,string>={impact:'✦',fire:'♨',water:'☂',ice:'❄',cut:'✂',mind:'◎',dark:'◈',charm:'✧'};
const SUPPORT={Obrona:['◇','osłona','shield'],Leczenie:['✚','leczenie','heal']} as const;
/** Rodzaj magii na przycisku. Obrona i leczenie mają własne znaki, bo nie trafiają w słabości. */
const kindOf=(k:SpellId):readonly [string,string,FxKind]=>SUPPORT[SPELLS[k].category as keyof typeof SUPPORT]&&k!=='riddikulus'?SUPPORT[SPELLS[k].category as keyof typeof SUPPORT]:SPELL_TAG[k]?[ICON[SPELL_TAG[k]],TAGS[SPELL_TAG[k]],SPELL_TAG[k]]:['✧','pomoc','charm'];
const VERDICT={weak:'bardzo skuteczne',resist:'mało skuteczne',plain:'zwykła siła'} as const;
function Bar({value,max,kind}:{value:number;max:number;kind:'hp'|'em'}){const k=Math.max(0,Math.min(1,value/max));return <i className={'bar '+kind+(kind==='hp'?k<=.2?' low':k<=.5?' mid':'':'')}><b style={{transform:`scaleX(${k})`}}/></i>}
function Chips({of,tell}:{of:Statuses;tell:(s:Status)=>void}){const list=STATUS_IDS.filter(s=>of[s]);return list.length?<span className="chips">{list.map(s=><button key={s} onClick={()=>tell(s)}>{STATUS[s].icon} {STATUS[s].name} {of[s]}</button>)}</span>:null}
export function ArenaScreen({p,calm,four,save,leave,status}:Props){
 const c0=p.combat!,[frozen,setFrozen]=useState<Player|null>(null),busy=frozen!==null,shown=frozen??p,c=shown.combat!,e=ENEMIES[c.kind],name=firstName(p);
 const [view,setView]=useState<Snap>(()=>snapOf(p,c0)),[menu,setMenu]=useState<Menu>('root'),[say,setSay]=useState<{text:string;tone?:string}|null>(null),[pops,setPops]=useState<{id:number;side:Side;n:number}[]>([]),[act,setAct]=useState<Partial<Record<Side,string>>>({}),[down,setDown]=useState<Side|null>(null),[sure,setSure]=useState(false),[fresh,setFresh]=useState(c0.turn===1);
 const scene=useRef<HTMLDivElement>(null),canvas=useRef<HTMLCanvasElement>(null),foeBox=useRef<HTMLDivElement>(null),meBox=useRef<HTMLDivElement>(null),skip=useRef<(()=>void)|null>(null),alive=useRef(true),ids=useRef(0),stopFx=useRef<()=>void>(()=>{}),lock=useRef(false);
 const still=calm||(typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;stopFx.current();skip.current?.()}},[]);
 // Ekran pod spodem nie przyjmuje dotyku ani fokusu, dopóki trwa pojedynek.
 useEffect(()=>{const under=document.getElementById('root');if(!under)return;under.inert=true;return()=>{under.inert=false}},[]);
 useEffect(()=>{if(!busy)setView(snapOf(p,p.combat!))},[p,busy]);
 useLayoutEffect(()=>{if(fresh)setSay({text:ENEMIES[c0.kind].opening})},[]);
 /** Czeka na dotknięcie albo na upływ czasu. */
 const wait=(ms:number)=>new Promise<void>(ok=>{const done=()=>{clearTimeout(t);skip.current=null;ok()},t=setTimeout(done,ms);skip.current=done});
 const tap=()=>{if(skip.current)skip.current();else if(!busy){setFresh(false);setSay(null)}};
 const at=(s:Side)=>{const a=scene.current!.getBoundingClientRect(),b=(s==='foe'?foeBox:meBox).current!.getBoundingClientRect();return {x:b.left-a.left+b.width/2,y:b.top-a.top+b.height*.52}};
 const other=(s:Side):Side=>s==='me'?'foe':'me';
 async function tell(steps:Step[],from:Snap){
  let now=from;
  for(const s of steps){
   if(!alive.current)return;if(s.text)setSay({text:s.text,tone:s.tone});
   const mover:Side=s.fx?.by??'me',target=s.fx?.fly?other(mover):null;
   if(s.move||s.fx)setAct({[mover]:s.move??(s.fx!.fly?'cast':'glow')});
   if(s.fx){play([CUE[s.fx.kind]??s.fx.kind as Cue]);if(!still&&canvas.current){stopFx.current();stopFx.current=runFx(canvas.current,s.fx.kind,at(mover),at(other(mover)),s.fx.fly);await wait(hitAt(s.fx.kind,s.fx.fly))}}
   if(!alive.current)return;
   if(s.after){
    const after=s.after,foe=after.foe+after.shell-now.foe-now.shell,me=after.hp-now.hp,add=([['foe',foe],['me',me]] as const).filter(([,n])=>n!==0).map(([side,n])=>({id:++ids.current,side,n}));
    if(add.length)setPops(x=>[...x.slice(-4),...add]);if(me<0)play(['hit']);setView(after);now=after;
    if(target&&(target==='foe'?foe:me)<0)setAct(a=>({...a,[target]:'hurt'}));
   }
   if(s.end){setDown(s.end==='won'?'foe':'me');play([s.end==='won'?'bell':'dark']);await wait(60000)}else if(s.text)await wait(s.fx||s.move?820:900);
   setAct({});
  }
 }
 async function run(a:BattleAction){
  if(lock.current||moveBlocked(p,a)!==null)return;
  const beats:Beat[]=[],next=battle(p,a,beats);if(next===p)return;if(a==='flee'){save(next);return}
  lock.current=true;setFresh(false);setSure(false);setMenu('root');setFrozen(p);
  // Trwająca walka zapisuje się od razu, zanim ruszy animacja. Ostatni cios zapisuje się po komunikacie o wyniku.
  if(next.combat)save(next);await tell(script(p,next,a,beats),snapOf(p,c0));if(!alive.current)return;
  if(!next.combat){save(next);return}setSay(null);setFrozen(null);lock.current=false;
 }
 const hide=!!(c.hidden||c.me?.confuse),intent=INTENT_INFO[c.intent],seer=hasTalent(p,'insight')||!!c.known||(c.kind==='voldemort'&&questRecord(p,'ch13')?.ending==='pact'),rival=rivalOf(shown,c),phase=c.kind==='sentinel'?SENTINEL_PHASES[sentinelPhase(c)]:c.kind==='voldemort'?VOLDEMORT_PHASES[sentinelPhase(c)]:null,strict=four&&e.tier<3,kit=kitOf(p),all=battleSpells(p),speed=momentum(c),free=!strict||c.turn===1;
 const Spell=({k,wide=false}:{k:SpellId;wide?:boolean})=>{
  const why=moveBlocked(p,k),need=focusNeed(p,k),thin=need>(p.combat!.focus??0),v=known(p,p.combat!,k),[icon,label,tone]=kindOf(k);
  return <button className={'spell-btn'+(wide?' wide':'')} style={{'--type':colorOf(tone)} as React.CSSProperties} disabled={busy||why!==null} onClick={()=>void run(k)}><b className="whole">{SPELLS[k].name}</b><span className="type"><i aria-hidden="true">{icon}</i> {label}</span><em>{spellCost(p,k)} EM{need>0&&<span aria-label={', koncentracja '+need}> {'●'.repeat(need)}</span>}</em><small className={v??''}>{why??(thin?'Brak koncentracji: '+THIN*100+'% siły':v?VERDICT[v]:SPELL_TAG[k]&&tone===SPELL_TAG[k]?'skuteczność nieznana':SPELLS[k].category==='Leczenie'?'przywraca zdrowie':tone==='shield'?'zmniejsza ciosy':'')}</small>{wide&&<small className="desc">{SPELLS[k].desc}</small>}</button>};
 const Move=({a,title,desc,cost}:{a:BattleAction;title:string;desc:string;cost:string})=>{const why=moveBlocked(p,a);return <button className="spell-btn" style={{'--type':'#b9c7b8'} as React.CSSProperties} disabled={busy||why!==null} onClick={()=>void run(a)}><b>{title}</b><em>{cost}</em><small className="desc">{why??desc}</small></button>};
 const tellStatus=(side:'foe'|'me')=>(s:Status)=>{if(!busy)setSay({text:STATUS[s].name+': '+STATUS[s][side]+(side==='me'&&s!=='steady'?' '+STATUS[s].cure:'')})};
 const back=(to:Menu='root')=><button className="arena-back" onClick={()=>setMenu(to)}>‹ Wstecz</button>;
 const idle=<><b>Co zrobi {name}?</b><small>{hide?(c.hidden?e.name+' ma inicjatywę. Osłona lub unik to bezpieczny wybór.':'Dezorientacja ukrywa zamiary rywala.'):intent.name+': '+intent.tip}{tired(p)&&' Zmęczenie: mocne zaklęcia +2 EM.'}</small></>;
 const art=beatNow(p)?.trip.art??(p.location==='dorm'?'common-'+p.house:p.location),sheet=menu==='book'||menu==='foe',watch=p.combat?all.filter(k=>guided(p,k)):[];
 return createPortal(<div className={'arena'+(still?' still':'')+(c.far?' far':'')} role="dialog" aria-modal="true" aria-label={'Pojedynek: '+e.name}>
  <div className="arena-scene" ref={scene} onClick={tap}>
   <div className={'arena-bg location-art '+art} aria-hidden="true"/><div className="arena-floor" aria-hidden="true"/>
   {leave&&<button className="arena-leave" aria-label="Menu główne" disabled={busy} onClick={x=>{x.stopPropagation();leave()}}>‹</button>}
   <div className={'arena-side foe-side '+c.kind+' '+(act.foe??'')+(down==='foe'?' down':'')+(!hide&&!busy&&(c.intent==='guard'||c.intent==='counter')?' guarding':'')} ref={foeBox}><div className="figure"><FoeFigure p={shown} kind={c.kind}/></div></div>
   <div className={'arena-side me-side '+(act.me??'')+(down==='me'?' down':'')} ref={meBox}><div className="figure"><HeroFigure p={p}/></div></div>
   <canvas ref={canvas} aria-hidden="true"/>
   {pops.map(x=><span key={x.id} className={'pop '+x.side+(x.n>0?' up':'')} aria-hidden="true">{x.n>0?'+':'−'}{Math.abs(x.n)}</span>)}
   <div className="plate foe-plate" onClick={x=>x.stopPropagation()}><button className="plate-name" disabled={busy} onClick={()=>setMenu(menu==='foe'?'root':'foe')}><b>{e.name}</b><i aria-label="Opis rywala">ⓘ</i></button>
    <Bar value={view.foe} max={c.max} kind="hp"/><small><span>{c.encounter===TOURNAMENT?ROUNDS[Math.min(ROUNDS.length-1,roundOf(shown))].name:['Trening','Niebezpieczeństwo','Ostateczne starcie'][e.tier-1]}</span><span>{view.foe}/{c.max}{view.shell>0&&' · ◆ '+view.shell}</span></small><Chips of={view.them} tell={tellStatus('foe')}/></div>
   {!busy&&<div className={'intent-chip '+(hide?'':c.intent)}><small>Następny ruch</small><b>{hide?'Nieznany':intent.name}{!hide&&seer&&incoming(p)>0&&' · '+incoming(p)}</b></div>}
   <div className="plate me-plate" onClick={x=>x.stopPropagation()}><span className="plate-name"><b>{name}</b><small>Poziom {p.level}</small></span><Bar value={view.hp} max={maxHP(shown)} kind="hp"/><small><span>PŻ</span><span>{view.hp}/{maxHP(shown)}</span></small><Bar value={view.mana} max={maxMana(shown)} kind="em"/><small><span>EM</span><span>{view.mana}/{maxMana(shown)}</span></small><small><span>Koncentracja</span><span className="dots" aria-label={view.focus+' z '+MAX_FOCUS}>{'●'.repeat(view.focus)}{'○'.repeat(MAX_FOCUS-view.focus)}</span></small><Chips of={view.me} tell={tellStatus('me')}/></div>
  </div>
  <div className="arena-panel">
   <button className={'arena-say '+(say?.tone??'')} onClick={tap} aria-live="polite">{say?<b>{say.text}</b>:idle}{(busy||say)&&<i aria-hidden="true">▾</i>}</button>
   {phase&&!busy&&menu==='root'&&<p className="arena-note"><b>{phase.name}{phase.name==='Żar i Szron'&&' · teraz '+sentinelAspect(c)}.</b> {phase.tip}</p>}
   {rival&&c.plan&&!busy&&menu==='root'&&<p className="arena-note plan"><b>{PLANS[c.plan.id].name}.</b> {planText(c.plan)} {PLANS[c.plan.id].tip}</p>}
   {speed>0&&!busy&&menu==='root'&&<p className="arena-note">{e.name} nabiera rozpędu: +{speed} do ataków.</p>}
   <div className="arena-menu" aria-busy={busy}>
    {menu==='root'||sheet?<div className="arena-grid root"><button className="spells" disabled={busy} onClick={()=>{setSay(null);setMenu('spells')}}><b>Zaklęcia</b><small>{all.length===1?'1 zaklęcie':'Cztery pod ręką'}</small></button><button disabled={busy} onClick={()=>{setSay(null);setMenu('moves')}}><b>Manewry</b><small>Skupienie, unik, dystans</small></button><button disabled={busy} onClick={()=>{setSay(null);setMenu('bag')}}><b>Plecak</b><small>{p.items.tonic?'Napój ×'+p.items.tonic:'Pusty'}</small></button><button disabled={busy||e.tier===3} onClick={()=>{if(sure)void run('flee');else{setSure(true);setSay({text:e.tier===1?'Poddać pojedynek? Dotknij jeszcze raz.':'Wycofać się? Dotknij jeszcze raz.'})}}}><b>{e.tier===1?'Poddaj':'Ucieczka'}</b><small>{e.tier===3?'Wyjście jest zamknięte':sure?'Na pewno?':e.tier===1?'Kończy pojedynek':'Możesz oberwać'}</small></button></div>
    :menu==='spells'?<><div className="arena-grid">{kit.map(k=><Spell key={k} k={k}/>)}{Array.from({length:Math.max(0,Math.min(KIT,all.length)-kit.length)},(_,i)=><button key={'e'+i} className="spell-btn empty" onClick={()=>setMenu('book')}><b>＋</b><small className="desc">Wybierz z księgi</small></button>)}</div><div className="arena-row">{back()}<button className="arena-back" onClick={()=>setMenu('book')}>Księga zaklęć ({all.length}) ›</button></div></>
    :menu==='moves'?<><div className="arena-grid"><Move a="focus" title="Skupienie" cost="+9 EM" desc="+1 koncentracji. Usuwa rozbrojenie i dezorientację."/><Move a="dodge" title="Unik" cost={DODGE_COST+' EM'} desc="Omija szybki atak i urok, osłabia impuls."/><Move a="step" title={c.far?'Doskocz':'Odskocz'} cost="0 EM" desc="Zmienia dystans. Z daleka obrażenia −20%."/>{hasTalent(p,'menace')&&<Move a="menace" title="Zastraszenie" cost="raz" desc="Przygotowany ruch przepada."/>}</div><div className="arena-row">{back()}</div></>
    :<><div className="arena-grid one"><Move a="tonic" title={'Napój regeneracyjny ×'+(p.items.tonic??0)} cost="raz" desc="Przywraca zdrowie i energię. Jeden na pojedynek."/></div><div className="arena-row">{back()}</div></>}
   </div>{status?.startsWith('Błąd')&&<p className="arena-note plan">{status}</p>}
  </div>
  {sheet&&<div className="arena-sheet"><div className="arena-sheet-top"><h2>{menu==='book'?'Księga zaklęć':e.name}</h2><button className="arena-back" onClick={()=>setMenu(menu==='book'?'spells':'root')}>Zamknij</button></div>
   {menu==='book'?<><p className="muted small">{strict?free?'Gwiazdka wybiera czwórkę na ten pojedynek. Po pierwszym ruchu nie da się jej zmienić.':'W tym pojedynku działa tylko wybrana czwórka.':'Gwiazdka ustawia zaklęcie pod ręką. Pozostałe też możesz rzucić, prosto stąd.'}</p>{watch.length>0&&<p className="muted small">Nauczyciel czuwa: {watch.map(k=>SPELLS[k].name).join(' i ')} działa tu mimo braku opanowania.</p>}
    {GROUPS.map(([title,cats])=>{const list=all.filter(k=>(cats as readonly string[]).includes(SPELLS[k].category));return list.length?<React.Fragment key={title}><h3>{title}</h3>{list.map(k=>{const on=kit.includes(k);return <div className="book-row" key={k}><button className={'star'+(on?' on':'')} aria-pressed={on} aria-label={(on?'Zdejmij z czwórki: ':'Dodaj do czwórki: ')+SPELLS[k].name} disabled={!free} onClick={()=>save(pin(p,k))}>{on?'★':'☆'}</button>{strict&&!on?<div className="spell-btn wide off"><b>{SPELLS[k].name}</b><em>{spellCost(p,k)} EM</em><small className="desc">{SPELLS[k].desc}</small></div>:<Spell k={k} wide/>}</div>})}</React.Fragment>:null})}</>
   :<><p>{e.desc}</p>{phase&&<p><b>{phase.name}.</b> {phase.tip}</p>}{rival&&<p><b>{STYLES[rival.style].name}.</b> {rival.sign} {STYLES[rival.style].tip}{c.breath!==undefined&&c.breath<=2&&c.intent!=='rest'?' Ciężko oddycha.':''}</p>}<h3>Rodzaje magii</h3><div className="type-table">{(Object.keys(TAGS) as Tag[]).map(t=>{const sample=(Object.keys(SPELL_TAG) as SpellId[]).find(k=>SPELL_TAG[k]===t&&(SPELLS[k].category==='Ofensywa'||SPELLS[k].category==='Kontrola'||SPELLS[k].category==='Magia zakazana'))!,v=known(p,c,sample);return <span key={t} style={{'--type':colorOf(t)} as React.CSSProperties}><i aria-hidden="true">{ICON[t]}</i> {TAGS[t]}<small className={v??''}>{v?VERDICT[v]:'?'}</small></span>})}</div><p className="muted small">Skuteczność odkrywasz w walce. Po pierwszej wygranej zostaje w pamięci.</p>
    {c.kind==='voldemort'&&(()=>{const h=helpers(p),r=rally(h.length);return <p>{h.length?'Obok Ciebie: '+h.map(a=>ALLIES[a].name).join(', ')+'. '+(r.at>1?'Co drugą turę wkraczają dwie osoby.':'Co '+(r.every===2?'drugą':'trzecią')+' turę ktoś wkracza.'):'Nikt nie stoi obok Ciebie.'}</p>})()}<h3>Ostatnie wydarzenia</h3><ul className="events">{c.log.map((t,i)=><li key={i}>{t}</li>)}</ul></>}</div>}
 </div>,document.body);
}
