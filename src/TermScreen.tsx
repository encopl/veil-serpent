import {Taken} from './ArchiveScreen';
import {hasPerk} from './way';
import React from 'react';
import {LOCATIONS,SPELLS,type Location} from './data';
import {MAX_KNOWLEDGE,darkBlocked,darkOf,inquiryOpen,lieWorks,permitted} from './darkArts';
import {ACCEPT_AT,MAX_MENTORS,MENTORS,MENTOR_IDS,mentorBlocked,mentorOf,mentorPlace,mentorTrust,pupilOf,tierOf,weakest} from './mentors';
import {ERRANDS} from './errands';
import {KIND_NAMES,openScenes,sceneBlocked,termScene} from './secondTerm';
import {ENEMIES,TAGS} from './enemies';
import {yearOf,type SchoolYear} from './year';
import {penanceNow,penancePlace,rulesOf,PENALTY,riskLine,ruleBlocked} from './regulations';
import {EVENINGS,HOST_IDS,eveningBlocked,eveningFree,eveningsSeen,greeting,nextEvening,promise} from './evenings';
import {RHYTHM,rhythm,scouted,roundOf,roundsOf,tournamentBlocked} from './tournament';
import {periodsLabel} from './calendar';
import {MENTOR_ART} from './art';
import {inSecondTerm} from './education';
import type {Player} from './engine';
type Props={p:Player;run:(a:string)=>void};
function Act({why,title,desc,onClick,k}:{why:string|null;title:string;desc:string;onClick:()=>void;k?:string}){return <button className="choice" disabled={why!==null} onClick={onClick}><span><b>{title}</b><small>{desc}</small>{k&&<Taken k={k}/>}{why&&<small className="why">{why}</small>}</span><i>›</i></button>}
const textOf=(p:Player,t:string|((p:Player)=>string))=>typeof t==='string'?t:t(p);
/** Wydarzenia, zajęcia, wyzwania i misja dostępne w bieżącej lokacji. */
export function LocationScenes({p,run}:Props){
 return <>{inquiryOpen(p)&&<Inquiry p={p} run={run}/>}{openScenes(p).filter(id=>termScene(id)!.location===p.location).map(id=>{const s=termScene(id)!;return <article className={'school-event '+s.kind} key={id}><span className="eyebrow">{KIND_NAMES[s.kind].toUpperCase()}</span><h3>{s.title}</h3><p>{textOf(p,s.text)}</p>{(s.periods??1)>1&&<small>Trwa {periodsLabel(s.periods!)}</small>}
  {s.choices.map((c,i)=>{const a='sc:'+id+':'+i;return <Act key={a} k={a} why={sceneBlocked(p,a)} title={c.title} desc={c.desc+(c.spell?' · '+SPELLS[c.spell].cost+' EM':'')+(c.risk?' · '+riskLine(p,c.risk):'')} onClick={()=>run(a)}/>})}</article>})}{penancePlace(p)===p.location&&<Penance p={p} run={run}/>}
  {p.location==='court'&&inSecondTerm(p)&&p.stage>=1&&<Tournament p={p} run={run}/>}</>;
}
/** Szlaban albo zadanie naprawcze: krótka scena z nauczycielem. */
function Penance({p,run}:Props){
 const s=penanceNow(p)!;return <article className="school-event danger"><span className="eyebrow">{rulesOf(p).due!.repair?'ZADANIE NAPRAWCZE':'SZLABAN'}</span><h3>{s.title}</h3><p>{s.text}</p>{s.choices.map((c,i)=><Act key={i} why={ruleBlocked(p,'rule:serve:'+i)} title={c.title} desc={'1 pora dnia · '+c.desc} onClick={()=>run('rule:serve:'+i)}/>)}</article>;
}
/** Wolny wieczór w pokoju wspólnym. Nagroda albo jej brak są znane przed wyborem. */
export function EveningBoard({p,run}:Props){
 if(p.location!=='dorm'||!eveningFree(p))return null;
 return <details className="school-event"><summary><b>Wolny wieczór</b> <small>{hasPerk(p,'evening')?'Dwa razy w miesiącu':'Raz w miesiącu'}, wieczorem</small></summary><p>Nie każdy wieczór coś daje. Niektóre po prostu się pamięta.</p>{HOST_IDS.filter(h=>nextEvening(p,h)).map(h=>{const said=greeting(p,h);return <Act key={h} why={eveningBlocked(p,'eve:'+h)} title={EVENINGS[h].name+' ('+eveningsSeen(p,h)+' z 4)'} desc={EVENINGS[h].desc+' · '+promise(p,h)+(said?' · '+said:'')} onClick={()=>run('eve:'+h)}/>})}</details>;
}
/** Czego uczy turniej danego roku. */
const FOCUS:Record<SchoolYear,string>={1:'Rok I: atak i obrona. Osłona na impuls, unik na szybki atak.',2:'Rok II: zamiary. Każdy rywal ma swoją kolejność ruchów.',3:'Rok III: kontrola. Usuwaj efekty i pilnuj dystansu.',4:'Rok IV: siły. Energia, koncentracja i oddech liczą się bardziej niż jeden mocny czar.',5:'Rok V: adaptacja. Gdy rywal zapowie nowy plan, zmień swój.',6:'Rok VI: strategia. Szukaj planu dłuższego niż jedna tura.',7:'Rok VII: mistrzostwo. Przyda się wszystko, co umiesz.'};
function Tournament({p,run}:Props){
 const n=roundOf(p),r=roundsOf(p)[n];
 return <article className="school-event challenge"><span className="eyebrow">TURNIEJ POJEDYNKÓW</span><h3>{r?r.name:'Turniej wygrany'}</h3><ol className="rounds">{roundsOf(p).map((x,i)=><li key={x.name} className={i<n?'done':i===n?'now':''}><b>{i<n?'✓':i+1}</b><small>{x.name}<br/>{ENEMIES[x.enemy].name}</small></li>)}</ol>{r&&<p className="muted small">{FOCUS[yearOf(p)]}</p>}{r&&(rhythm(p)>0||hasPerk(p,'prime')||scouted(p))&&<p className="muted small">Słabości: {ENEMIES[r.enemy].weak.map(t=>TAGS[t]).join(', ')||'brak'}{rhythm(p)>0||hasPerk(p,'prime')?' · Odporności: '+(ENEMIES[r.enemy].resist.map(t=>TAGS[t]).join(', ')||'brak'):'. Widać je na treningach.'}</p>}
  {r?<Act why={tournamentBlocked(p)} title={'Stań do walki: '+ENEMIES[r.enemy].name} desc={rhythm(p)?'Znasz już słabości i rytm tego rywala: ciosy słabsze o '+rhythm(p)*RHYTHM:'Jedno podejście dziennie · po porażce znasz rywala lepiej, a jego ciosy słabną'} onClick={()=>run('tour:fight')}/>:<p>Twoje imię wygrawerowano na tablicy przy arenie.</p>}</article>;
}
function Inquiry({p,run}:Props){
 const row=(a:string,title:string,desc:string)=><Act why={darkBlocked(p,a)} title={title} desc={desc} onClick={()=>run(a)}/>;
 return <article className="school-event danger"><span className="eyebrow">ROZMOWA Z LUPINEM</span><h3>„Pokaż mi swoją różdżkę”</h3><p>Lupin wie, że w zamku użyto zakazanej magii. Nie wie, że to Ty. Jeszcze pyta.</p>
  {row('dark:confess','Przyznaj się','Dom traci 10 punktów · zaufanie Lupina rośnie · ślad znika')}{row('dark:lie','Zaprzecz',lieWorks(p)?'Ślad jest słaby. Priori Incantatem nic nie wykaże.':'Ślad jest wyraźny. Kłamstwo wyjdzie na jaw: 20 punktów i zaufanie Lupina.')}{row('dark:ally','Poproś przyjaciela o wstawiennictwo','Zaufanie 8+ · przyjaciel zapłaci za to zaufaniem do Ciebie')}</article>;
}
/** Skrót w planie: co i gdzie czeka na gracza. */
export function SceneList({p,go}:{p:Player;go:(l:Location)=>void}){
 const list=openScenes(p),due=penancePlace(p);if(!list.length&&!inquiryOpen(p)&&!due)return null;
 return <><h3>Czekają na Ciebie</h3>{inquiryOpen(p)&&<Act why={null} title="Rozmowa z profesorem Lupinem" desc="Pilne · Wielka Sala" onClick={()=>go('hall')}/>}{due&&<Act why={null} title={penanceNow(p)!.title} desc={'Do odrobienia w terminie, inaczej '+PENALTY[2]+' · '+LOCATIONS[due].name} onClick={()=>go(due)}/>}{list.map(id=>{const s=termScene(id)!;return <Act key={id} why={s.location==='crypt'&&!p.flags.includes('crypt-open')?'Krypta jest zamknięta.':null} title={s.title} desc={KIND_NAMES[s.kind]+' · '+LOCATIONS[s.location].name} onClick={()=>go(s.location)}/>})}</>;
}
export function MentorList({p,run,go}:Props&{go:(l:Location)=>void}){
 return <><p>Każdy nauczyciel może pomóc po lekcjach. Mentor uczy dodatkowo tego, czego nie ma w programie. Liczą się obecność na lekcjach, charakter i wiedza, a nie dom. Możesz mieć najwyżej {MAX_MENTORS} mentorów (masz {pupilOf(p).length}).</p>
  {MENTOR_IDS.map(id=>{const m=MENTORS[id],r=mentorOf(p,id),trust=mentorTrust(p,id),place=mentorPlace(id),task=m.tasks[r.tasks],spell=weakest(p,id),tier=tierOf(p),own=tier!==null&&r.own?.[tier],row=(v:string,title:string,desc:string)=>{const a='mentor:'+id+':'+v;return <Act why={mentorBlocked(p,a)} title={title} desc={desc} onClick={()=>run(a)}/>};
   return <article className={'spell mentor '+(r.pupil?'mine':'')} key={id}><div className="mentor-head"><img src={MENTOR_ART[id]} alt={'Portret: '+m.name}/><div><h3>{m.name}</h3><small>{LOCATIONS[place].name}{r.pupil&&' · Twój mentor'}</small><p>{m.desc}</p></div></div><small>{m.prefers}</small>
    <div className="meter"><div><span>Zaufanie</span><b>{trust}{!r.pupil&&trust<ACCEPT_AT&&' z '+ACCEPT_AT}</b></div><div className="track"><i style={{width:Math.max(0,Math.min(100,100*trust/(r.pupil?20:ACCEPT_AT)))+'%',background:'#c7ac75'}}/></div></div>
    {row('talk','Porozmawiaj','1 pora dnia · zaufanie +1')}
    {row('consult','Konsultacja','1 pora dnia · omówienie ostatniego błędu i podpowiedź na następną lekcję · raz w miesiącu')}
    {tier!==null&&(own?<p className="good">Zadanie „{ERRANDS[id][tier].title}” za Tobą.</p>:row('own','Zadanie od nauczyciela: '+ERRANDS[id][tier].title,'2 pory dnia · dwa kroki · zaufanie, opanowanie znanego czaru i ślad w kronice'))}
    {!r.pupil?row('ask','Poproś o opiekę','1 pora dnia · zadania i trening'):<>{task?row('task','Zadanie: '+task.title,task.desc+(r.tasks===1?' · nagroda: +1 do cechy':'')):<p className="good">Nauka ukończona. „Teraz to Ty uczysz mnie”.</p>}{row('train','Trening indywidualny',spell?SPELLS[spell].name+' +20 opanowania · raz dziennie':'Raz dziennie')}<button className="secondary" disabled={mentorBlocked(p,'mentor:'+id+':leave')!==null} onClick={()=>run('mentor:'+id+':leave')}>Zakończ naukę</button></>}
    {p.location!==place&&<button className="secondary" onClick={()=>go(place)}>Przejdź: {LOCATIONS[place].name}</button>}</article>})}</>;
}
const level=(n:number)=>n===0?'brak':n<6?'słaby':n<14?'wyraźny':'silny';
/** Zakazana magia w księdze zaklęć: wiedza, praktyka, ślad i podejrzenia jako osobne rzeczy. */
export function DarkPanel({p,run}:Props){
 const d=darkOf(p),row=(a:string,title:string,desc:string)=><Act why={darkBlocked(p,a)} title={title} desc={desc} onClick={()=>run(a)}/>;
 return <details className="training dark"><summary>◈ Zakazana magia</summary><p>Wiedza nie jest zbrodnią. Ćwiczenie i użycie zostawiają ślad na różdżce, a świadkowie budzą podejrzenia. Dopóki nikt nic nie widział, nikt nic nie wie.</p>
  <dl className="dark-facts"><dt>Wiedza</dt><dd>{d.knowledge}/{MAX_KNOWLEDGE}</dd><dt>Ślad na różdżce</dt><dd>{level(d.trace)} ({d.trace})</dd><dt>Podejrzenia</dt><dd>{d.suspicion}/10</dd><dt>Użycia w walce</dt><dd>{d.uses}</dd></dl><small>Ślad i podejrzenia słabną o 1 co dwa dni gry.</small>
  {row('dark:read','Czytaj o klątwach','Wieczorem, w Bibliotece · wiedza +10'+(permitted(p)?' · Lupin wyraził zgodę':' · podejrzenia +2'))}{row('dark:learn','Odtwórz zakazaną formułę','Crucio · wiedza to za mało')}{row('dark:practice','Ćwicz w ukryciu','Krypta · '+SPELLS.veil.cost+' EM · opanowanie +10, ślad +3')}{row('dark:cleanse','Oczyść różdżkę','Pokój wspólny · Finite Incantatem · 2 pory dnia · ślad −6')}</details>;
}
