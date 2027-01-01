/** Postacie do testów questów: rozwinięta i ustawiona pod konkretny warunek. */
import {BONDS} from '../src/bonds';
import {SUBJECT_IDS} from '../src/curriculum';
import {permitted,placeShut} from '../src/travel';
import {ATTRS,SPELLS,type Attribute,type Location,type SpellId} from '../src/data';
import {POTION_IDS,addPotion} from '../src/craft';
import {darkOf} from '../src/darkArts';
import {ensureSchool} from '../src/education';
import {maxHP,maxMana,move,type Player} from '../src/engine';
import {mentorOf,type MentorId} from '../src/mentors';
import {questOf,type Condition,type Quest} from '../src/quests';
import {changeRelation,relationOf,RELATION_KEYS,type Acquaintance} from '../src/social';
import {RULES} from '../src/spellcraft';
import {emptySchool} from '../src/education';
import {EXAM_IDS} from '../src/curriculum';
import {YEAR} from '../src/calendar';
import {ALLIES,ALLY_IDS} from '../src/legacy';
import {TRIPS,type Mood,type TripId} from '../src/trips';
import {yearOf} from '../src/year';
/** Późny, dobrze rozwinięty uczeń pierwszego roku: spełnia progi atrybutów, nauki i zaklęć. */
export function grown(source:Player):Player{
 const p=structuredClone(source);p.level=12;for(const a of Object.keys(ATTRS) as Attribute[])p.attrs[a]=7;for(const s of Object.keys(SPELLS) as SpellId[])if(RULES[s].yearMin<=yearOf(p))p.spells[s]=60;
 const school=ensureSchool(p);for(const s of SUBJECT_IDS)school.subjects={...school.subjects,[s]:{...school.subjects[s],lessons:5,knowledge:80,practice:s==='history'?0:80}};for(const k of POTION_IDS)addPotion(p,k,5);p.hp=maxHP(p);p.mana=maxMana(p);return p;
}
/** Ta sama postać w drugim roku, `at` pór po jego początku. */
export function second(source:Player,at=0):Player{
 const p=structuredClone(source),subject=()=>({knowledge:0,practice:0,lessons:0}),start=YEAR;p.time=start+at;p.stage=10;p.school=emptySchool();
 p.years={year:2,start,base:0,first:{subjects:Object.fromEntries(SUBJECT_IDS.map(s=>[s,subject()])) as never,exams:Object.fromEntries(EXAM_IDS.map(e=>[e,null])) as never,points:0,won:false,tournament:0}};return p;
}
/** Ta sama postać w trzecim roku. */
export function third(source:Player,at=0):Player{
 const p=second(source),start=2*YEAR;p.time=start+at;p.years={...p.years!,year:3,start,second:structuredClone(p.years!.first)};return p;
}
/** Ta sama postać w czwartym roku. */
export function fourth(source:Player,at=0):Player{
 const p=third(source),start=3*YEAR;p.time=start+at;p.years={...p.years!,year:4,start,third:structuredClone(p.years!.first)};return p;
}
/** Ta sama postać w piątym roku. */
export function fifth(source:Player,at=0):Player{
 const p=fourth(source),start=4*YEAR;p.time=start+at;p.years={...p.years!,year:5,start,fourth:structuredClone(p.years!.first)};return p;
}
/** Ta sama postać w szóstym roku. */
export function sixth(source:Player,at=0):Player{
 const p=fifth(source),start=5*YEAR;p.time=start+at;p.years={...p.years!,year:6,start,fifth:structuredClone(p.years!.first)};return p;
}
/** Ta sama postać w siódmym roku. */
export function seventh(source:Player,at=0):Player{
 const p=sixth(source),start=6*YEAR;p.time=start+at;p.years={...p.years!,year:7,start,sixth:structuredClone(p.years!.first)};return p;
}
/** Idzie na miejsce. Jeśli jest zamknięte, czeka na porę, w której się otwiera. */
export function reach(p:Player,l:Location):Player{
 if(placeShut(p,l)===null)return move(p,l);const q=structuredClone(p);if(l==='village'&&!permitted(q))q.flags.push('permit-home');for(let i=0;placeShut(q,l)!==null&&i<30;i++)q.time++;return move(q,l);
}
/** Sojusznicy, potęga i cień finału, zebrane najprostszą drogą. */
function inherit(p:Player,l:NonNullable<Condition['legacy']>){
 ALLY_IDS.slice(0,l.allies??0).forEach(id=>p.flags.push('q-'+ALLIES[id].quest+'-ally'));
 if(l.might)Object.assign(p,{level:28,flags:[...p.flags,'tour-won','tour-won-2','tour-won-3','tour-won-4','tour-won-5','tour-won-6','tour-won-7']});
 if(l.shadow){p.route='shadow';p.flags.push('dark-used','q-y7-dark-read');for(const [id,ending] of [['ch7','locked'],['ch9','hold'],['ch11','favour']])(p.quests??={})[id]={step:null,choices:[],ending,started:1,day:1}}
}
/** Doprowadza postać do stanu, w którym warunek jest spełniony. Z `any` wybiera wskazaną gałąź. */
export function satisfy(p:Player,c:Condition,branch=0):void{
 if(c.quest){for(const e of questOf(c.quest.id)!.endings)p.flags=p.flags.filter(f=>!e.effects?.flags?.includes(f));(p.quests??={})[c.quest.id]={step:null,choices:[],ending:c.quest.ending,started:1,day:1};p.flags.push(...questOf(c.quest.id)!.endings.find(e=>e.id===c.quest!.ending)!.effects?.flags??[])}
 p.flags.push(...(c.flagsAll??[]),...(c.flagsAny??[]).slice(0,1));p.flags=p.flags.filter(f=>!c.flagsNone?.includes(f));
 if(c.trip)p.travel={v:1,tea:{},...p.travel,done:{...p.travel?.done,[c.trip.id as TripId]:{who:TRIPS.find(t=>t.id===c.trip!.id)!.who[0],end:c.trip.end as Mood,day:1}}};
 if(c.house)p.house=c.house[0];for(const [k,v] of Object.entries(c.moral??{}))p.morals[k as keyof Player['morals']]=v;for(const [n,r] of [...Object.entries(c.rel??{}),...Object.entries(c.relMax??{})])for(const k of RELATION_KEYS)if(r[k]!==undefined)changeRelation(p,n as Acquaintance,k,r[k]-relationOf(p,n as Acquaintance)[k]);
 if(c.suspicionMin!==undefined)p.dark={...darkOf(p),suspicion:c.suspicionMin};for(const [m,v] of Object.entries(c.mentorTrust??{}))(p.mentors??={})[m as MentorId]={...mentorOf(p,m as MentorId),trust:v};
 if(c.hurt){const of=BONDS[c.hurt].hurts.map(h=>h.weight>1&&!h.forever?h.of:'').find((k):k is string=>typeof k==='string'&&k.includes('/'))!,[id,ending]=of.split('/');(p.quests??={})[id]={step:null,choices:[],ending,started:1,day:1}}
 if(c.legacy)inherit(p,c.legacy);
 if(c.talent)p.path={...p.path,talents:[c.talent]};if(c.way)p.path={talents:[],...p.path,way:c.way[0],since:3};if(c.any)satisfy(p,c.any[branch]??c.any[0]);
}
/** Stany gry, które razem powinny pokazać każdą opcję i każdy wariant questa. */
export function contexts(q:Quest,base:Player):Player[]{
 const conditions=[...(q.entries??[]).map(e=>e.when),...q.steps.flatMap(s=>[...(s.variants??[]).map(v=>v.when),...s.choices.flatMap(c=>c.need?[c.need]:[])])];
 // Warunki połączone: wejście do questa razem z późniejszym wariantem.
 const roots=[undefined,...(q.entries??[]).map(e=>e.when)],out:Player[]=[];
 for(const root of roots)for(const c of [undefined,...conditions])for(let i=0;i<(c?.any?.length??1);i++){const p=structuredClone(base);if(root)satisfy(p,root);if(c)satisfy(p,c,i);out.push(p)}
 return out;
}
