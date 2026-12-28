/** Tablica ogłoszeń, spotkania i sześć zagadek klubowych. Zasady są w clubs.ts i clubPuzzles.ts. */
import React,{useState} from 'react';
import {LOCATIONS,type Location} from './data';
import {MONTHS} from './calendar';
import type {Player} from './engine';
import {CLUBS,CLUB_IDS,MAX_TRIES,MEETING_MONTHS,beastState,clubBlocked,clubNow,clubPlace,clubsOf,duelState,encode,introOf,meetingOpen,nextMeeting,puzzleOf,storyOf,type ClubId} from './clubs';
import {ALARM,MOVES,brewRun,legal,type Intent,type Op} from './clubPuzzles';
import {BEASTS,BREW_NAMES,HERB_SETTINGS,HERB_SIGNS} from './clubTexts';
import {puzzleNumber} from './clubs';
import {displayOrder} from './shuffle';
import {yearOf} from './year';
type Run=(a:string)=>void;
function Act({why,title,desc,onClick}:{why:string|null;title:string;desc:string;onClick:()=>void}){return <button className="choice" disabled={why!==null} onClick={onClick}><span><b>{title}</b><small>{desc}</small>{why&&<small className="why">{why}</small>}</span><i>›</i></button>}
const INTENT=([k,v]:Intent)=>k==='hit'?'szybki cios za '+v:k==='heavy'?'potężny cios za '+v:k==='guard'?'osłona +'+v:'nabiera tchu';
const OP=([k,v]:Op)=>k==='add'?(v>0?'moc +'+v:'moc −'+-v):k==='mul'?'moc ×'+v:'odwraca moc na skali';
type Puzzle={p:Player;send:(n:number)=>void;can:(n:number)=>boolean};
function Duel({p,send,can}:Puzzle){
 const z=puzzleOf(p,'duel',clubNow(p)!.n),s=duelState(p);
 return <><div className="chips"><span>Życie {s.hp}</span><span>Energia {s.em}</span><span>Rywal {s.foe}</span>{s.shield>0&&<span>Osłona rywala {s.shield}</span>}</div>
  <ol className="turns">{z.intents.map((x,i)=><li key={i} className={i===s.turn?'now':i<s.turn?'done':''}>Tura {i+1}: {INTENT(x)}</li>)}</ol><p className="muted small">Najpierw działa Twój ruch, a potem ruch rywala. Rywal musi upaść najpóźniej w turze {z.intents.length}.</p>
  {z.moves.map((k,n)=><button className="choice play" key={k} disabled={!can(n)} onClick={()=>send(n)}><span><b>{MOVES[k].name}</b><small>{MOVES[k].desc}</small></span><i>{MOVES[k].cost} EM</i></button>)}</>;
}
function Brew({p,send,can}:Puzzle){
 const now=clubNow(p)!,z=puzzleOf(p,'brew',now.n),v=brewRun(z,now.picks).v;
 return <><div className="brew-scale" role="img" aria-label={'Moc '+v+' z '+z.max+', zamówienie '+z.goal}>{Array.from({length:z.max+1},(_,i)=><i key={i} className={(i===v?'at ':'')+(i===z.goal?'goal':'')}>{i}</i>)}</div>
  <p className="muted small">Teraz moc {v}, zamówienie {z.goal}. Poniżej 0 wywar gaśnie, powyżej {z.max} kipi. Trzeba użyć wszystkich składników. „Odwraca” znaczy: {z.max} minus obecna moc.</p>
  {z.items.map((x,n)=><button className="choice play" key={x.id} disabled={!can(n)} onClick={()=>send(n)}><span><b>{BREW_NAMES[x.id]}</b><small>{now.picks.includes(n)?'już w kociołku':OP(x.op)}</small></span><i>{now.picks.includes(n)?now.picks.indexOf(n)+1+'.':'+'}</i></button>)}</>;
}
function Herb({p,send}:Puzzle){
 const z=puzzleOf(p,'herb',clubNow(p)!.n),[set,setSet]=useState([1,1,1]);
 return <><p><b>Objawy:</b> {HERB_SIGNS.map((x,i)=>x.signs[z.signs[i]+1]).join(' ')}</p>{z.quirk>=0&&<p className="source">Kaprys: {HERB_SIGNS[z.quirk].quirk}</p>}
  {HERB_SIGNS.map((x,i)=><div key={x.name}><p className="label">{x.name}</p><div className="segments three">{HERB_SETTINGS.map((l,k)=><button key={l} aria-pressed={set[i]===k} className={set[i]===k?'active':''} onClick={()=>setSet(set.map((v,j)=>j===i?k:v))}>{l}</button>)}</div></div>)}
  <button className="primary" onClick={()=>send(encode(set,3))}>Ustaw doniczkę <span>→</span></button></>;
}
const PIECES:Record<string,[string,string]>={k:['♚','król'],q:['♛','hetman'],r:['♜','wieża'],b:['♝','goniec'],n:['♞','skoczek'],p:['♟','pionek']};
function Chess({p,send}:Puzzle){
 const z=puzzleOf(p,'chess',clubNow(p)!.n),[from,setFrom]=useState<number|null>(null),to=from===null?[]:legal(z.board,from),white=(c:string)=>c>='A'&&c<='Z';
 return <><div className="chess" role="grid" aria-label="Plansza pięć na pięć">{[...z.board].map((c,i)=>{const mine=c!=='.'&&white(c),name=c==='.'?'puste':(mine?'biały ':'czarny ')+PIECES[c.toLowerCase()][1];return <button key={i} role="gridcell" aria-label={name+', kolumna '+(i%5+1)+', rząd '+(5-Math.floor(i/5))} className={(((i%5)+Math.floor(i/5))%2?'dark ':'')+(mine?'white ':'')+(from===i?'from ':'')+(to.includes(i)?'to ':'')+(z.refuses===i?'refuses':'')} onClick={()=>to.includes(i)?send(from!*25+i):setFrom(mine&&i!==z.refuses?(from===i?null:i):null)}>{c==='.'?'':PIECES[c.toLowerCase()][0]+'\uFE0E'}</button>})}</div>
  <p className="muted small">Grasz białymi, pionki idą w górę. {z.refuses>=0?'Przekreślona figura dziś odmawia i nie ruszy się z pola, ale nadal pilnuje swoich pól. ':''}{from===null?'Dotknij figury, a potem pola.':'Dotknij podświetlonego pola.'}</p></>;
}
const RUNES=['ᚠ','ᚢ','ᚦ','ᚱ','ᚲ','ᛉ'];
function Code({p,send}:Puzzle){
 const z=puzzleOf(p,'code',clubNow(p)!.n),L=z.secret.length,[word,setWord]=useState<number[]>([]),[out,setOut]=useState<number[]>([]);
 return <><table className="quid-table"><thead><tr><th>Cudza próba</th><th>Na miejscu</th><th>Na złym</th></tr></thead><tbody>{z.clues.map((c,i)=><tr key={i}><td className="runes">{c.try.map(k=>RUNES[k]).join(' ')}</td><td>{c.hit}</td><td>{c.near}</td></tr>)}</tbody></table>
  <p className="muted small">Słowo ma {L} różne runy. „Na złym” znaczy: runa jest w słowie, ale stoi gdzie indziej.</p>
  <div className="slots runes" aria-label="Twoje słowo">{Array.from({length:L},(_,i)=><button key={i} aria-label={word[i]===undefined?'puste miejsce':'usuń runę '+(i+1)} onClick={()=>setWord(word.filter((_,j)=>j!==i))}>{word[i]===undefined?'·':RUNES[word[i]]}</button>)}</div>
  <div className="slots runes">{Array.from({length:z.runes},(_,k)=><button key={k} aria-label={'runa '+(k+1)} disabled={word.includes(k)||word.length===L} className={out.includes(k)?'out':''} onClick={()=>setWord([...word,k])}>{RUNES[k]}</button>)}</div>
  <details><summary>Notatki: skreśl runy</summary><div className="slots runes">{Array.from({length:z.runes},(_,k)=><button key={k} aria-label={'skreśl runę '+(k+1)} aria-pressed={out.includes(k)} className={out.includes(k)?'out':''} onClick={()=>setOut(out.includes(k)?out.filter(x=>x!==k):[...out,k])}>{RUNES[k]}</button>)}</div></details>
  <button className="primary" disabled={word.length<L} onClick={()=>send(encode(word,z.runes))}>Odczytaj słowo <span>→</span></button></>;
}
function Beast({p,send}:Puzzle){
 const now=clubNow(p)!,z=puzzleOf(p,'beast',now.n),s=beastState(p),b=BEASTS[puzzleNumber(yearOf(p),now.n)],next=z.moods[s.turn+1];
 return <><h3>{b.name}</h3><div className="chips"><span>Odległość: {s.dist} {s.dist===1?'krok':s.dist<5?'kroki':'kroków'}</span><span>Niepokój {s.alarm}/{ALARM}</span><span>Zostało chwil: {z.moods.length-s.turn}</span></div>
  <p>{b.signs[z.moods[s.turn]]}</p>{next!==undefined&&<p className="source">{next===z.moods[s.turn]?'Nic nie zapowiada zmiany.':'Zaraz potem: '+b.signs[next][0].toLowerCase()+b.signs[next].slice(1)}</p>}
  <Act why={null} title="Zrób krok" desc="Bliżej o krok. Czujne zwierzę się zaniepokoi, a złe ucieknie" onClick={()=>send(0)}/><Act why={null} title="Poczekaj" desc="Nic nie robisz. Złemu zwierzęciu także to przeszkadza" onClick={()=>send(1)}/><Act why={null} title="Cofnij się" desc="Dalej o krok, ale niepokój maleje" onClick={()=>send(2)}/></>;
}
const VIEW:Record<ClubId,(x:Puzzle)=>React.JSX.Element>={duel:Duel,brew:Brew,herb:Herb,chess:Chess,code:Code,beast:Beast};
/** Trwające spotkanie z zagadką. */
export function ClubScreen({p,run}:{p:Player;run:Run}){
 const now=clubNow(p);if(!now)return null;const m=now.n?storyOf(p,now.club).b:storyOf(p,now.club).a,View=VIEW[now.club],a=(n:number)=>'club:try:'+(now.picks.length+now.tries*100)+':'+n;
 return <><div className="eyebrow">{CLUBS[now.club].name.toUpperCase()}</div><h2>{m[0]}</h2><p>{introOf(p,now.club,now.n)}</p><div className="section-rule"/><h3>{CLUBS[now.club].task}</h3>{now.line&&<p className="why" role="status">{now.line} {now.club!=='herb'&&'Próba '+(now.tries+1)+' z '+MAX_TRIES+'.'}</p>}
  <View p={p} send={n=>run(a(n))} can={n=>clubBlocked(p,a(n))===null}/>
  <button className="secondary" onClick={()=>run('club:skip')}>Pomiń zagadkę</button><p className="muted small">Historia klubu idzie dalej także bez rozwiązania, tylko nagroda jest mniejsza.</p></>;
}
/** Spotkania w bieżącym miejscu. */
export function LocationClubs({p,run}:{p:Player;run:Run}){
 return <>{clubsOf(p).member.filter(id=>clubPlace(p,id)===p.location&&meetingOpen(p,id)).map(id=>{const n=nextMeeting(p,id)!,s=storyOf(p,id);
  return <article className="school-event class" key={id}><span className="eyebrow">{CLUBS[id].name.toUpperCase()}</span><h3>{n===2?s.c.title:(n?s.b:s.a)[0]}</h3>{n===2?<><p>{introOf(p,id,2)}</p>{displayOrder(p,'club|'+id,3).map(i=><Act key={i} why={clubBlocked(p,'club:pick:'+id+':'+i)} title={s.c.choices[i].title} desc={'1 pora dnia · '+s.c.choices[i].desc} onClick={()=>run('club:pick:'+id+':'+i)}/>)}</>:<Act why={clubBlocked(p,'club:go:'+id)} title="Idź na spotkanie" desc={'1 pora dnia · '+CLUBS[id].task} onClick={()=>run('club:go:'+id)}/>}</article>})}</>;
}
/** Tablica ogłoszeń w pokoju wspólnym. */
export function ClubBoard({p,run}:{p:Player;run:Run}){
 if(yearOf(p)<2||p.stage<1||p.location!=='dorm')return null;const r=clubsOf(p);
 return <details className="school-event"><summary><b>Tablica ogłoszeń: kluby</b> <small>{r.member.length?r.member.map(id=>CLUBS[id].name).join(', '):'Nie należysz do żadnego'}</small></summary><p>Trzy spotkania w roku, każde trwa jedną porę. Najwyżej dwa kluby naraz, a zmienić je można we wrześniu. Nieobecność nic nie kosztuje.</p>
  {CLUB_IDS.map(id=>{const mine=r.member.includes(id),a='club:'+(mine?'leave':'join')+':'+id;return <Act key={id} why={clubBlocked(p,a)} title={(mine?'Wypisz się: ':'')+CLUBS[id].name} desc={CLUBS[id].keeper+' · '+LOCATIONS[clubPlace(p,id)].name+' · '+(mine?'Historia klubu zostaje w pamięci':CLUBS[id].desc)} onClick={()=>run(a)}/>})}</details>;
}
/** Klubowe terminy w planie. */
export function ClubPlan({p,go}:{p:Player;go:(l:Location)=>void}){
 return <>{clubsOf(p).member.map(id=>{const n=nextMeeting(p,id);if(n===null)return null;const ready=meetingOpen(p,id);return <Act key={id} why={ready?null:'Od miesiąca: '+MONTHS[MEETING_MONTHS[n]].toLowerCase()+'.'} title={CLUBS[id].name} desc={'Spotkanie '+(n+1)+' z 3 · '+LOCATIONS[clubPlace(p,id)].name} onClick={()=>go(clubPlace(p,id))}/>})}</>;
}
