/** Nocny spacer: to samo płótno co za dnia, ale z patrolami, kryjówkami i jednym znaleziskiem. Zasady są w night.ts i nightRun.ts. */
import React,{useEffect,useRef,useState} from 'react';
import {calendar} from './calendar';
import type {Player} from './engine';
import {guardsFor,nextFind,nightBlocked,nightOf,riskOf} from './night';
import {HOME,NightRun} from './nightRun';
import {CAT,FINDS} from './nightTexts';
import {riskLine} from './regulations';
import {BOMB_TEXT} from './shopTexts';
import {bombsOf} from './shops';
import {T,solid} from './walk';
import {WalkScene,type Scene,type Target} from './walkScene';
import {yearOf,yearTime} from './year';
/** Zaproszenie w pokoju wspólnym. Pokazuje całe ryzyko przed wyjściem. */
export function NightBoard({p,run}:{p:Player;run:(a:string)=>void}){
 if(p.location!=='dorm'||yearOf(p)<2||p.stage<1)return null;const r=nightOf(p),find=nextFind(p),why=nightBlocked(p,'night:go');
 return <details className="school-event night"><summary><b>Nocny spacer</b><small>{r.found} z {FINDS.length} znalezisk · raz w miesiącu</small></summary>{find?<><p>{find.hint} Trzeba tam dojść i wrócić tak, żeby nikt Cię nie zobaczył.</p>{guardsFor(r.found).map(g=><p className="fine left" key={g}>{riskLine(p,riskOf(g))}</p>)}<p className="fine left">{CAT} Patrole chodzą zawsze tą samą drogą. Lumos pokazuje więcej, ale widać je z daleka.{bombsOf(p)>0?' Łajnobomby w kieszeni: '+bombsOf(p)+'.':''}</p><button className="choice" disabled={why!==null} onClick={()=>run('night:go')}><span><b>Wymknij się na korytarz</b><small>1 pora dnia · znalezisko, doświadczenie i trochę wprawy w Lumos</small>{why&&<small className="why">{why}</small>}</span><i>›</i></button></>:<p>Zamek pokazał Ci już wszystkie swoje nocne miejsca.</p>}
  {r.found>0&&<ul className="night-finds">{FINDS.slice(0,r.found).map(f=><li key={f.id}><b>{f.name}</b> {f.text}</li>)}</ul>}</details>;
}
export function NightScreen({p,calm,run,leave,status}:{p:Player;calm:boolean;run:(a:string)=>void;leave:()=>void;status:string}){
 const canvas=useRef<HTMLCanvasElement>(null),box=useRef<HTMLDivElement>(null),knob=useRef<HTMLDivElement>(null),meter=useRef<HTMLElement>(null),scene=useRef<WalkScene|null>(null),[night]=useState(()=>new NightRun(nightOf(p).found));
 const [near,setNear]=useState<Target|null>(null),[lumos,setLumos]=useState(false),[paused,setPaused]=useState(true),[found,setFound]=useState(false),[hidden,setHidden]=useState(false),[say,setSay]=useState(''),[bombed,setBombed]=useState(false),done=useRef(false);
 const month=calendar(yearTime(p)).month,light=lumos&&p.spells.light!==undefined;
 const state:Scene={house:p.house,hero:p.portrait,period:3,snow:month>=3&&month<=5,lumos:light,calm,cryptOpen:p.flags.includes('crypt-open'),folk:[],marks:new Map(),stop:paused,night};
 const end=(a:string)=>{if(done.current)return;done.current=true;run(a)};
 const use=(t:Target)=>{if(t.kind!=='night')return;const k=t.spot.kind;if(k==='hide'){night.hidden=t.spot.id;const s=scene.current!;if(!solid(t.spot.x,t.spot.y)){s.me.x=t.spot.x;s.me.y=t.spot.y}setHidden(true)}else if(k==='find'){night.found=true;setFound(true);setSay('Masz to. Teraz wróć do pokoju wspólnego.')}else if(night.found)end('night:won');else setPaused(true)};
 const bomb=()=>{const s=scene.current;if(!s||bombed||!bombsOf(p))return;setBombed(true);night.lure(s.me.x,s.me.y);setSay(BOMB_TEXT.used);run('night:bomb')};
 const live=useRef({use,end});live.current={use,end};
 useEffect(()=>{
  let cry=-9;const s=new WalkScene(canvas.current!,state,{x:HOME[0]*T,y:HOME[1]*T,dir:'left'},{near:setNear,use:t=>live.current.use(t),zone:()=>{},stick:k=>{const e=knob.current;if(!e)return;e.hidden=!k;if(k){e.style.left=k.x+'px';e.style.top=k.y+'px';(e.firstChild as HTMLElement).style.transform=`translate(${k.dx}px,${k.dy}px)`}},
   night:n=>{const e=meter.current;if(e){e.style.width=n.alarm*100+'%';e.dataset.hot=String(n.alarm>.5)}setHidden(!!n.hidden);if(n.meow!==cry){cry=n.meow;setSay('Pani Norris miauczy. Filch już idzie.')}if(n.caught)live.current.end('night:caught:'+n.caught)}});
  scene.current=s;(canvas.current as HTMLCanvasElement&{walk?:WalkScene}).walk=s;setNear(s.near);const watch=new ResizeObserver(()=>s.resize());watch.observe(box.current!);
  const away=()=>{if(document.hidden)setPaused(true)};document.addEventListener('visibilitychange',away);
  return()=>{document.removeEventListener('visibilitychange',away);watch.disconnect();s.destroy();scene.current=null};
 },[]);
 useEffect(()=>{scene.current?.set(state)});
 useEffect(()=>{if(!say)return;const t=setTimeout(()=>setSay(''),4200);return()=>clearTimeout(t)},[say]);
 const find=FINDS[night.index],spot=near?.kind==='night'?near.spot:null,label=!spot?'…':hidden&&spot.kind==='hide'?'Ukryto':spot.label;
 return <div className={'walk'+(calm?' still':'')} ref={box}>
  <canvas ref={canvas} tabIndex={0} role="application" aria-label="Nocny spacer. Strzałki prowadzą postać, spacja używa tego, co obok."/>
  <header className="walk-top" inert={paused}><button className="icon-btn" onClick={()=>setPaused(true)} aria-label="Przerwa">Ⅱ</button><div className="walk-place"><b>Nocny spacer</b><small>{found?'Wróć do pokoju wspólnego.':find.hint}</small><i className="walk-bar night-bar" role="img" aria-label="Czujność patrolu"><b ref={meter} style={{width:0}}/></i></div></header>
  <div className="walk-stick" ref={knob} hidden><i/></div>
  <div className="walk-pad" inert={paused}>{p.spells.light!==undefined&&<button aria-pressed={light} onClick={()=>setLumos(!lumos)}>Lumos</button>}{bombsOf(p)>0&&!bombed&&<button onClick={bomb} aria-label={BOMB_TEXT.name+'. Masz '+bombsOf(p)}>Bomba</button>}<button className="walk-act" disabled={!spot||(hidden&&spot.kind==='hide')} onClick={()=>scene.current?.use()} aria-label={spot?label+': '+spot.name:'Nic w pobliżu'}>{label}</button></div>
  <span className="walk-status night-say" role="status">{/Błąd/.test(status)?status:hidden?'Nikt Cię tu nie widzi.':say}</span>
  {paused&&<section className="walk-sheet" role="dialog" aria-label="Nocny spacer"><div className="walk-sheet-top"><h2>Nocny spacer</h2></div><p>{found?'Znalezisko jest Twoje. Zostaje droga do pokoju wspólnego.':find.hint}</p><p className="muted">Omijaj światło latarni. Pasek u góry pokazuje, jak blisko jest wpadka. Kryjówki mają niebieski krąg, a cel oznacza „✦”.</p><button className="choice" onClick={()=>setPaused(false)}><span><b>{night.time?'Idź dalej':'Ruszaj na palcach'}</b><small>Przerwa zatrzymuje patrole.</small></span><i>›</i></button><button className="secondary" onClick={()=>end('night:back')}>Zakończ noc bez znaleziska</button><button className="secondary" onClick={leave}>Menu główne</button></section>}
 </div>;
}
