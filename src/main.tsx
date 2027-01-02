import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {ATTRS,MORALS,HOUSES,ORIGINS,WANDS,SPELLS,NPCS,LOCATIONS,type Attribute,type House,type Origin,type Wand,type SpellId,type Location} from './data';
import {act,battle,busy,clock,createPlayer,maxHP,maxMana,move,spend,startCombat,train,xpNeed,type Player} from './engine';
import {schoolStatus,houseEvent} from './school';
import {resolveScene,OBJECTIVES} from './narrative';
import {chapterStep} from './chapters';
import {ChronicleScreen,LegacyPanel} from './LegacyScreen';
import {YEAR,dateLabel} from './calendar';
import {TOTAL_LESSONS} from './education';
import {LocationStudies,SchoolActivity,SchoolReport,SchoolScreen} from './SchoolScreen';
import {PathScreen,WayBoard} from './PathScreen';
import {FinishedShelf,HistoryScreen,Others,ProfileCard,Titles,othersOf,shelf} from './ArchiveScreen';
import {ArenaScreen} from './ArenaScreen';
import {DuelReview,DuelScreen,LocationEncounters} from './DuelScreen';
import {LocationSpells,SpellBook} from './SpellBook';
import {EveningBoard,LocationScenes} from './TermScreen';
import {LocationQuests,QuestJournal} from './QuestScreen';
import {track} from './questJournal';
import {Bag,BrewScreen,LocationCraft} from './CraftScreen';
import {PARTS,isWalk,type Part} from './walk';
import {NightBoard,NightScreen} from './NightScreen';
import {Jokes,Post,Sweets} from './ShopScreen';
import {WalkScreen,forgetPlace} from './WalkScreen';
import type {PersonId} from './people';
import {LocationTravel,TripScreen} from './TravelScreen';
import {ClubBoard,ClubScreen,LocationClubs} from './ClubScreen';
import {LocationQuidditch,MatchScreen} from './QuidditchScreen';
import {OUTSIDE,beatNow,placeShut} from './travel';
import {Relations} from './RelationsScreen';
import {nextMission} from './secondTerm';
import {SummerScreen,YearEnd} from './SummerScreen';
import {leaveBlocked} from './summer';
import {LAST_YEAR,ROMAN,yearOf,yearTime} from './year';
import {freePoints} from './talents';
import {version} from '../package.json';
import {deletePlayer,exportPlayer,importSaves,keepSaves,listPlayers,savePlayer} from './storage';
import {importText} from './backup';
import {applySettings,loadSettings,saveSettings,type Settings} from './settings';
import {BackupNotice,SettingsScreen,UpdateNotice} from './SettingsScreen';
import {watchUpdates} from './update';
import {modernizeJournal} from './lore';
import {PLAYER_ART,NPC_ART} from './art';
import type {BattleAction} from './combat';
import {HeroFace,RobeNames} from './HeroFace';
import {ambience,cuesOf,placeOf,play,setSound,watchSound} from './sound';
import './style.css';
/** Ile wpisów historii widać od razu i ile postaci mieści się w menu bez zwijania. */
const RECENT=15,SHOWN=4;
const portraits=PLAYER_ART;const tabs=[['story','Historia','✦'],['map','Mapa','◈'],['magic','Magia','✧'],['hero','Postać','♙'],['journal','Dziennik','▤']] as const;
const cap=(t:string)=>t[0].toUpperCase()+t.slice(1);
function Meter({value,max,color,label}:{value:number;max:number;color:string;label:string}){return <div className="meter"><div><span>{label}</span><b>{value}/{max}</b></div><div className="track"><i style={{width:Math.min(100,100*value/max)+'%',background:color}}/></div></div>}
function App(){
 const [slots,setSlots]=useState<Player[]>([]),[p,setP]=useState<Player|null>(null),[screen,setScreen]=useState<'home'|'create'|'game'|'history'|'settings'>('home'),[tab,setTab]=useState<string>('story'),[status,setStatus]=useState(''),[ready,setReady]=useState(false);
 const [name,setName]=useState(''),[house,setHouse]=useState<House>('veyr'),[origin,setOrigin]=useState<Origin>('ordinary'),[wand,setWand]=useState<Wand>('ash'),[trait,setTrait]=useState<Attribute>('control'),[portrait,setPortrait]=useState(0),[step,setStep]=useState(0);
 const [unreadable,setUnreadable]=useState(0),[heroView,setHeroView]=useState<'card'|'bag'|'path'>('card'),[diary,setDiary]=useState<'quests'|'people'|'notes'>('quests');const file=useRef<HTMLInputElement>(null);const pending=useRef<Promise<void>>(Promise.resolve());
 const [set,setSet]=useState(loadSettings),[past,setPast]=useState<Player|null>(null);
 const refresh=async()=>{try{const found=await listPlayers();setSlots(found.players);setUnreadable(found.unreadable);setReady(true)}catch{setStatus('Nie można otworzyć bazy zapisu. Sprawdź ustawienia pamięci przeglądarki.');setReady(true)}};
 useEffect(()=>{void refresh();void keepSaves(true)},[]);
 useEffect(()=>applySettings(set),[set]);
 useEffect(()=>watchSound(),[]);useEffect(()=>setSound(set.sound),[set.sound]);
 const around=screen==='game'?placeOf(p):null;useEffect(()=>ambience(around),[around,set.sound]);
 const change=(s:Settings)=>{saveSettings(s);setSet(s)};
 const load=async(f:File)=>{try{const r=await importSaves(f);await refresh();if(r.add.length===1&&!r.same&&!r.bad)open(r.add[0]!);else{setStatus(importText(r));setScreen('home')}}catch(e){setStatus(e instanceof Error?e.message:String(e));setScreen('home')}};
 function commit(next:Player,move?:BattleAction,quiet=false){if(next===p)return;if(set.sound&&!quiet)play(cuesOf(p,next,move));setP(next);setStatus('Zapisywanie…');pending.current=pending.current.catch(()=>{}).then(async()=>{try{await savePlayer(next);setStatus('Zapisano lokalnie')}catch{setStatus('Błąd zapisu. Wyeksportuj kopię!')}})}
 function open(player:Player){setP(player);setTab('story');setScreen('game');setStatus('Zapis lokalny')}
 async function home(){await pending.current;await refresh();setScreen('home');setP(null)}
 function create(){if(!name.trim())return;const player=createPlayer({name,portrait,house,origin,wand,trait});commit(player);open(player)}
 const choice=(title:string,desc:string,fn:()=>void,disabled=false)=><button className="choice" disabled={disabled} onClick={fn}><span><b>{title}</b><small>{desc}</small></span><i>›</i></button>;
 const doAct=(a:string)=>{if(!p)return;if(a==='year:leave'){void leave(p);return}commit(act(p,a))};
 /** Wyjazd dopiero wtedy, gdy kopia postaci z końca roku jest bezpiecznie zapisana. */
 async function leave(from:Player){if(leaveBlocked(from)!==null)return;await pending.current;try{await savePlayer({...from,id:crypto.randomUUID(),copy:true,updated:from.updated-1});commit(act(from,'year:leave'))}catch{setStatus('Nie udało się odłożyć kopii postaci. Wyjazd wstrzymany.')}}
 const goto=(l:Location)=>{forgetPlace();if(p)commit(move(p,l));setTab('story')};
 const chapterTitle=p&&yearOf(p)>1?(yearTime(p)>=YEAR?'Rok '+ROMAN[yearOf(p)]+' · Po zakończeniu roku':chapterStep(p)!.title):(p?.stage??0)>=6?'Rozdział II · Echa pieczęci':'Rozdział I · Szept pod wieżą';
 const remove=async(s:Player)=>{if(confirm('Usunąć zapis tej postaci?')){await deletePlayer(s.id);void refresh()}};
 const saved=(s:Player)=><div className="save" key={s.id}><button onClick={()=>open(s)}><HeroFace p={s} className="crest"/><span><b>{s.name}</b><small>{HOUSES[s.house].name} · Poziom {s.level} · Rok {ROMAN[yearOf(s)]}, dzień {clock(s).day}{s.copy?' · kopia z końca roku':''}</small></span><span>›</span></button><button className="delete" aria-label={'Usuń '+s.name} onClick={()=>void remove(s)}>×</button></div>;
 const shelves=shelf(slots),kept=(s:Player)=>{const list=shelves.copies.get(s.id);return list?<details className="training copies"><summary>Kopie z końca roku ({list.length})</summary>{list.map(saved)}</details>:null};
 const row=(s:Player)=><React.Fragment key={s.id}>{saved(s)}{kept(s)}</React.Fragment>,last=shelves.active[0];
 if(screen==='history'&&past)return <HistoryScreen key={past.id} p={past} all={shelves.finished} back={()=>setScreen('home')} open={open}/>;
 const picker=<input hidden type="file" accept=".json,application/json" ref={file} onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)void load(f)}}/>;
 if(screen==='settings')return <><SettingsScreen slots={slots} set={set} change={change} back={()=>setScreen('home')} load={()=>file.current?.click()} version={version}/>{picker}</>;
 if(screen==='home')return <main className="home"><div className="splash"><div className="splash-inner"><div className="sigil">♜</div><div className="eyebrow">HOGWART · KRONIKA CZARODZIEJA</div><h1>VEIL OF<br/>THE SERPENT</h1><p>Każde zaklęcie zostawia ślad.</p></div></div><section className="home-content"><UpdateNotice/><BackupNotice slots={slots} set={set} change={change}/>{last&&<button className="resume" onClick={()=>open(last)}><HeroFace p={last} className="crest" alt=""/><span><small>Graj dalej</small><b>{last.name}</b><small>{HOUSES[last.house].name} · Rok {ROMAN[yearOf(last)]}, dzień {clock(last).day}</small></span><i>→</i></button>}<button className={last?'secondary':'primary'} onClick={()=>{setStep(0);setScreen('create')}}>Rozpocznij nową historię{!last&&<span>→</span>}</button><h2>Twoi czarodzieje</h2>{!ready?<p>Odczytywanie zapisów…</p>:!slots.length?<p className="muted">Nie masz jeszcze żadnego czarodzieja.</p>:!shelves.active.length?<p className="muted">Wszystkie Twoje historie mają już zakończenie.</p>:<>{shelves.active.slice(0,SHOWN).map(row)}{shelves.active.length>SHOWN&&<details className="training"><summary>Pozostałe postacie ({shelves.active.length-SHOWN})</summary>{shelves.active.slice(SHOWN).map(row)}</details>}</>}<FinishedShelf list={shelves.finished} copies={kept} show={s=>{setPast(s);setScreen('history')}} remove={s=>void remove(s)}/>{unreadable>0&&<p className="warning">Zapisy, których ta wersja nie potrafi odczytać: {unreadable}. Pozostają nienaruszone w pamięci urządzenia.</p>}<button className="secondary" onClick={()=>file.current?.click()}>Importuj zapis</button><button className="secondary" onClick={()=>setScreen('settings')}>Ustawienia i kopie zapasowe</button>{picker}<p className="fine">{status||'Wersja '+version+' · Rozgrywka lokalna'}</p><p className="fine">Nieoficjalna, niekomercyjna gra fanowska. Niezwiązana z J.K. Rowling ani Warner Bros.</p></section></main>;
 if(screen==='create')return <main className="create"><button className="back" onClick={()=>step?setStep(step-1):setScreen('home')}>‹ Wstecz</button><div className="eyebrow">TWORZENIE CZARODZIEJA · {step+1}/3</div><div className="progress">{[0,1,2].map(n=><i key={n} className={n<=step?'on':''}/>)}</div><h1>{['Twoja historia','Wybierz dom','Twoje predyspozycje'][step]}</h1>{step===0?<><label>Imię i nazwisko<input value={name} onChange={e=>setName(e.target.value)} placeholder="np. Rowan Ashford" maxLength={40}/></label><p className="label">Wygląd</p><div className="portrait-row">{portraits.map((v,i)=><button className={'portrait '+(portrait===i?'selected':'')} onClick={()=>setPortrait(i)} aria-label={'Portret '+(i+1)} key={v}><img src={v} alt={'Portret '+(i+1)}/></button>)}</div><p className="label">Pochodzenie</p>{Object.entries(ORIGINS).map(([k,v])=><button key={k} className={'select-card '+(origin===k?'selected':'')} onClick={()=>setOrigin(k as Origin)}><b>{v.name}</b><small>{v.desc}</small></button>)}</>:step===1?<><p>Dom daje Ci początkowe predyspozycje, ale nie określa Twojej moralności ani przeznaczenia.</p>{Object.entries(HOUSES).map(([k,v])=><button key={k} className={'house '+(house===k?'selected':'')} onClick={()=>setHouse(k as House)}><span className="house-icon" style={{color:v.color}}>{v.symbol}</span><span><b>{v.name} <em>{v.epithet}</em></b><small>{v.trait} · +1 {ATTRS[v.bonus]}</small><small>{v.desc}</small></span></button>)}</>:<><p className="label">Różdżka</p>{Object.entries(WANDS).map(([k,v])=><button key={k} className={'select-card '+(wand===k?'selected':'')} onClick={()=>setWand(k as Wand)}><b>{v.name}</b><small>{v.desc} +1 {ATTRS[v.bonus]}</small></button>)}<p className="label">Wrodzona predyspozycja</p><div className="traits">{Object.entries(ATTRS).map(([k,v])=><button className={trait===k?'selected':''} key={k} onClick={()=>setTrait(k as Attribute)}>{v} +1</button>)}</div></>}<button className="primary" disabled={!name.trim()} onClick={()=>step<2?setStep(step+1):create()}>{step===2?'Przekrocz bramy Hogwartu':'Dalej'} <span>→</span></button></main>;
 if(!p)return null;
 const locked=busy(p),school=schoolStatus(p),event=houseEvent(p);
 const nextStep=()=>nextMission(p)??chapterStep(p)?.next??(yearTime(p)>=YEAR&&p.stage===10&&yearOf(p)<LAST_YEAR?'zakończ rok w Wielkiej Sali albo dokończ, co zaczęte':yearOf(p)>1?'chodź na lekcje, ucz się nowych zaklęć i odkrywaj zamek':OBJECTIVES[p.stage]);
 const sceneBody=(brief=false)=>{const loc=p.location,scene=resolveScene(p);return scene?<><h2>{scene.title}</h2><p>{scene.paragraph}</p>{scene.quote&&<blockquote>{scene.quote}</blockquote>}{scene.choices.map(c=><React.Fragment key={c.action}>{choice(c.title,c.description,()=>c.action==='combat:shadow'?commit(startCombat(p,'shadow')):doAct(c.action),c.disabled)}</React.Fragment>)}{scene.complete&&<div className="chapter-end">✦ {p.stage===10?'Rozdział II ukończony':'Rozdział I ukończony'}</div>}</>:<>{!brief&&<><h2>{LOCATIONS[loc].name}</h2><p>{LOCATIONS[loc].desc}</p></>}<p className="muted">Następny krok: {nextStep()}.</p></>;};
 /** Jedna część czynności w bieżącym miejscu. Widok z listą pokazuje wszystkie po kolei, a spacer dzieli je między miejsca w sali. */
 const part=(k:Part,who?:PersonId,brief=false):React.ReactNode=>{const loc=p.location;switch(k){
  case 'story':return <>{sceneBody(brief)}<ChronicleScreen p={p}/>{yearOf(p)===7&&p.stage===10&&<LegacyPanel p={p}/>}</>;
  case 'year':return loc==='hall'&&<YearEnd p={p} run={doAct}/>;
  case 'quid':return <LocationQuidditch p={p} run={doAct} set={set} change={change}/>;
  case 'clubs':return <LocationClubs p={p} run={doAct}/>;
  case 'way':return <WayBoard p={p} run={doAct}/>;
  case 'evening':return <><EveningBoard p={p} run={doAct}/><NightBoard p={p} run={doAct}/></>;
  case 'board':return <ClubBoard p={p} run={doAct}/>;
  case 'scenes':return <LocationScenes p={p} run={doAct}/>;
  case 'quests':return <LocationQuests p={p} run={doAct} who={who}/>;
  case 'duels':return <LocationEncounters p={p} run={doAct} duel={k=>commit(startCombat(p,k))}/>;
  case 'spells':return <LocationSpells p={p} run={doAct}/>;
  case 'travel':return <LocationTravel p={p} run={doAct}/>;
  case 'sweets':return <Sweets p={p} run={doAct} open={brief}/>;
  case 'jokes':return <Jokes p={p} run={doAct} open={brief}/>;
  case 'post':return <Post p={p} run={doAct} open={brief}/>;
  case 'craft':return <LocationCraft p={p} run={doAct}/>;
  case 'studies':return <LocationStudies p={p} run={doAct} openSchool={()=>setTab('school')}/>;
  case 'event':return event&&<article className="school-event"><h3>{event.title}</h3><p>{event.desc}</p>{event.choices.map(c=><React.Fragment key={c.action}>{choice(c.title,c.description,()=>doAct(c.action),c.disabled)}</React.Fragment>)}</article>;
  case 'misc':return <>{loc==='library'&&<>{choice('Kup atlas osłon','20 sykli · +1 Kontrola',()=>doAct('buy-book'),p.coins<20||!!p.items.book)}{choice('Studium zaklęć','Odkryj Silencio · wiedza z Zaklęć',()=>doAct('library-study'),p.stage<1||p.flags.includes('library-study'))}{school.detention&&choice('Odbyj szlaban','Dwie pory dnia · odblokuj pomoc profesora',()=>doAct('detention'))}</>}{loc==='court'&&<>{choice('Pokaz zaklęć użytkowych',p.flags.includes('utility-lesson')?'Pokaz za Tobą':'Odkryj Alohomorę, Reparo i Wingardium Leviosa',()=>doAct('utility-lesson'),p.stage<1||p.flags.includes('utility-lesson'))}{choice('Pokaz rozbrajania',p.flags.includes('lesson')?'Pokaz za Tobą':'Odkryj Expelliarmus · doświadczenie',()=>doAct('lesson'),p.flags.includes('lesson'))}{choice('Trening zaklęć','Doskonal poznane czary.',()=>setTab('magic'))}</>}{loc==='dorm'&&choice('Odpocznij','Odzyskaj zdrowie i energię. Mija część dnia.',()=>doAct('rest'))}{loc==='crypt'&&<p className="muted">Kamień pod stopami jest chłodny i cichy.</p>}</>;
 }};
 const review=p.duel?<DuelReview d={p.duel} close={()=>doAct('duel:close')}/>:null;
 const walking=set.walk&&tab==='story'&&!locked&&isWalk(p.location);
 const story=()=>{
 if(p.combat&&set.arena)return <ArenaScreen key={p.id+p.combat.seed+p.combat.kind} p={p} calm={set.calm} four={set.four} save={q=>commit(q,undefined,true)} leave={()=>void home()} status={status}/>;
 if(p.combat)return <DuelScreen p={p} cast={a=>commit(battle(p,a),a)}/>;
 if(p.craft?.brew)return <BrewScreen p={p} run={doAct}/>;
 if(p.summer)return <SummerScreen p={p} run={doAct}/>;
 if(p.travel?.now)return <TripScreen p={p} run={doAct}/>;
 if(p.quidditch?.match)return <MatchScreen p={p} run={doAct} set={set} change={change}/>;
 if(p.clubs?.now)return <ClubScreen key={p.clubs.now.club+p.clubs.now.tries} p={p} run={doAct}/>;
 if(p.school?.active)return <SchoolActivity p={p} run={doAct}/>;
 return <>{review}<SchoolReport report={p.school?.report} run={doAct}/><div className="eyebrow">{chapterTitle}</div>{part('story')}<div className="section-rule"/><h3>Aktywności</h3>{PARTS.slice(1).map(k=><React.Fragment key={k}>{part(k)}</React.Fragment>)}{choice('Przejdź do innej lokalizacji','Otwórz mapę.',()=>setTab('map'))}</>;
 };
 const mapPart=(pick:(l:Location)=>boolean)=>(Object.keys(LOCATIONS) as Location[]).filter(pick).map(k=>{const v=LOCATIONS[k],why=placeShut(p,k);return <button className={'map-cell '+(p.location===k?'selected':'')} key={k} disabled={locked||why!==null} onClick={()=>goto(k)}><span>{v.icon}</span><div><b>{v.name}</b><small>{why??v.desc}</small></div><i>{p.location===k?'●':'›'}</i></button>});
 const away=beatNow(p)?.trip;
 return <Others.Provider value={set.marks?othersOf(p,slots):[]}><main className="game">{p.night?.out&&tab==='story'?<NightScreen key={p.id+p.night.last} p={p} calm={set.calm} run={doAct} leave={()=>void home()} status={status}/>:walking?<WalkScreen key={p.id} p={p} calm={set.calm} hint={cap(nextStep())} date={dateLabel(yearTime(p))} status={status} part={part} news={review??(p.school?.report?<SchoolReport report={p.school.report} run={doAct}/>:null)} closeNews={()=>doAct(p.duel?'duel:close':'school:dismiss')} go={l=>commit(move(p,l),undefined,true)} leave={()=>void home()} plan={()=>setTab('school')} turnOff={()=>change({...set,walk:false})}/>:<><header className="game-top"><button className="icon-btn" onClick={()=>void home()} aria-label="Menu główne">‹</button><div><b>{p.name}</b><small>{HOUSES[p.house].name} · Poziom {p.level}</small></div><span className="gold">◉ {p.coins} sykli</span></header><div className="resources"><Meter value={p.hp} max={maxHP(p)} color="#ae6d60" label="PŻ"/><Meter value={p.mana} max={maxMana(p)} color="#72a9ac" label="EM"/></div><button className="locale" disabled={locked} aria-label="Otwórz plan szkolny" onClick={()=>setTab('school')}><span>{'Rok '+ROMAN[yearOf(p)]+' · '+dateLabel(yearTime(p))}</span><span>{clock(p).period} · Dzień {clock(p).day} <b>Plan ›</b></span></button><div className="game-content" key={p.summer?'summer'+p.summer.picks.length:away?'trip'+p.travel!.now!.picks.length:locked?'busy':tab==='story'?tab+p.location:tab}>{tab==='story'||locked?<><div className={"location-art "+(p.summer?'summer':away?.art??(p.location==='dorm'?'common-'+p.house:p.location))+(p.combat?' small':'')}><div><span>{away||p.summer?'✧':LOCATIONS[p.location].icon}</span><b>{p.summer?'Wakacje':away?.place??LOCATIONS[p.location].name}</b></div></div><section>{story()}</section></>:tab==='map'?<section><div className="eyebrow">HOGWART</div><h1>Mapa Hogwartu</h1><p>Wybierz miejsce, do którego chcesz się udać.</p>{mapPart(k=>!OUTSIDE.includes(k))}<h2>Poza zamkiem</h2>{mapPart(k=>OUTSIDE.includes(k))}</section>:tab==='school'?<SchoolScreen p={p} run={doAct} go={l=>{forgetPlace();commit(move(p,l))}}/>:tab==='magic'?<SpellBook p={p} run={doAct} train={k=>commit(train(p,k))}/>:tab==='hero'?<section><div className="segments three" role="tablist"><button role="tab" aria-selected={heroView==='card'} className={heroView==='card'?'active':''} onClick={()=>setHeroView('card')}>Karta</button><button role="tab" aria-selected={heroView==='bag'} className={heroView==='bag'?'active':''} onClick={()=>setHeroView('bag')}>Plecak</button><button role="tab" aria-selected={heroView==='path'} className={heroView==='path'?'active':''} onClick={()=>setHeroView('path')}>Ścieżki{freePoints(p)>0&&' · '+freePoints(p)+' pkt'}</button></div>{heroView==='path'?<PathScreen p={p} run={doAct}/>:heroView==='bag'?<Bag p={p} run={doAct}/>:<><div className="hero-card"><HeroFace p={p} className="hero-portrait" marks/><div><div className="eyebrow">CZARODZIEJ · ROK {ROMAN[yearOf(p)]}</div><h1>{p.name}</h1><p>{HOUSES[p.house].name} · {ORIGINS[p.origin].name}</p><RobeNames p={p}/></div></div><Meter value={p.xp} max={xpNeed(p)} color="#b4a16e" label="Doświadczenie"/><h2>Atrybuty {p.points>0&&<em>+{p.points} pkt</em>}</h2>{Object.entries(ATTRS).map(([k,v])=><div className="stat" key={k}><span>{v}</span><b>{p.attrs[k as Attribute]}</b><button disabled={p.points<1||!!p.combat} onClick={()=>commit(spend(p,k as Attribute))}>+</button></div>)}<ProfileCard p={p}/><h2>Osobowość</h2>{Object.entries(MORALS).map(([k,v])=><div className="moral" key={k}><span>{v}</span><div><i style={{left:50+(p.morals[k as keyof typeof MORALS]/20)*50+'%'}}/></div><b>{p.morals[k as keyof typeof MORALS]}</b></div>)}<Titles p={p}/><button className="secondary" onClick={()=>void exportPlayer(p)}>Eksportuj kopię zapasową</button></>}</section>:<section><div className="eyebrow">PAMIĘTNIK</div><h1>Dziennik</h1><div className="segments three" role="tablist">{([['quests','Questy'],['people','Ludzie'],['notes','Zapiski']] as const).map(([k,label])=><button key={k} role="tab" aria-selected={diary===k} className={diary===k?'active':''} onClick={()=>setDiary(k)}>{label}</button>)}</div>{school.detention&&<p className="warning">Aktywny szlaban · zgłoś się do biblioteki.</p>}{diary==='quests'?<QuestJournal p={p} go={goto} track={id=>commit(track(p,id))}/>:diary==='people'?<><LegacyPanel p={p}/><Relations p={p}/></>:<><h2>Reputacja i dom</h2><div className="school-metrics"><div><small>Twój wkład punktowy</small><b style={{color:HOUSES[p.house].color}}>{school.housePoints}</b></div><div><small>Nauczyciele</small><b>{school.staff}</b></div><div><small>Uczniowie</small><b>{school.students}</b></div><div><small>Lekcje</small><b>{school.lessons}/{TOTAL_LESSONS+(yearOf(p)>1?0:3)}</b></div></div><ChronicleScreen p={p}/><h2>Historia wydarzeń</h2>{p.journal.slice(0,RECENT).map((v,i)=><p className="journal-line" key={i}>{modernizeJournal(v)}</p>)}{p.journal.length>RECENT&&<details className="training"><summary>Starsze wpisy ({p.journal.length-RECENT})</summary>{p.journal.slice(RECENT).map((v,i)=><p className="journal-line" key={i}>{modernizeJournal(v)}</p>)}</details>}</>}</section>}</div><div className="save-status">{status}</div></>}<nav>{tabs.map(([k,label,icon])=><button key={k} disabled={locked&&k!=='story'} className={(locked?k==='story':tab===k)?'active':''} onClick={()=>setTab(k)}><span>{icon}</span>{label}</button>)}</nav></main></Others.Provider>;
}
// Wielkość tekstu i spokojniejsze ekrany działają od pierwszej klatki, zanim React cokolwiek narysuje.
applySettings(loadSettings());
createRoot(document.getElementById('root')!).render(<App/>);
if(import.meta.env.PROD)window.addEventListener('load',watchUpdates);
