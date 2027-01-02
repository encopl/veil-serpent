/** Spacer po zamku: płótno, drążek i panel, w którym otwierają się te same czynności co w widoku z listą. */
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {personArt} from './art';
import {calendar} from './calendar';
import {LOCATIONS,type Location} from './data';
import {clock,maxHP,maxMana,type Player} from './engine';
import {PEOPLE,type PersonId} from './people';
import {DOORS,MAIN,PARTS,SPOTS,WALKS,callsAt,doorShut,exitOf,isWalk,people,zoneAt,type Part,type Spot,type Walk} from './walk';
import {WalkScene,entryOf,type Place,type Scene,type Target} from './walkScene';
import {yearTime} from './year';
import {SHY,SMALL_TALK} from './walkTexts';
type Props={p:Player;calm:boolean;/** Krótka wskazówka, co dalej. */hint:string;date:string;status:string;/** Te same części co w widoku z listą. `who` zostawia questy jednej osoby. */part:(k:Part,who?:PersonId,/** Bez opisu sali, bo widać ją na planie. */brief?:boolean)=>React.ReactNode;/** Wynik ostatniej czynności albo null. */news:React.ReactNode;closeNews:()=>void;go:(l:Location)=>void;leave:()=>void;plan:()=>void;turnOff:()=>void};
type Sheet={kind:'all'}|{kind:'spot';spot:Spot}|{kind:'person';who:PersonId;quest:boolean};
/** Ostatnie miejsce na planie. Po ponownym otwarciu gry zaczyna się przy wejściu do sali. */
let kept:{id:string;loc:Location;at:Place}|null=null;
/** Wyjście z osobnego miejsca: postać staje przy tych samych drzwiach. */
function stepOut(p:Player):Walk{const e=exitOf(p.location);kept={id:p.id,loc:e.to,at:{x:e.x,y:e.y,dir:'down'}};return e.to}
/** Wybór miejsca na mapie zawsze stawia postać przy wejściu. */
export const forgetPlace=()=>{kept=null};
const startAt=(p:Player):Place=>kept&&kept.id===p.id&&kept.loc===p.location?kept.at:entryOf(isWalk(p.location)?p.location:'hall');
export function WalkScreen({p,calm,hint,date,status,part,news,closeNews,go,leave,plan,turnOff}:Props){
 const box=useRef<HTMLDivElement>(null),canvas=useRef<HTMLCanvasElement>(null),knob=useRef<HTMLDivElement>(null),panel=useRef<HTMLElement>(null),scene=useRef<WalkScene|null>(null);
 const [near,setNear]=useState<Target|null>(null),[sheet,setSheet]=useState<Sheet|null>(null),[lumos,setLumos]=useState(false),[zone,setZone]=useState<Walk|null>(()=>{const s=startAt(p);return zoneAt(s.x,s.y)});
 const light=lumos&&p.spells.light!==undefined,open=sheet!==null||!!news,month=calendar(yearTime(p)).month;
 const folk=useMemo(()=>people(p),[p]),marks=useMemo(()=>{const m=new Map<string,string>(),put=(id:string,l:Location,own:boolean)=>{const c=callsAt(p,l);const foe=own?[MAIN[l as Walk],...SPOTS].find(s=>s.at===l&&s.parts?.includes('duels'))!.id:id;if(c.foe)m.set(foe,'!');if(c.lesson)m.set(id,'✎');if(c.event||(!own&&c.givers.length))m.set(id,'!');if(c.story)m.set(id,'✦')};for(const k of WALKS)put(MAIN[k].id,k,true);for(const d of DOORS)put(d.id,d.door!,false);return m},[p]);
 const state:Scene={house:p.house,hero:p.portrait,period:clock(p).period==='Wieczór'?3:calendar(p.time).period,snow:month>=3&&month<=5,lumos:light,calm,cryptOpen:p.flags.includes('crypt-open'),folk,marks,stop:open,now:{period:calendar(p.time).period,weekday:calendar(p.time).weekday,day:calendar(p.time).day,month,house:p.house}};
 const use=(t:Target)=>{
  if(t.kind==='person'){setSheet({kind:'person',who:t.who,quest:t.quest});return}
  if(t.kind==='night')return;
  if(t.spot.out){const to=stepOut(p);scene.current?.go(kept!.at);setZone(zoneAt(kept!.at.x,kept!.at.y));go(to);return}
  if(t.spot.door&&doorShut(p,t.spot)===null){kept=null;go(t.spot.door);return}setSheet({kind:'spot',spot:t.spot})};
 const live=useRef({p,use,go});live.current={p,use,go};
 useEffect(()=>{
  const s=new WalkScene(canvas.current!,state,startAt(p),{near:setNear,use:t=>live.current.use(t),stick:k=>{const e=knob.current;if(!e)return;e.hidden=!k;if(k){e.style.left=k.x+'px';e.style.top=k.y+'px';(e.firstChild as HTMLElement).style.transform=`translate(${k.dx}px,${k.dy}px)`}},
   zone:z=>{setZone(z);const now=live.current;if(z&&z!==now.p.location){keep(z);now.go(z)}}});
  const keep=(loc:Location)=>{kept={id:live.current.p.id,loc,at:{x:s.me.x,y:s.me.y,dir:s.me.dir}}};
  scene.current=s;(canvas.current as HTMLCanvasElement&{walk?:WalkScene}).walk=s;setNear(s.near);const watch=new ResizeObserver(()=>s.resize());watch.observe(box.current!);
  return()=>{keep(live.current.p.location);watch.disconnect();s.destroy();scene.current=null};
 },[]);
 // Mapa, koniec wyjścia do wsi i podobne przenoszą postać bez chodzenia.
 const before=useRef(p.location);useEffect(()=>{if(before.current===p.location)return;before.current=p.location;const s=scene.current!;if(kept?.id===p.id&&kept.loc===p.location)return;if(isWalk(p.location)&&zoneAt(s.me.x,s.me.y)!==p.location){s.go(entryOf(p.location));setZone(p.location)}},[p.location]);
 useEffect(()=>{scene.current?.set(state)});
 const topic=sheet?.kind==='spot'?sheet.spot.id:sheet?.kind==='person'?sheet.who:sheet?.kind??(news?'news':'');
 useEffect(()=>{if(open)panel.current?.focus({preventScroll:true});else canvas.current?.focus({preventScroll:true})},[topic,open]);useEffect(()=>{panel.current?.scrollTo(0,0)},[topic,p]);
 const close=()=>{if(news)closeNews();setSheet(null)};
 const label=!near?'…':near.kind==='person'?'Rozmawiaj':near.spot.label,here=zone?LOCATIONS[zone].name:'Korytarz',target=near?near.kind==='person'?PEOPLE[near.who]:near.spot.name:null;
 const talk=(who:PersonId)=>SMALL_TALK[who]?.[state.period]??SHY;
 const body=()=>{
  if(!sheet)return null;
  if(sheet.kind==='person'){const busy=sheet.quest&&folk.some(n=>n.quest&&n.who===sheet.who&&n.at===p.location);const class_=!sheet.quest&&folk.some(n=>n.teach&&n.who===sheet.who&&n.at===p.location);return busy?part('quests',sheet.who):<><div className="walk-talk"><img src={personArt(sheet.who)} alt={'Portret: '+PEOPLE[sheet.who]}/><p>{sheet.quest?'Na razie to wszystko.':'„'+talk(sheet.who)+'”'}</p></div>{class_&&part('studies')}</>}
  if(sheet.kind==='spot'){const why=doorShut(p,sheet.spot);return <>{sheet.spot.text.map(x=><p className="muted" key={x}>{x}</p>)}{why&&<p className="why">{why}</p>}{sheet.spot.parts?.map(k=><React.Fragment key={k}>{part(k,undefined,true)}</React.Fragment>)}</>}
  return <>{PARTS.map(k=><React.Fragment key={k}>{part(k)}</React.Fragment>)}<button className="secondary" onClick={turnOff}>Wyłącz spacer i wróć do listy</button></>};
 const title=!sheet?'Co się wydarzyło':sheet.kind==='all'?LOCATIONS[p.location].name:sheet.kind==='person'?PEOPLE[sheet.who]:sheet.spot.name;
 return <div className={'walk'+(calm?' still':'')} ref={box}>
  <canvas ref={canvas} tabIndex={0} role="application" aria-label={'Spacer: '+here+'. Strzałki prowadzą postać, spacja otwiera to, co obok. Wszystkie czynności są też pod przyciskiem Lista.'}/>
  <header className="walk-top" inert={open}><button className="icon-btn" onClick={leave} aria-label="Menu główne">‹</button><div className="walk-place"><b>{here}</b><small>{target??hint}</small><i className="walk-bar hp" role="img" aria-label={'PŻ '+p.hp+' z '+maxHP(p)}><b style={{width:Math.min(100,100*p.hp/maxHP(p))+'%'}}/></i><i className="walk-bar em" role="img" aria-label={'EM '+p.mana+' z '+maxMana(p)}><b style={{width:Math.min(100,100*p.mana/maxMana(p))+'%'}}/></i></div><button className="walk-date" onClick={plan} aria-label="Otwórz plan szkolny"><b>{clock(p).period}</b><small>{date}</small></button></header>
  <div className="walk-stick" ref={knob} hidden><i/></div>
  <div className="walk-pad" inert={open}>{p.spells.light!==undefined&&<button aria-pressed={light} onClick={()=>setLumos(!lumos)}>Lumos</button>}<button onClick={()=>setSheet({kind:'all'})}>Lista</button><button className="walk-act" disabled={!near} onClick={()=>scene.current?.use()} aria-label={target?label+': '+target:'Nic w pobliżu'}>{label}</button></div>
  <span className="walk-status" role="status">{/Błąd/.test(status)?status:''}</span>
  {open&&<section className="walk-sheet" role="dialog" aria-label={title} tabIndex={-1} ref={panel} onKeyDown={e=>{if(e.key==='Escape')close()}}><div className="walk-sheet-top"><h2>{title}</h2><button onClick={close}>Zamknij</button></div>{news}{body()}</section>}
 </div>;
}
