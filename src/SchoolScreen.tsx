import React,{useEffect,useRef,useState} from 'react';
import {ATTRS,HOUSES,LOCATIONS,NPCS,SPELLS,type Location} from './data';
import {DAY,MONTHS,PERIODS,WEEKDAYS,YEAR,calendar,periodsLabel,slotLabel} from './calendar';
import {EXAM_IDS,SUBJECTS,SUBJECT_IDS,TIMETABLE,lessonsIn,practicalSets,theorySets,type ExamId,type SubjectId} from './curriculum';
import {EXAM_NAMES,LESSONS_PER_SUBJECT,programBlocked,inSecondTerm,PRACTICAL_MANA,TOTAL_LESSONS,blocked,examReadiness,drillMana,examSession,gradeOf,lessonMana,studyGain,lessonNow,missedLessons,nextExamTime,nextLessonTime,partnerOf,practiceNeed,current,repeatGain,schoolOf,type Report} from './education';
import {FINALS,cupShare,cupTable} from './cup';
import {MentorList,SceneList} from './TermScreen';
import {QuestList} from './QuestScreen';
import {schoolStatus} from './school';
import type {Player} from './engine';
import {CertificateCard} from './SummerScreen';
import {LAST_YEAR,ROMAN,yearOf,yearTime} from './year';
import {displayOrder} from './shuffle';
type Props={p:Player;run:(action:string)=>void;go:(l:Location)=>void};

