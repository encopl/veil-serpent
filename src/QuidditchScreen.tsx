/** Mecz, nabór, treningi, trybuny i tabela. Zasady są w quidditch.ts, a ekran tylko pokazuje szanse i wysyła akcje `quid:`. */
import React from 'react';
import {HOUSES,LOCATIONS,type Location} from './data';
import {MONTHS} from './calendar';
import type {Player} from './engine';
import {CUP_POINTS,FAN,FAN_WAYS,LOSS_POINTS,MAX_TRAININGS,PLANS,PLAYS,POSITIONS,ROLES,SEEKER_WAYS,STAMINA,STYLES,TURNS,WAIT_GAIN,WAIT_RISK,WIN_POINTS,captainOf,catchChance,fixtureOf,fixtures,gameNow,joinOpen,keepsSeat,matchNow,missedLine,nextGame,nextOwn,oddsOf,own,planOf,plays,positionIn,quidBlocked,raceChance,roleName,scoreOf,seasonOf,seekerFrom,snitchless,table,teamOf,teamwork,waitLabel,pitchSetup,type Fixture,type SeekerWay} from './quidditch';
import {PitchScreen,Sparring} from './PitchScreen';
import type {Settings} from './settings';
import {displayOrder} from './shuffle';
import {ROMAN,yearOf} from './year';
type Run=(a:string)=>void;type Device={set:Settings;change:(s:Settings)=>void};
function Act({why,title,desc,onClick}:{why:string|null;title:string;desc:string;onClick:()=>void}){return <button className="choice" disabled={why!==null} onClick={onClick}><span><b>{title}</b><small>{desc}</small>{why&&<small className="why">{why}</small>}</span><i>›</i></button>}
const pair=(f:Fixture)=>HOUSES[f.home].name+' – '+HOUSES[f.away].name;
/** Trwający mecz zajmuje cały ekran, jak pojedynek. */
export function MatchScreen({p,run,set,change}:{p:Player;run:Run}&Device){
 const m=matchNow(p);if(!m)return null;
 if(m.pitch)return <PitchScreen key={p.id+m.game} setup={pitchSetup(p,m,set.slow)} calm={set.calm} slow={set.slow} setSlow={slow=>change({...set,slow})} mark={(t,us,them)=>run(['quid:pitch:mark',t,us,them].join(':'))} leave={{title:'Dokończ mecz decyzjami',go:()=>run('quid:pitch:decide')}} done={r=>run(['quid:pitch:end',r.us,r.them,r.snitch===undefined?'x':+r.snitch,r.a,r.b].join(':'))}/>;
 const f=fixtureOf(p,m.game),pos=positionIn(p,m.game),{plan,told}=planOf(p,m),row=(a:string,title:string,desc:string)=><Act why={quidBlocked(p,a)} title={title} desc={desc} onClick={()=>run(a)}/>;
 const last=(p.quidditch!.season.role==='seeker'||p.quidditch!.season.role==='reserve')&&pos!=='seeker';
 return <><div className="eyebrow">QUIDDITCH · {pair(f).toUpperCase()}</div>
  <div className="scoreboard" role="status"><div><small>{HOUSES[f.home].name}</small><b>{m.us}</b></div><span>{m.sight?'Znicz!':'Kwadrans '+(m.turn+1)+(snitchless(p,m.game)?'/'+TURNS:'')}</span><div><small>{HOUSES[f.away].name}</small><b>{m.them}</b></div></div>
  <p>{m.line}</p>{last&&m.turn===0&&<p className="muted small">Znicz nie wrócił, więc szukający pomaga dziś w ataku.</p>}
  <div className="chips"><span>Siły {'●'.repeat(m.st)}{'○'.repeat(STAMINA+1-m.st)}</span>{!snitchless(p,m.game)&&<span>Szansa na znicz {catchChance(p,m)}%</span>}<span>Zgranie {teamwork(p)}</span></div>
  {m.sight?<><h2>Złoty punkt nad trawą</h2><p>Widzisz go. Ich szukający jeszcze nie. {m.them-m.us>=150?'Uwaga: przegrywacie tak wysoko, że sam znicz nie wystarczy.':'Kto go złapie, dostaje 150 punktów i kończy mecz.'}</p>{row('quid:dive','Nurkuj teraz','Szansa '+catchChance(p,m)+'%')}{row('quid:hold','Poczekaj, aż zwolni','Szansa wzrośnie o '+WAIT_GAIN+' punktów, ale z ryzykiem '+WAIT_RISK+'% rywal złapie go pierwszy')}</>
  :<><h2>{told?PLANS[plan].name:'Ustawienia nie widać'}</h2><p>{told?PLANS[plan].tell:'Mgła, słońce albo spryt. '+STYLES[f.away].desc}</p>
   {displayOrder(p,'quid|'+pos,4).map(n=>{const x=PLAYS[pos][n],o=oddsOf(p,m,n);return <button className="choice play" key={n} disabled={quidBlocked(p,'quid:play:'+m.turn+':'+n)!==null} onClick={()=>run('quid:play:'+m.turn+':'+n)}><span><b>{x.title}</b><small>{x.desc}</small><small className="fine left">{o.reasons.join(' · ')}</small></span><i>{o.low===o.high?o.chance:o.low+'–'+o.high}%</i></button>})}
   <p className="muted small">{snitchless(p,m.game)?'Mecz trwa siedem kwadransów i wygrywają bramki. Przewaga, która zwykle pomaga szukającemu, dziś daje dodatkowe punkty.':'Znicz pojawia się między czwartym a siódmym kwadransem. Prowadząca drużyna ma na niego większą szansę.'}</p></>}</>;
}
/** Boisko: nabór, trening, mecz i trybuny. */
export function LocationQuidditch({p,run,set,change}:{p:Player;run:Run}&Device){
 if(yearOf(p)<2||p.stage<1||p.location!=='court')return null;
 const s=seasonOf(p),now=gameNow(p),next=nextOwn(p),act=(a:string,title:string,desc:string)=><Act key={a} why={quidBlocked(p,a)} title={title} desc={desc} onClick={()=>run(a)}/>;
 return <>{now&&<article className="school-event challenge"><span className="eyebrow">QUIDDITCH · DZIŚ</span><h3>{pair(now)}</h3>{plays(p,now.game)?<><p>Drużyna stoi już przy szatni. {captainOf(p.house,yearOf(p))} patrzy na zegar, a potem na Ciebie.</p>{act('quid:match:2d','Zagraj mecz w 2D','1 pora dnia · sterujesz miotłą, 2–4 minuty')}{act('quid:match','Poprowadź mecz decyzjami','1 pora dnia · '+POSITIONS[positionIn(p,now.game)].as+' · wygrana '+WIN_POINTS+', przegrana '+LOSS_POINTS+' punktów domu')}<p className="muted small">Na trybunach też jest miejsce, ale wtedy drużyna zagra bez Ciebie.</p></>:<p>Trybuny są pełne. Gdzie siadasz?</p>}{FAN_WAYS.map(w=>act('quid:fan:'+w,FAN[w].title,'1 pora dnia · '+FAN[w].desc))}</article>}
  {joinOpen(p)&&<details className="school-event"><summary><b>Nabór do drużyny quidditcha</b></summary><p>Kapitan: {captainOf(p.house,yearOf(p))}. Trzy mecze w roku i najwyżej {MAX_TRAININGS} treningi. Każda pozycja ma tyle samo do powiedzenia i żadna nie jest obowiązkowa.</p>
   {ROLES.filter(r=>r!=='seeker'&&!(r==='reserve'&&keepsSeat(p))).map(r=>act('quid:join:'+r,roleName(r),r==='reserve'?'1 pora dnia · jeden mecz w sezonie, w lutym':'1 pora dnia · '+POSITIONS[r].job))}
   {keepsSeat(p)?act('quid:join:seeker','Szukający','1 pora dnia · Twoje miejsce z zeszłego roku'):yearOf(p)<seekerFrom(p.house)?<p className="muted small">O stałe miejsce szukającego można walczyć od roku {ROMAN[seekerFrom(p.house)]}.</p>:<><p className="label">Miejsce szukającego</p>{(Object.keys(SEEKER_WAYS) as SeekerWay[]).map(w=>act('quid:join:seeker:'+w,SEEKER_WAYS[w].title,'1 pora dnia · '+SEEKER_WAYS[w].desc+(w==='race'?' · szansa '+raceChance(p)+'%':'')))}</>}</details>}
  {s.role!==null&&next&&!now&&s.trained.length<MAX_TRAININGS&&<details className="school-event"><summary><b>Trening quidditcha</b></summary><p>{roleName(s.role)}, zgranie {teamwork(p)}/10. Treningi w tym sezonie: {s.trained.length} z {MAX_TRAININGS}, najwyżej jeden w miesiącu.</p>{act('quid:train:drill','Zgrywaj się z drużyną','1 pora dnia · zgranie +2 do końca sezonu')}{act('quid:train:scout','Podglądaj rywali','1 pora dnia · '+HOUSES[next.away].name+': w następnym meczu rozpoznasz prawie każde ustawienie')}</details>}
  {yearOf(p)>=2&&<Sparring p={p} set={set} change={change}/>}</>;
}
/** Tabela i terminy, obok Pucharu Domów. */
export function QuidditchTable({p}:{p:Player}){
 if(yearOf(p)<2)return null;const s=seasonOf(p),missed=missedLine(p);
 return <><h2>Quidditch</h2>{s.role!==null&&<p>Grasz w drużynie: {roleName(s.role).toLowerCase()}, zgranie {teamwork(p)}/10.{missed?' '+missed:''}</p>}
  <table className="quid-table"><thead><tr><th>Dom</th><th>Mecze</th><th>Wygrane</th><th>Punkty</th></tr></thead><tbody>{table(p).map(r=><tr key={r.house} className={r.house===p.house?'own':''}><td>{r.place}. {HOUSES[r.house].name}</td><td>{r.played}</td><td>{r.won}</td><td>{r.points}</td></tr>)}</tbody></table>
  <div className="fixtures">{fixtures(p).map(f=>{const r=scoreOf(p,f.game);return <p key={f.game}><small>{MONTHS[f.month]}</small> {pair(f)} <b>{r?r.us+' : '+r.them:own(f.game)?'Twój dom':'—'}</b></p>})}</div>
  <p className="muted small">Mecze odbywają się w sobotę w południe. O miejscu decydują zwycięstwa, a przy równej liczbie suma punktów. Mistrzostwo daje domowi {CUP_POINTS} punktów, jeśli grasz w drużynie.</p>
  {s.role!==null&&<details><summary>Drużyna</summary>{teamOf(p.house,yearOf(p),s.role==='reserve'?undefined:s.role).map(x=><p className="fine left" key={x.name}><b>{x.name}</b> · {POSITIONS[x.pos].name}<br/>{x.who}</p>)}</details>}</>;
}
/** Termin w planie szkolnym. */
export function QuidditchPlan({p,run,go}:{p:Player;run:Run;go:(l:Location)=>void}){
 const f=nextGame(p);if(!f||p.stage<1)return null;const mine=plays(p,f.game),title=pair(f)+(mine?' · grasz':'');
 return gameNow(p)?<Act why={null} title={'Dziś mecz: '+title} desc={LOCATIONS.court.name} onClick={()=>go('court')}/>:<Act why={quidBlocked(p,'quid:wait')} title={'Quidditch: '+title} desc={MONTHS[f.month]+', sobota, południe · poczekaj '+waitLabel(p,f)} onClick={()=>run('quid:wait')}/>;
}
