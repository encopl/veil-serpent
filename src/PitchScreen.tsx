/** Ekran meczu 2D: płótno, drążek i przyciski. Zasady są w pitch.ts, a obraz w pitchDraw.ts. */
import React,{useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {HOUSES,type House} from './data';
import type {Player} from './engine';
import {FOULS,STEP,aimed,batTarget,createSim,inRange,meOf,nearestBludger,stepSim,type Input,type PitchEvent,type Setup,type Sim} from './pitch';
import {KIT,advance,burst,draw,fit,radar,type View} from './pitchDraw';
import {POSITIONS,seatsOf} from './quidditch';
import type {Position} from './quidditchTexts';
import type {Settings} from './settings';
import {play} from './sound';
import {SwitchRow} from './SwitchRow';
import {yearOf} from './year';
export type PitchResult={us:number;them:number;snitch?:boolean;a:number;b:number};
type Props={setup:Setup;calm:boolean;slow:boolean;setSlow:(v:boolean)=>void;/** Zapis po bramce i co kilkanaście sekund. */mark?:(t:number,us:number,them:number)=>void;leave:{title:string;go:()=>void};done:(r:PitchResult)=>void};
const HELP:Record<Position,readonly string[]>={
 chaser:['Dolatujesz z kaflem pod bramkę i rzucasz. Drążek w górę lub w dół wybiera obręcz, a świecąca jest na celowniku.','Podaj trafia do osoby w zielonym kółku. Bez kafla ten sam przycisk prosi o podanie.','Odbierz działa tuż przy rywalu. W pełnym zrywie to już taranowanie, czyli faul.','W polu bramkowym może być tylko jedna osoba z drużyny. Kafel trzeba rzucić, nie wnieść.'],
 keeper:['Stajesz między rywalem a obręczami. Czerwony łuk wokół ścigającego oznacza, że zaraz rzuci.','Parada to krótki skok w stronę drążka, a bez drążka w stronę kafla.','Po obronie wybij kafel do swoich. Gdy gra toczy się daleko, czas biegnie szybciej.'],
 beater:['Podleć do tłuczka i odbij go. Poleci w osobę z czerwonym celownikiem, a drążek zmienia cel.','Trafiony rywal gubi kafel. Trafiony szukający traci znicza z oczu.','Tłuczek z czerwoną obwódką leci po kogoś z Twojej drużyny. Ciebie tłuczki nie strącą.'],
 seeker:['Wypatruj błysków. Znicz pokaże się dopiero po chwili meczu i dopiero z bliska.','Trzymaj się tuż przy zniczu, aż zielony pierścień się zamknie. Czerwony należy do rywala.','Zwód Wrońskiego: zanurkuj stromo obok ich szukającego i poderwij miotłę tuż nad trawą.','Przy stracie ponad 150 punktów sam znicz nie wystarczy. Wtedy poczekaj na bramki.']};
const LABEL:Record<Position,(s:Sim)=>[string,string|null]>={
 chaser:s=>s.q.holder===s.me?['Rzut','Podaj']:['Odbierz','Do mnie'],keeper:s=>s.q.holder===s.me?['Wybij',null]:['Parada',null],beater:()=>['Odbij',null],seeker:()=>['Barkiem',null]};
/** Zdanie o tym, co się stało. Czas teraźniejszy, bo gracz nie ma płci. */
function tell(e:PitchEvent,s:Sim):string|null{
 const our=(side:number)=>side===0,home=HOUSES[s.set.us].name,away=HOUSES[s.set.them].name;
 switch(e.k){
  case 'goal':return e.mine?'Bramka! 10 punktów dla drużyny.':e.assist?'Asysta! '+e.by+' kończy Twoje podanie.':our(e.side)?'Bramka! Trafia '+e.by+'.':'Bramka dla rywali. Trafia '+e.by+'.';
  case 'save':return e.mine?'Obrona! Kafel jest w Twoich rękach.':e.by+' broni.';
  case 'miss':return our(e.side)?'Obok. Kafel ma obrońca rywali.':'Pudło rywali.';
  case 'steal':return e.mine?'Kafel jest Twój.':null;
  case 'hit':return e.me?'Tłuczek! Przez chwilę tylko spadasz.':e.mine?'Celnie! '+e.who+' traci kierunek.':our(e.side)?'Tłuczek trafia: '+e.who+'.':null;
  case 'foul':return 'Faul: '+FOULS[e.what]+'. '+(e.mine?'Kafel dla rywali.':e.who+', '+(our(e.side)?home:away)+'.');
  case 'penalty':return our(e.side)?'Rzut karny dla Was: jeden ścigający przeciw obrońcy.':'Rzut karny dla rywali: broni tylko obrońca.';
  case 'seen':return 'Widać znicza!';case 'lost':return 'Znicz znika.';
  case 'feint':return 'Zwód Wrońskiego! Ich szukający ląduje w trawie.';case 'crash':return 'Za nisko. Trawa jest twarda.';
  case 'snitch':return e.mine?'Masz znicza!':e.by+' łapie znicza.';case 'dusk':return 'Zmierzch. Pani Hooch gwiżdże koniec.';default:return null;
 }
}
const counts=(s:Sim):[number,number]=>({chaser:[s.stats.goals,s.stats.assists],keeper:[s.stats.saves,s.stats.let],beater:[s.stats.hits,s.stats.covers],seeker:[s.stats.feints,0]} as Record<Position,[number,number]>)[s.set.pos];
export function PitchScreen({setup,calm,slow,setSlow,mark,leave,done}:Props){
 const sim=useRef<Sim>(null!);sim.current??=createSim({...setup});sim.current.set.slow=slow;
 const canvas=useRef<HTMLCanvasElement>(null),map=useRef<HTMLCanvasElement>(null),knob=useRef<HTMLDivElement>(null),box=useRef<HTMLDivElement>(null);
 const input=useRef<Input&{keys:Set<string>}>({x:0,y:0,boost:false,act:false,pass:false,keys:new Set()}),props=useRef({mark,done,slow});props.current={mark,done,slow};
 const [pause,setPause]=useState<'start'|'pause'|null>('start'),[hud,setHud]=useState({us:sim.current.score[0],them:sim.current.score[1],clock:'',act:'',pass:null as string|null,fast:false,end:false}),[say,setSay]=useState({n:0,text:''}),stop=useRef(true);stop.current=pause!==null;
 useEffect(()=>{
  const s=sim.current,c=canvas.current!.getContext('2d')!,m=map.current!.getContext('2d')!,still=calm||matchMedia('(prefers-reduced-motion: reduce)').matches;
  const v:View={w:0,h:0,k:1,ground:0,cx:meOf(s).x,cy:0,shake:0,calm:still,sparks:[],time:0,trail:[]};let frame=0,last=0,rest=0,saved=s.t,over=0,said=0,shown='',finished=false;
  const size=()=>{const e=box.current!,w=e.clientWidth,h=e.clientHeight,ratio=Math.min(2,devicePixelRatio||1);canvas.current!.width=w*ratio;canvas.current!.height=h*ratio;c.setTransform(ratio,0,0,ratio,0,0);fit(v,w,h,Math.max(190,Math.min(250,h*.27)));const r=map.current!;r.width=r.clientWidth*ratio;r.height=r.clientHeight*ratio;m.setTransform(ratio,0,0,ratio,0,0);frameOnce()};
  const marks=()=>{const me=meOf(s),i=input.current,have=s.q.holder===s.me,live=s.phase==='play'||s.phase==='penalty';let mate=-1;if(live&&me.pos==='chaser'&&have&&!s.pen){let top=-1e9;for(const f of s.flyers)if(f.side===0&&f.pos==='chaser'&&f!==me&&f.stun<=0){const d=Math.hypot(f.x-me.x,f.y-me.y)||1,val=(Math.hypot(i.x,i.y)>.3?2*((f.x-me.x)*i.x+(f.y-me.y)*i.y)/d:0)+(f.x-me.x)/400;if(val>top){top=val;mate=f.id}}}
   const near=me.pos==='beater'&&Math.hypot(nearestBludger(s,me).x-me.x,nearestBludger(s,me).y-me.y)<150;return {hoop:live&&me.pos==='chaser'&&have&&inRange(s)?aimed(s,i):-1,mate,foe:near?batTarget(s,i).id:-1}};
  const frameOnce=()=>{draw(c,v,s,marks());radar(m,map.current!.clientWidth,map.current!.clientHeight,v,s)};
  const hear=(e:PitchEvent)=>{
   const text=tell(e,s);if(text&&(e.k!=='miss'&&e.k!=='lost'||v.time-said>1.2)){said=v.time;setSay(x=>({n:x.n+1,text}))}
   const me=meOf(s),q=s.q,kit=KIT[s.set.us];
   if(e.k==='goal'){burst(v,q.x,q.y,e.side?KIT[s.set.them].trim:kit.trim,36,240);burst(v,q.x,q.y,e.side?KIT[s.set.them].robe:kit.robe,26,200);play([e.side?'page':'charm'])}
   else if(e.k==='hit'){if(e.me)v.shake=1;const f=s.flyers.find(f=>f.name===e.who&&f.side===e.side)??me;burst(v,f.x,f.y,'#d8c9ae',12);play(['hit'])}
   else if(e.k==='bat'){burst(v,e.x,e.y,'#fff0c2',e.mine?10:4);play(['impact'])}else if(e.k==='save')play(['shield']);else if(e.k==='throw')play(['cut']);else if(e.k==='penalty'||e.k==='dusk')play(['bell']);else if(e.k==='seen')play(['ice']);
   else if(e.k==='snitch'){burst(v,s.snitch!.x,s.snitch!.y,'#ffe27a',60,300);play(['bell'])}else if(e.k==='crash'||e.k==='feint'){v.shake=.5;burst(v,me.x,590,'#7ea05f',14)}
   if(e.k==='goal'){saved=s.t;props.current.mark?.(Math.floor(s.t),s.score[0],s.score[1])}};
  const tick=(now:number)=>{
   frame=requestAnimationFrame(tick);const dt=Math.min(.05,(now-last)/1000||0);last=now;if(stop.current)return;const i=input.current,keys=i.keys;
   if(keys.size){const on=(...k:string[])=>k.some(x=>keys.has(x));i.x=+on('ArrowRight','KeyD')-+on('ArrowLeft','KeyA');i.y=+on('ArrowDown','KeyS')-+on('ArrowUp','KeyW')}
   const me=meOf(s),fast=me.pos==='keeper'&&s.phase==='play'&&s.q.x>1150&&!s.snitch?.on;rest+=dt*(fast?1.7:1)*(props.current.slow?.84:1);
   while(rest>=STEP){rest-=STEP;stepSim(s,i);i.act=false;i.pass=false;for(const e of s.events)hear(e);s.events.length=0}
   advance(v,s,dt);frameOnce();
   if(s.phase==='play'&&s.t-saved>12&&props.current.mark){saved=s.t;props.current.mark(Math.floor(s.t),s.score[0],s.score[1])}
   const end=s.phase==='end',[act,pass]=LABEL[me.pos](s),sec=Math.floor(s.t),h={us:s.score[0],them:s.score[1],clock:Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'),act,pass,fast,end},key=Object.values(h).join('|');if(key!==shown){shown=key;setHud(h)}
   box.current!.style.setProperty('--st',String(me.st));
   if(end&&!finished){over+=dt;if(over>2.6){finished=true;const [a,b]=counts(s);props.current.done({us:s.score[0],them:s.score[1],snitch:s.caught===undefined?undefined:s.caught===0,a,b})}}};
  const hide=()=>{if(document.hidden&&s.phase!=='end')setPause(x=>x??'pause')},key=(down:boolean)=>(e:KeyboardEvent)=>{const i=input.current;if(down&&stop.current)return;
   if(/^(Arrow|Key[WASD]$)/.test(e.code)){e.preventDefault();if(down)i.keys.add(e.code);else{i.keys.delete(e.code);if(!i.keys.size)i.x=i.y=0}}
   else if(e.code.startsWith('Shift'))i.boost=down;else if(down&&!e.repeat&&e.code==='Space'){e.preventDefault();i.act=true}else if(down&&!e.repeat&&e.code==='KeyE')i.pass=true;else if(down&&e.code==='Escape')setPause('pause')},kd=key(true),ku=key(false);
  const watch=new ResizeObserver(size);watch.observe(box.current!);size();frame=requestAnimationFrame(tick);document.addEventListener('visibilitychange',hide);addEventListener('keydown',kd);addEventListener('keyup',ku);const scroll=document.body.style.overflow;document.body.style.overflow='hidden';
  return()=>{cancelAnimationFrame(frame);watch.disconnect();document.removeEventListener('visibilitychange',hide);removeEventListener('keydown',kd);removeEventListener('keyup',ku);document.body.style.overflow=scroll};
 },[]);
 useEffect(()=>{if(pause){const i=input.current;i.keys.clear();i.x=i.y=0;i.boost=i.act=i.pass=false;if(knob.current)knob.current.style.opacity='0'}},[pause]);
 /* Drążek pojawia się tam, gdzie kciuk dotknie ekranu. */
 const stick=useRef<{id:number;x:number;y:number}|null>(null),REACH=46;
 const down=(e:React.PointerEvent)=>{if(stick.current||stop.current)return;e.currentTarget.setPointerCapture(e.pointerId);stick.current={id:e.pointerId,x:e.clientX,y:e.clientY};place(0,0)};
 const place=(dx:number,dy:number)=>{const k=knob.current!,b=box.current!.getBoundingClientRect(),o=stick.current!;k.style.opacity='1';k.style.transform=`translate(${o.x-b.left}px,${o.y-b.top}px)`;(k.firstElementChild as HTMLElement).style.transform=`translate(${dx}px,${dy}px)`};
 const moved=(e:React.PointerEvent)=>{const o=stick.current;if(!o||o.id!==e.pointerId)return;let dx=e.clientX-o.x,dy=e.clientY-o.y;const d=Math.hypot(dx,dy);if(d>REACH){dx*=REACH/d;dy*=REACH/d;/* Środek goni kciuk, więc zmiana kierunku jest natychmiastowa. */o.x=e.clientX-dx;o.y=e.clientY-dy}const i=input.current,n=Math.hypot(dx,dy);i.x=n<7?0:dx/REACH;i.y=n<7?0:dy/REACH;place(dx,dy)};
 const up=(e:React.PointerEvent)=>{if(stick.current?.id!==e.pointerId)return;stick.current=null;input.current.x=input.current.y=0;knob.current!.style.opacity='0'};
 const tap=(k:'act'|'pass')=>(e:React.PointerEvent)=>{e.preventDefault();if(!stop.current)input.current[k]=true};
 const boost=(on:boolean)=>(e:React.PointerEvent)=>{e.preventDefault();if(on)e.currentTarget.setPointerCapture(e.pointerId);input.current.boost=on&&!stop.current};
 const us=HOUSES[setup.us].name,them=HOUSES[setup.them].name,resumed=(setup.from?.t??0)>0,won=hud.us>hud.them,finish=hud.end;
 return createPortal(<div className="pitch" ref={box} onContextMenu={e=>e.preventDefault()}>
  <canvas ref={canvas} className="pitch-view" role="img" aria-label={'Mecz quidditcha: '+us+' przeciw '+them} onPointerDown={down} onPointerMove={moved} onPointerUp={up} onPointerCancel={up}/>
  <div className="pitch-top"><div className="pitch-score"><span style={{'--kit':KIT[setup.us].robe} as React.CSSProperties}><small>{us}</small><b>{hud.us}</b></span><em>{hud.clock}{hud.fast&&' »'}</em><span style={{'--kit':KIT[setup.them].robe} as React.CSSProperties}><b>{hud.them}</b><small>{them}</small></span><button aria-label="Przerwa na żądanie" onClick={()=>setPause('pause')}>❚❚</button></div><canvas ref={map} className="pitch-map" aria-hidden="true"/><p className="pitch-say" role="status" key={say.n}>{say.text}</p></div>
  <div className="pitch-knob" ref={knob} aria-hidden="true"><i/></div>
  {!pause&&!finish&&<div className="pitch-keys">{hud.pass&&<button className="pass" onPointerDown={tap('pass')}>{hud.pass}</button>}<button className="boost" onPointerDown={boost(true)} onPointerUp={boost(false)} onPointerCancel={boost(false)}><span>Zryw</span></button><button className="act" onPointerDown={tap('act')}>{hud.act}</button></div>}
  {finish&&<div className="pitch-end"><b>{won?'Zwycięstwo!':hud.us===hud.them?'Remis':'Koniec meczu'}</b><span>{hud.us} : {hud.them}</span></div>}
  {pause&&<div className="pitch-pause" role="dialog" aria-modal="true"><div><div className="eyebrow">{us.toUpperCase()} – {them.toUpperCase()}</div><h2>{pause==='start'?resumed?'Mecz trwa dalej':POSITIONS[setup.pos].name:'Przerwa na żądanie'}</h2>{resumed&&pause==='start'&&<p>Na tablicy {hud.us} : {hud.them}. Piłki wracają na środek boiska.</p>}
   <ul>{HELP[setup.pos].map(x=><li key={x}>{x}</li>)}</ul><p className="muted small">Lewy kciuk w dowolnym miejscu steruje miotłą. Przytrzymany zryw męczy. {setup.snitch?'Bramka to 10 punktów, a znicz 150 i koniec meczu.':'Znicz nie wrócił, więc mecz kończy zmierzch po trzech minutach. Bramka to 10 punktów.'}</p>
   <SwitchRow on={slow} set={setSlow} title="Spokojniejsza gra" text="Wolniejszy mecz, te same nagrody."/>
   <button className="primary" autoFocus onClick={()=>setPause(null)}>{pause==='start'&&!resumed?'Zaczynaj':'Graj dalej'}<span>→</span></button><button className="secondary" onClick={leave.go}>{leave.title}</button></div></div>}
 </div>,document.body);
}
/** Sparing bez stawki: każda pozycja, także szukający, i żadnego śladu w zapisie. */
export function Sparring({p,set,change}:{p:Player;set:Settings;change:(s:Settings)=>void}){
 const [pos,setPos]=useState<Position>('chaser'),[them,setThem]=useState<House>((Object.keys(HOUSES) as House[]).find(h=>h!==p.house)!),[game,setGame]=useState(0),[last,setLast]=useState('');
 const all=Object.keys(POSITIONS) as Position[],houses=(Object.keys(HOUSES) as House[]).filter(h=>h!==p.house);
 return <details className="school-event"><summary><b>Sparing quidditcha w 2D</b></summary><p>Mecz treningowy na niby. Nie zajmuje czasu, nie daje nagród i nie liczy się do tabeli.</p>
  <p className="label">Pozycja</p><div className="segments two">{all.map(x=><button key={x} aria-pressed={pos===x} className={pos===x?'active':''} onClick={()=>setPos(x)}>{POSITIONS[x].name}</button>)}</div>
  <p className="label">Rywale</p><div className="segments three">{houses.map(h=><button key={h} aria-pressed={them===h} className={them===h?'active':''} onClick={()=>setThem(h)}>{HOUSES[h].name}</button>)}</div>
  <button className="primary" onClick={()=>setGame(Date.now())}>Zagraj sparing<span>→</span></button>{last&&<p role="status">{last}</p>}
  {game>0&&<PitchScreen key={game} setup={sparringSetup(p.house,them,pos,yearOf(p),game,set.slow,p.name)} calm={set.calm} slow={set.slow} setSlow={slow=>change({...set,slow})} leave={{title:'Zejdź z boiska',go:()=>setGame(0)}} done={r=>{setGame(0);setLast('Ostatni sparing: '+HOUSES[p.house].name+' '+r.us+' : '+r.them+' '+HOUSES[them].name+'.')}}/>}</details>;
}
export const sparringSetup=(us:House,them:House,pos:Position,year:ReturnType<typeof yearOf>,seed:number,slow:boolean,name:string):Setup=>({seed,pos,us,them,names:[seatsOf(us,year,pos,name),seatsOf(them,year)],skill:.4,team:.5,level:.35,snitch:true,slow});