/** Przycisk czynności: powód blokady pochodzi z silnika, UI go nie zgaduje. */
function Action({p,run,action,title,desc}:{p:Player;run:(a:string)=>void;action:string;title:string;desc:string}){
 const why=blocked(p,action);
 return <button className="choice" disabled={why!==null} onClick={()=>run(action)}><span><b>{title}</b><small>{desc}</small>{why&&<small className="why">{why}</small>}</span><i>›</i></button>;
}
export function SchoolReport({report,run}:{report:Report|null|undefined;run:(a:string)=>void}){
 const box=useRef<HTMLElement>(null);useEffect(()=>{box.current?.scrollIntoView({block:'nearest'})},[report]);
 return report?<article ref={box} className="school-event report" role="status"><h3>{report.title}</h3>{report.lines.map((l,i)=><p key={i}>{l}</p>)}<button className="secondary" onClick={()=>run('school:dismiss')}>Rozumiem</button></article>:null;
}
/** Trwająca lekcja albo egzamin. Zajmuje całą treść ekranu, podobnie jak pojedynek. */
export function SchoolActivity({p,run}:Omit<Props,'go'>){
 const a=schoolOf(p).active;if(!a)return null;
 if(a.kind==='exam'){
  const i=a.answers.length,theory=a.exam==='theory',year=yearOf(p),total=(theory?theorySets(year):practicalSets(year))[a.set].length;
  const head=<div className="eyebrow">{EXAM_NAMES[a.exam].toUpperCase()} · {i+1}/{total}</div>;
  if(theory){const q=theorySets(year)[a.set][i];return <>{head}<h2>{SUBJECTS[q.subject].name}</h2><p>{q.text}</p>{displayOrder(p,q.text,3).map(n=>[q.answers[n],n] as const).map(([t,n])=><Action key={i+'-'+n} p={p} run={run} action={'school:answer:'+n} title={t} desc="Wybierz odpowiedź"/>)}<p className="muted">Wynik zależy w 60% od odpowiedzi, a w 40% od średniej wiedzy.</p></>}
  const s=practicalSets(year)[a.set][i];return <>{head}<h2>{s.title}</h2><p>{s.text}</p>{displayOrder(p,s.title,s.options.length).map(n=>[s.options[n],n] as const).map(([o,n])=><Action key={i+'-'+n} p={p} run={run} action={'school:answer:'+n} title={o.text} desc={o.spell?'Liczy się opanowanie: '+SPELLS[o.spell].name:'Liczy się cecha: '+ATTRS[o.attr!]}/>)}<p className="muted">Punkty: trafność pomysłu, opanowanie i praktyka z przedmiotu {SUBJECTS[s.subject].name}.</p></>;
 }
 const subject=SUBJECTS[a.subject],year=yearOf(p),lesson=lessonsIn(year,a.subject)[a.lesson],q=lesson.question,partner=NPCS[partnerOf(p,a)];
 return <><div className="eyebrow">{subject.name.toUpperCase()} · LEKCJA {a.lesson+1}/{LESSONS_PER_SUBJECT}</div><h2>{lesson.title}</h2><small>{subject.teacher}</small>
  {a.answer===null?<><p>{lesson.intro}</p><blockquote>{q.text}</blockquote>{displayOrder(p,q.text,3).map(n=>[q.answers[n],n] as const).map(([t,n])=><Action key={n} p={p} run={run} action={'school:answer:'+n} title={t} desc="Odpowiedz przed klasą"/>)}</>
  :<><p className={a.answer===q.correct?'good':'warning'}>{a.answer===q.correct?'Dobra odpowiedź.':'To nie to.'} {q.explain}</p><blockquote>{lesson.task}</blockquote>
   <Action p={p} run={run} action="school:approach:practice" title={subject.practical?'Ćwicz praktycznie':'Pracuj ze źródłem'} desc={lessonMana(p)+' EM · '+(subject.practical?'najwięcej praktyki':'najwięcej wiedzy')+' przy cesze '+ATTRS[subject.attr]+' '+practiceNeed(a.lesson,year)+'+ (masz '+p.attrs[subject.attr]+')'}/>
   {lesson.trick&&<Action p={p} run={run} action="school:approach:trick" title={lesson.trick.title} desc={SPELLS[lesson.trick.spell].name+' · '+SPELLS[lesson.trick.spell].cost+' EM · zawsze wychodzi wzorowo'}/>}
   <Action p={p} run={run} action="school:approach:help" title={'Pomóż: '+partner.name} desc="Relacja i punkty domu · lepiej przy empatii 5+ lub zaufaniu 4+"/>
   <Action p={p} run={run} action="school:approach:solo" title="Zostań przy notatkach" desc="Najwięcej wiedzy · lepiej przy intelekcie 5+"/></>}</>;
}
/** Zajęcia dostępne w bieżącej lokacji, pokazywane wśród aktywności fabularnych. */
export function LocationStudies({p,run,openSchool}:{p:Player;run:(a:string)=>void;openSchool:()=>void}){
 if(p.stage<1)return null;
 const now=lessonNow(p.time),here=now&&SUBJECTS[now].location===p.location&&blocked(p,'school:lesson:'+now)===null?now:undefined;
 const drills=SUBJECT_IDS.filter(s=>SUBJECTS[s].practical&&SUBJECTS[s].location===p.location&&schoolOf(p).subjects[s].lessons>0);
 return <>{here&&<Action p={p} run={run} action={'school:lesson:'+here} title={'Lekcja: '+SUBJECTS[here].name} desc={lessonsIn(yearOf(p),here)[current(p,here).lessons].title+' · 1 pora dnia'}/>}
  {drills.map(s=><Action key={s} p={p} run={run} action={'school:drill:'+s} title={'Ćwiczenia: '+SUBJECTS[s].name} desc={drillMana(p)+' EM · 1 pora dnia · praktyka do +'+repeatGain(schoolOf(p).subjects[s].drills)}/>)}
  {p.location==='hall'&&EXAM_IDS.filter(e=>blocked(p,'school:exam:'+e)===null).map(e=><Action key={e} p={p} run={run} action={'school:exam:'+e} title={EXAM_NAMES[e]} desc="Sesja trwa · 1 pora dnia"/>)}
  <button className="choice" onClick={openSchool}><span><b>Plan i nauka</b><small>Kalendarz, przedmioty, egzaminy i Puchar Domów</small></span><i>›</i></button></>;
}
const TABS=[['plan','Plan'],['subjects','Przedmioty'],['exams','Egzaminy'],['cup','Puchar'],['mentors','Mentorzy']] as const;
export function SchoolScreen({p,run,go}:Props){
 const [view,setView]=useState<typeof TABS[number][0]>('plan');const s=schoolOf(p),year=yearOf(p),c=calendar(yearTime(p));
 const goTo=(l:Location)=>p.location===l?null:<button className="secondary" onClick={()=>go(l)}>Przejdź: {LOCATIONS[l].name}</button>;
 const plan=()=>{const now=lessonNow(p.time),dayStart=p.time-c.period,exam=nextExamTime(p);
  return <><h2>{WEEKDAYS[c.weekday]}, {PERIODS[c.period].toLowerCase()}</h2><p>{MONTHS[c.month]}, semestr {c.semester}. Dzień {c.day}.{c.extended?' Rok szkolny dobiegł końca, ale możesz spokojnie dokończyć naukę i egzaminy.'+(year<LAST_YEAR?' Kiedy zechcesz ruszyć dalej, zajrzyj do Wielkiej Sali.':' To był ostatni rok szkoły, więc możesz się nie śpieszyć.'):''}</p>
   <div className="day-plan">{PERIODS.map((name,i)=>{const id=lessonNow(dayStart+i),exams=examSession(dayStart+i),done=id&&programBlocked(p,id)!==null;return <div key={name} className={i===c.period?'now':i<c.period?'past':''} aria-current={i===c.period?'time':undefined}><small>{name}</small><b>{id?SUBJECTS[id].name:exams?'Sesja egzaminów':'Czas wolny'}</b><small>{id?(done?(s.subjects[id].lessons>=LESSONS_PER_SUBJECT?'Program ukończony':'Ciąg dalszy w lutym'):LOCATIONS[SUBJECTS[id].location].name):exams?'Wielka Sala':'Nauka własna lub odpoczynek'}</small></div>})}</div>
   {now&&!programBlocked(p,now)&&<><Action p={p} run={run} action={'school:lesson:'+now} title={'Weź udział: '+SUBJECTS[now].name} desc={lessonsIn(yearOf(p),now)[s.subjects[now].lessons].title+' · 1 pora dnia'}/>{p.stage>=1&&goTo(SUBJECTS[now].location)}</>}
   <Action p={p} run={run} action="school:wait" title="Poczekaj" desc="Mija 1 pora dnia, bez odpoczynku i nagród"/>
   {!inSecondTerm(p)&&blocked(p,'school:wait:term')===null&&<Action p={p} run={run} action="school:wait:term" title="Przejdź do drugiego semestru" desc="Czas płynie do lutego, bez nagród i odpoczynku"/>}
   <SceneList p={p} go={go}/><QuestList p={p} go={go}/>
   <h3>Najbliższe terminy</h3>
   {SUBJECT_IDS.filter(id=>!programBlocked(p,id)&&nextLessonTime(p.time,id)!==p.time).sort((a,b)=>nextLessonTime(p.time,a)-nextLessonTime(p.time,b)).slice(0,3).map(id=>{const t=nextLessonTime(p.time,id);return <Action key={id} p={p} run={run} action={'school:wait:'+id} title={SUBJECTS[id].name+' · '+slotLabel(t)} desc={'Poczekaj do zajęć · '+periodsLabel(t-p.time)}/>})}
   {exam!==p.time&&<Action p={p} run={run} action="school:wait:exam" title={'Sesja egzaminów · '+slotLabel(exam)} desc={'Poczekaj do sesji · '+periodsLabel(exam-p.time)}/>}
   <h3>Plan tygodnia</h3><div className="week">{WEEKDAYS.slice(0,5).map((d,i)=><div key={d} className={i===c.weekday?'now':''}><b>{d}</b><small>{SUBJECT_IDS.flatMap(id=>TIMETABLE[id].filter(([w])=>w===i).map(([,t])=>({t,id}))).sort((a,b)=>a.t-b.t).map(x=>PERIODS[x.t]+': '+SUBJECTS[x.id].name).join(' · ')}</small></div>)}</div>
   <p className="muted">Czas płynie tylko wtedy, gdy wykonujesz czynność z podanym kosztem. Przechodzenie między miejscami nic nie kosztuje. Jeden tydzień w grze to jeden miesiąc roku szkolnego.</p></>};
 const subjects=()=><><p>Wiedza decyduje o egzaminie teoretycznym, praktyka o praktycznym. Naukę własną prowadzisz w Bibliotece, a kolejne powtórki dają coraz mniej.</p>
  {SUBJECT_IDS.map(id=>{const x=SUBJECTS[id],r=current(p,id),missed=missedLessons(p,id);return <article className="spell subject" key={id}><div className="spell-heading"><span>{x.icon}</span><div><h3>{x.name}</h3><small>{x.teacher} · {LOCATIONS[x.location].name}</small></div></div>
   <Bar label="Wiedza" value={r.knowledge} color="#c7ac75"/>{x.practical&&<Bar label="Praktyka" value={r.practice} color="#72a9ac"/>}<small>Lekcje {r.lessons}/{LESSONS_PER_SUBJECT} · Kluczowa cecha: {ATTRS[x.attr]}</small>
   {missed>0&&<Action p={p} run={run} action={'school:makeup:'+id} title={'Nadrób zaległą lekcję ('+missed+')'} desc="2 pory dnia · Biblioteka · bez punktów domu"/>}
   <Action p={p} run={run} action={'school:study:'+id} title="Nauka własna" desc={'1 pora dnia · wiedza do +'+studyGain(p,s.subjects[id].studies)}/>
   {x.practical&&<Action p={p} run={run} action={'school:drill:'+id} title="Ćwiczenia" desc={drillMana(p)+' EM · 1 pora dnia · praktyka do +'+repeatGain(s.subjects[id].drills)}/>}</article>})}{goTo('library')}</>;
 const exam=(id:ExamId)=>{const e=s.exams[id],r=examReadiness(p,id),best=e.best===null?null:gradeOf(e.best),last=e.last;return <article className="spell" key={id}><h3>{EXAM_NAMES[id]}</h3>
  <p>{id==='theory'?'Sześć pytań, po jednym z każdego przedmiotu.':'Trzy stacje oceniane za pomysł, umiejętność i praktykę. Koszt: '+PRACTICAL_MANA+' EM.'}</p>
  <small>Gotowość: {r.field==='knowledge'?'wiedza':'praktyka'} {r.level}+ w {r.subjects} przedmiotach</small><div className="chips">{r.pool.map(x=><span key={x} className={r.met.includes(x)?'ok':''}>{r.met.includes(x)?'✓ ':''}{SUBJECTS[x].name} {current(p,x)[r.field]}</span>)}</div>
  {best&&<p>Najlepsza ocena: <b className="gold">{best.name}</b> ({e.best}/100) · podejścia: {e.attempts}</p>}
  <Action p={p} run={run} action={'school:exam:'+id} title={best?'Popraw egzamin':'Przystąp do egzaminu'} desc="1 pora dnia · Wielka Sala · liczy się najlepszy wynik"/>
  {last&&<details><summary>Omówienie ostatniego podejścia ({last.score}/100)</summary>{id==='theory'?theorySets(year)[last.set].map((q,i)=><p key={i}>{last.marks[i]?'✓':'✗'} <b>{SUBJECTS[q.subject].name}.</b> {q.explain}</p>):practicalSets(year)[last.set].map((q,i)=><p key={i}><b>{q.title}:</b> {last.marks[i]}/35 pkt. {last.marks[i]<18?'Warto poćwiczyć: '+SUBJECTS[q.subject].name+'.':'Mocna stacja.'}</p>)}</details>}</article>};
 const exams=()=><><p>Sesje odbywają się w środy wieczorem oraz w soboty do popołudnia. Niezaliczony egzamin można poprawić na kolejnej sesji.</p>{EXAM_IDS.map(exam)}{goTo('hall')}
  <h3>Po zaliczeniu</h3><Action p={p} run={run} action="school:seminar:theory" title="Seminarium teorii magii" desc="Raz w roku · 1 pora dnia · 1 punkt rozwoju"/><Action p={p} run={run} action="school:seminar:practical" title="Klub Pojedynków" desc="Raz w roku · 1 pora dnia · +15 opanowania czarów pojedynkowych"/><CertificateCard p={p}/></>;
 const cup=()=>{const rows=cupTable(p),own=schoolStatus(p).housePoints,most=Math.max(1,...rows.map(r=>r.total));return <><p>{s.cup?'Puchar Domów rozstrzygnięty. '+(s.cup.won?'Twój dom zwyciężył!':'Tym razem zwyciężył inny dom.'):'Tabela zmienia się z każdym dniem fabularnym. Rozstrzygnięcie nastąpi po czerwcu, w dniu '+(YEAR/DAY+1)+'.'}</p>
  {rows.map(r=><div className={'cup-row '+(r.house===p.house?'own':'')} key={r.house}><span>{r.place}.</span><div><b style={{color:HOUSES[r.house].color}}>{HOUSES[r.house].symbol} {HOUSES[r.house].name}</b><div className="track"><i style={{width:Math.max(0,100*r.total/most)+'%',background:HOUSES[r.house].color}}/></div>{r.house===p.house&&<small>Inni uczniowie {r.others} · Ty {r.player>0?'+':''}{r.player}</small>}</div><b>{r.total}</b></div>)}
  <div className="school-metrics"><div><small>Twój osobisty wkład</small><b>{own}</b></div><div><small>Lekcje</small><b>{schoolStatus(p).lessons}/{TOTAL_LESSONS+(year===1?3:0)}</b></div></div>
  <p className="muted">Osobisty wkład to punkty za Twoje decyzje, lekcje i egzaminy. Wynik domu to Twój wkład oraz punkty innych uczniów. Wszystkie domy zdobywają je według tych samych zasad. Do Pucharu liczy się w całości pierwsze 40 Twoich punktów, następne 60 w połowie, a reszta w jednej piątej: teraz {cupShare(own)}. W drugim semestrze sobotnie zawody są warte {FINALS} punktów.</p></>};
 return <section><div className="eyebrow">ROK {ROMAN[year]} · {MONTHS[c.month].toUpperCase()}</div><h1>Szkoła</h1><div className="segments" role="tablist">{TABS.map(([k,l])=><button key={k} role="tab" aria-selected={view===k} className={view===k?'active':''} onClick={()=>setView(k)}>{l}</button>)}</div><SchoolReport report={s.report} run={run}/>{view==='plan'?plan():view==='subjects'?subjects():view==='exams'?exams():view==='cup'?cup():<MentorList p={p} run={run} go={go}/>}</section>;
}
function Bar({label,value,color}:{label:string;value:number;color:string}){return <div className="meter"><div><span>{label}</span><b>{value}/100</b></div><div className="track"><i style={{width:value+'%',background:color}}/></div></div>}
