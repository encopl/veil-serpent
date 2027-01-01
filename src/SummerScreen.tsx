/** Koniec roku, wakacje i świadectwo. Reguły są w summer.ts, ekran tylko wysyła akcje `year:`. */
import React,{useState} from 'react';
import {personArt} from './art';
import {EXAM_IDS,SUBJECTS,SUBJECT_IDS} from './curriculum';
import {EXAM_NAMES,gradeOf} from './education';
import type {Player} from './engine';
import type {PersonId} from './people';
import {nameOf} from './social';
import {SUMMER_SCENES,leaveBlocked,leftBehind,summerScene} from './summer';
import {OF_YEAR,certificates,yearOf,type Certificate,type SchoolYear} from './year';
type Props={p:Player;run:(a:string)=>void};
export function SummerScreen({p,run}:Props){
 const s=summerScene(p);if(!s)return null;const at=p.summer!.picks.length,who=p.summer!.who,report=p.school?.report;
 return <><div className="eyebrow">WAKACJE · {at+1}/{SUMMER_SCENES}</div>{report&&<div className="trip-report">{report.lines.map((l,i)=><p key={i} className={i?'fine left':''}>{l}</p>)}</div>}
  <h2>{s.title}</h2>{at===1?<div className="aside"><img src={personArt((who==='warden'?'rook':who) as PersonId)} alt={'Portret: '+nameOf(who)}/><p>{s.text}</p></div>:<p>{s.text}</p>}
  {s.choices.map((c,i)=><button className="choice" key={at+'-'+i} onClick={()=>run('year:pick:'+at+':'+i)}><span><b>{c.title}</b><small>{c.desc}</small></span><i>›</i></button>)}</>;
}
/** Propozycja wyjazdu w Wielkiej Sali. Nic nie dzieje się bez drugiego, świadomego dotknięcia. */
export function YearEnd({p,run}:Props){
 const [sure,setSure]=useState(false);if(leaveBlocked(p)!==null)return null;const {lost,kept}=leftBehind(p);
 return <article className="school-event mission"><span className="eyebrow">KONIEC ROKU</span><h3>Kufry stoją już w holu</h3><p>Pociąg odjeżdża, kiedy zechcesz. Możesz też zostać i dokończyć to, co zaczęte: zamek nikogo nie wygania.</p>
  {!sure?<button className="choice" onClick={()=>setSure(true)}><span><b>Zakończ rok i jedź do domu</b><small>Najpierw zobaczysz, co zostaje za Tobą</small></span><i>›</i></button>
  :<>{lost.length>0&&<><h4>Tego już nie zrobisz</h4><ul>{lost.map(x=><li key={x}>{x}</li>)}</ul></>}<h4>Jedzie z Tobą</h4><ul>{kept.map(x=><li key={x}>{x}</li>)}</ul><p className="fine left">Przed wyjazdem gra odłoży na tym urządzeniu kopię postaci z końca {OF_YEAR[yearOf(p)]} roku. Znajdziesz ją na liście czarodziejów.</p>
   <button className="primary" onClick={()=>run('year:leave')}>Wsiądź do pociągu <span>→</span></button><button className="secondary" onClick={()=>setSure(false)}>Jeszcze zostaję</button></>}</article>;
}
export const CertificateCard=({p}:{p:Player})=><>{certificates(p).map((c,i)=><CertificateOf key={i} c={c} year={(i+1) as SchoolYear}/>)}</>;
function CertificateOf({c,year}:{c:Certificate;year:SchoolYear}){
 return <details className="spell certificate"><summary><b>Świadectwo {OF_YEAR[year]} roku</b></summary><dl>{SUBJECT_IDS.map(s=><React.Fragment key={s}><dt>{SUBJECTS[s].name}</dt><dd>wiedza {c.subjects[s].knowledge}{SUBJECTS[s].practical?' · praktyka '+c.subjects[s].practice:''} · lekcje {c.subjects[s].lessons}/5</dd></React.Fragment>)}
  {EXAM_IDS.map(e=><React.Fragment key={e}><dt>{EXAM_NAMES[e]}</dt><dd>{c.exams[e]===null?'bez podejścia':gradeOf(c.exams[e]!).name+' ('+c.exams[e]+'/100)'}</dd></React.Fragment>)}
  <dt>Puchar Domów</dt><dd>{c.won?'Twój dom zwyciężył':'zdobył go inny dom'} · Twój wkład {c.points}</dd><dt>Turniej pojedynków</dt><dd>{c.tournament===4?'zwycięstwo':c.tournament?'wygrane rundy: '+c.tournament:'bez wygranej rundy'}</dd></dl></details>;
}
