import {schoolStatus,houseEvent} from './school';
import {validateCombat,type Combat} from './combat';
import {hasTalent,pathAct,validatePath,type PathRecord} from './talents';
import {encounterAct} from './encounters';
import {discover,introduction,studySpell,validActiveSpell,validateStudy,type StudyRecords} from './spellcraft';
import {ensureCup} from './cup';
import {sceneAct} from './secondTerm';
import {mentorAct,validateMentors,type MentorRecords} from './mentors';
import {checkInquiry,whisper,darkAct,darkSettled,darkPunished,validateDark,type DarkRecord} from './darkArts';
import {validateDuel,type DuelRecord} from './duelReview';
import {validateKit} from './kit';
import {tournamentAct,validateTournament,type TournamentRecord} from './tournament';
import {questAct,validateQuests,type QuestRecords} from './quests';
import {craftAct,gearHP,gearMana,validateCraft,type CraftRecord} from './craft';
import {comeBack,placeShut,travelAct,validateTravel,type TravelRecord} from './travel';
import {eveningAct,validateEvenings,type EveningRecord} from './evenings';
import {nightAct,validateNight,type NightRecord} from './night';
import {shopAct,validateShops,type ShopRecord} from './shops';
import {ruleAct,settleRules,validateRules,type RulesRecord} from './regulations';
import {clubAct,validateClubs,type ClubRecord} from './clubs';
import {quidditchAct,settleSeason,validateQuidditch,type QuidditchRecord} from './quidditch';
import {validateSocial,type SocialRecord} from './social';
import {patronusAct,validatePatronus,type PatronusRecord} from './patronus';
import {validateSummer,yearAct,type SummerRecord} from './summer';
import {validateYears,yearTime,type YearRecord} from './year';
import {validateDegrees,type Degrees} from './degrees';
import {schoolAct,validateSchool,validateWork,type SchoolRecord} from './education';
import {ATTRS,MORALS,HOUSES,ORIGINS,WANDS,SPELLS,ITEMS,LOCATIONS,type Attribute,type Moral,type House,type Origin,type Wand,type Npc,type Location,type SpellId,type Item} from './data';
export type Relation={trust:number;respect:number;fear:number};
export type Player={schema:1;id:string;name:string;portrait:number;house:House;origin:Origin;wand:Wand;level:number;xp:number;points:number;attrs:Record<Attribute,number>;morals:Record<Moral,number>;rels:Record<Npc,Relation>;hp:number;mana:number;coins:number;time:number;location:Location;stage:number;route:'none'|'honest'|'secret'|'shadow';flags:string[];spells:Partial<Record<SpellId,number>>;items:Partial<Record<Item,number>>;combat:Combat|null;journal:string[];updated:number;/** Od 0.3.0. Brak pola oznacza zapis sprzed 0.3.0 lub postać, która nie zaczęła nauki. */school?:SchoolRecord;/** Od 0.4.0: poznane talenty. */path?:PathRecord;/** Od 0.4.0, wszystkie opcjonalne. */mentors?:MentorRecords;/** SUM-y i OWUTEM-y od 1.7.0. */degrees?:Degrees;dark?:DarkRecord;tournament?:TournamentRecord;/** Od 0.5.0: questy z pakietów `content/quests`. */quests?:QuestRecords;/** Od 0.5.0: postęp nauki zaklęć, których postać jeszcze nie zna. */study?:StudyRecords;/** Od 0.7.0: relacje z osobami spoza `rels`. */social?:SocialRecord;/** Śledzony quest, od 0.7.0. Nieznany albo ukończony identyfikator nic nie znaczy. */tracked?:string;/** Od 0.8.0: składniki, eliksiry, zamówienia i wyposażenie. */craft?:CraftRecord;/** Od 0.9.0: wyjazdy, pamiątki i herbaty w Hogsmeade. */travel?:TravelRecord;/** Od 1.0.0: brak oznacza pierwszy rok nauki. */years?:YearRecord;/** Od 1.8.0: drużyna, sezon i trwający mecz. */quidditch?:QuidditchRecord;/** Od 1.8.0: kluby, ich historia i trwające spotkanie. */clubs?:ClubRecord;/** Od 1.8.0: wolne wieczory. */evenings?:EveningRecord;/** Od 2.6.0: nocne spacery. */night?:NightRecord;/** Sklepy w Hogsmeade od 2.7.0. */shops?:ShopRecord;/** Od 1.8.0: uwagi, szlabany i naprawione szkody. */rules?:RulesRecord;/** Trwające wakacje. */summer?:SummerRecord;patronus?:PatronusRecord;/** Kopia odłożona przed końcem roku. */copy?:true;/** Od 2.2.0: cztery zaklęcia pod ręką w pojedynku. */kit?:SpellId[];/** Od 1.6.0: analiza ostatniej walki, do zamknięcia. */duel?:DuelRecord};
export const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
export const maxHP=(p:Player)=>36+p.attrs.resolve*3+gearHP(p);
/** Od 1.9.0 każda wysoka cecha daje energię, nie tylko Kontrola: najwyższa liczy się w czterech piątych. */
export const maxMana=(p:Player)=>24+(p.combat&&!p.combat.lead?p.attrs.control:Math.max(p.attrs.control,Math.floor(Math.max(...Object.values(p.attrs))*.8)))*3+gearMana(p);
export const xpNeed=(p:Player)=>40+(p.level-1)*25;
const clone=(p:Player):Player=>structuredClone(p);
export function createPlayer(o:{name:string;portrait:number;house:House;origin:Origin;wand:Wand;trait:Attribute}):Player{
 const attrs=Object.fromEntries(Object.keys(ATTRS).map(k=>[k,3])) as Player['attrs']; for(const a of [HOUSES[o.house].bonus,ORIGINS[o.origin].bonus,WANDS[o.wand].bonus,o.trait]) attrs[a]+=1;
 const p:Player={schema:1,id:crypto.randomUUID(),name:o.name.trim().slice(0,40)||'Nowicjusz',portrait:o.portrait,house:o.house,origin:o.origin,wand:o.wand,level:1,xp:0,points:0,attrs,morals:Object.fromEntries(Object.keys(MORALS).map(k=>[k,0])) as Player['morals'],rels:{mira:{trust:0,respect:0,fear:0},dorian:{trust:0,respect:0,fear:0},warden:{trust:0,respect:0,fear:0}},hp:0,mana:0,coins:25,time:0,location:'hall',stage:0,route:'none',spells:{},flags:[],items:{robe:1,tonic:1},combat:null,journal:['Przybycie do Hogwartu.'],updated:Date.now()};
 const firstRelation:Record<House,Npc>={veyr:'dorian',aster:'dorian',thorn:'warden',sol:'mira'};p.rels[firstRelation[p.house]].respect=1;p.hp=maxHP(p);p.mana=maxMana(p);return p;
}
export function xp(p:Player,v:number){p.xp+=v;while(p.xp>=xpNeed(p)){p.xp-=xpNeed(p);p.level++;p.points+=2;p.journal.unshift('Osiągnięto poziom '+p.level+'.');}}
export function note(p:Player,s:string){p.journal.unshift(s);p.journal=p.journal.slice(0,60)}
export function moral(p:Player,k:Moral,v:number){p.morals[k]=clamp(p.morals[k]+v,-20,20)}
export function rel(p:Player,n:Npc,k:keyof Relation,v:number){p.rels[n][k]=clamp(p.rels[n][k]+v,-20,20)}
export function step(p:Player,t=1){p.time+=t;p.updated=Date.now()}
export function flag(p:Player,k:string){if(!p.flags.includes(k))p.flags.push(k)}
export function clock(p:Player){return {day:Math.floor(yearTime(p)/4)+1,period:['Poranek','Południe','Popołudnie','Wieczór'][p.time%4]}}
export const busy=(p:Player)=>!!p.combat||!!p.school?.active||!!p.craft?.brew||!!p.travel?.now||!!p.summer||!!p.quidditch?.match||!!p.clubs?.now||!!p.night?.out;
export function move(p:Player,l:Location){if(busy(p)||placeShut(p,l)!==null)return p;const q=clone(p);q.location=l;if(q.school)q.school.report=null;return q}
/** Rozstrzyga Puchar Domów po każdej czynności, która przesunęła czas. */
export const settle=(before:Player,after:Player)=>{if(after!==before){checkInquiry(after);settleSeason(after);ensureCup(after);comeBack(after);settleRules(after)}return after};
export function act(p:Player,a:string):Player{
 if(a.startsWith('craft:')){const q=clone(p);return craftAct(q,a)?settle(p,q):p}
 if(p.craft?.brew)return p;
 if(a.startsWith('year:')){const q=clone(p);return yearAct(q,a)?q:p}
 if(p.summer)return p;
 if(a.startsWith('trip:')){const q=clone(p);return travelAct(q,a)?settle(p,q):p}
 if(p.travel?.now)return p;
 if(a.startsWith('quid:')){const q=clone(p);return quidditchAct(q,a)?settle(p,q):p}
 if(p.quidditch?.match)return p;
 if(a.startsWith('club:')){const q=clone(p);return clubAct(q,a)?settle(p,q):p}
 if(p.clubs?.now)return p;
 if(a.startsWith('night:')){const q=clone(p);return nightAct(q,a)?settle(p,q):p}
 if(p.night?.out)return p;
 if(a.startsWith('shop:')){const q=clone(p);return shopAct(q,a)?settle(p,q):p}
 if(a.startsWith('eve:')){const q=clone(p);return eveningAct(q,a)?settle(p,q):p}
 if(a.startsWith('rule:')){const q=clone(p);return ruleAct(q,a)?settle(p,q):p}
 if(a.startsWith('patronus:')){const q=clone(p);return patronusAct(q,a)?q:p}
 if(a.startsWith('school:')){const q=clone(p);return schoolAct(q,a)?settle(p,q):p}
 if(a.startsWith('path:')){const q=clone(p);return pathAct(q,a)?settle(p,q):p}
 if(a.startsWith('enc:')){const q=clone(p);return encounterAct(q,a)?settle(p,q):p}
 if(a.startsWith('spell:')){const q=clone(p);return studySpell(q,a.slice(6))?settle(p,q):p}
 if(a.startsWith('sc:')){const q=clone(p);return sceneAct(q,a)?settle(p,q):p}
 if(a.startsWith('mentor:')){const q=clone(p);return mentorAct(q,a)?settle(p,q):p}
 if(a.startsWith('dark:')){const q=clone(p);return darkAct(q,a)?settle(p,q):p}
 if(a==='duel:close'){if(!p.duel)return p;const q=clone(p);delete q.duel;return q}
 if(a.startsWith('tour:')){const q=clone(p);return tournamentAct(q)?settle(p,q):p}
 if(a.startsWith('q:')){const q=clone(p);return questAct(q,a)?settle(p,q):p}
 return settle(p,storyAct(p,a));
}
function storyAct(p:Player,a:string):Player{
 if(busy(p))return p;const q=clone(p);
 switch(a){
 case 'welcome':if(q.stage!==0||q.location!=='hall')return p;q.stage=1;introduction(q);step(q);xp(q,8);note(q,'Profesor Lupin polecił Ci zbadać zaginioną księgę i nauczył Cię oświetlać drogę: Lumos.');break;
 case 'mira':if(q.stage!==1||q.location!=='library')return p;q.route='honest';q.stage=2;moral(q,'compassion',3);moral(q,'honesty',2);rel(q,'mira','trust',4);rel(q,'warden','respect',2);discover(q,'mend');xp(q,14);step(q);note(q,'Neville dostaje Twoją pomoc i opowiada o tajemniczej runie.');break;
 case 'dorian':if(q.stage!==1||q.location!=='library')return p;q.route='secret';q.stage=2;moral(q,'ambition',3);moral(q,'law',-2);rel(q,'dorian','trust',4);discover(q,'bind');xp(q,14);step(q);note(q,'Układ z Draco zawarty. Profesor Lupin o nim nie wie.');break;
 case 'search':if(q.stage!==1||q.location!=='library')return p;q.route='secret';q.stage=2;moral(q,'ambition',1);if(q.spells.light===undefined||q.mana<SPELLS.light.cost)return p;q.mana-=SPELLS.light.cost;q.spells.light=Math.min(100,(q.spells.light||0)+12+q.attrs.perception);if(q.attrs.perception>=5){flag(q,'extra-clue');note(q,'Pieczęć ma drugi, ukryty wzór. Teraz go widzisz.')}xp(q,14);step(q);note(q,'Lumos ujawnił ukryty znak pod półką.');break;
 case 'open':if(q.stage!==2||q.location!=='court')return p;q.stage=3;flag(q,'crypt-open');discover(q,'bind');step(q);xp(q,12);note(q,'Znak z biblioteki otworzył zejście pod wieżą.');break;
 case 'report':if(q.stage!==3||q.location!=='crypt')return p;q.stage=4;flag(q,'reported');moral(q,'honesty',3);moral(q,'law',2);rel(q,'warden','trust',5);q.coins+=12;xp(q,20);step(q);note(q,'Powiadomiono profesora Lupina o niebezpieczeństwie. Osłabił pieczęć.');break;
 case 'keep':if(q.stage!==3||q.location!=='crypt')return p;q.stage=4;moral(q,'ambition',3);moral(q,'law',-2);q.items.rune=1;xp(q,20);step(q);note(q,'Odłam zostaje u Ciebie, a odkrycie w ukryciu.');break;
 case 'shadow':if(q.stage!==3||q.location!=='crypt')return p;q.stage=4;q.route='shadow';moral(q,'power',5);moral(q,'law',-3);rel(q,'dorian','respect',2);rel(q,'mira','fear',2);discover(q,'veil');whisper(q);xp(q,20);step(q);note(q,'Głos podzielił się z Tobą wiedzą, ale nie mocą. Runy rozpoznały Twoje piętno.');break;
 case 'negotiate':if(q.stage!==4||q.location!=='crypt'||!canNegotiate(q))return p;q.stage=5;moral(q,'sacrifice',2);xp(q,35);step(q);note(q,'Pieczęć zamknięta dzięki zrozumieniu wzoru.');flag(q,'peaceful');break;
 case 'chapter2-start':if(q.stage!==5||q.location!=='crypt')return p;q.stage=6;step(q);if(q.route==='shadow'&&!darkSettled(q)&&(q.flags.includes('dark-used')||q.morals.cruelty>0)){flag(q,'dark-exposed');darkPunished(q);rel(q,'warden','trust',-5);rel(q,'mira','fear',4);note(q,'Profesorowie wykryli ślad klątwy. Przyznano szlaban i odjęto punkty domu.');}else if(q.flags.includes('reported')){rel(q,'warden','respect',2);note(q,'Wcześniejsza uczciwość owocuje zaufaniem nauczycieli.');}else{rel(q,'dorian','respect',1);note(q,'Plotki o ukrytej pieczęci krążą po zamku.');}break;
 case 'council-truth':if(q.stage!==6||q.location!=='hall')return p;q.stage=7;flag(q,'council-truth');moral(q,'honesty',3);rel(q,'warden','trust',3);rel(q,'mira','trust',2);xp(q,12);step(q);note(q,'Opowiadasz profesorowi o echu pieczęci.');break;
 case 'council-secret':if(q.stage!==6||q.location!=='hall')return p;q.stage=7;flag(q,'council-secret');moral(q,'ambition',2);moral(q,'honesty',-2);rel(q,'dorian','trust',2);xp(q,12);step(q);note(q,'Część informacji zostaje przed opiekunami w ukryciu.');break;
 case 'utility-lesson':if(q.stage<1||q.location!=='court'||q.flags.includes('utility-lesson'))return p;flag(q,'utility-lesson');discover(q,'unlock','repair','levitate');xp(q,12);step(q);note(q,'Pokaz zaklęć użytkowych za Tobą. Alohomora, Reparo i Wingardium Leviosa czekają na ćwiczenia.');break;
 case 'library-study':if(q.stage<1||q.location!=='library'||q.flags.includes('library-study'))return p;flag(q,'library-study');discover(q,'silence');xp(q,10);step(q);note(q,'Studium zaklęć opisało Silencio.');break;
 case 'house-virtue':case 'house-temptation':if(!houseEvent(q))return p;flag(q,a);if(a==='house-virtue'){moral(q,'loyalty',3);moral(q,'compassion',2);rel(q,'mira','trust',2);rel(q,'warden','respect',1);note(q,'Twoja pomoc zostaje we własnym domu. Zdobyto 10 punktów domu.');}else{moral(q,'ambition',3);moral(q,'honesty',-2);rel(q,'dorian','respect',2);q.coins+=8;note(q,'Zyskujesz 8 sykli kosztem zaufania. Dom stracił 5 punktów.');}xp(q,10);step(q);break;
 case 'detention':if(q.location!=='library'||!schoolStatus(q).detention)return p;flag(q,'detention-served');rel(q,'warden','trust',2);moral(q,'law',2);step(q,2);note(q,'Szlaban w bibliotece odbyty. Nauczyciele odnotowali poprawę.');break;
 case 'investigate-open':if(q.stage!==7||q.location!=='library'||schoolStatus(q).detention)return p;q.stage=8;flag(q,'investigate-open');moral(q,'honesty',2);rel(q,'warden','respect',2);discover(q,'repair');xp(q,18);step(q);note(q,'Profesor udostępnił zniszczony rejestr pieczęci.');break;
 case 'investigate-secret':if(q.stage!==7||q.location!=='library'||!canPick(q))return p;q.stage=8;flag(q,'investigate-secret');moral(q,'law',-2);rel(q,'dorian','trust',2);if(!hasTalent(q,'makeshift')){q.mana-=SPELLS.unlock.cost;q.spells.unlock=clamp((q.spells.unlock||0)+12,0,100)}discover(q,'repair');xp(q,18);step(q);note(q,(hasTalent(q,'makeshift')?'Zamek zmienił kształt pod Twoją różdżką.':'Alohomora otworzyła zamknięty rejestr.')+' Nikt nie udzielił Ci zgody.');break;
 case 'investigate-friends':if(q.stage!==7||q.location!=='library'||q.rels.mira.trust<4)return p;q.stage=8;flag(q,'investigate-friends');moral(q,'loyalty',2);rel(q,'mira','trust',2);discover(q,'repair');xp(q,18);step(q);note(q,'Neville pomógł odnaleźć drugi egzemplarz rejestru.');break;
 case 'restore-register':if(q.stage!==8||q.location!=='crypt'||q.spells.repair===undefined||q.mana<SPELLS.repair.cost)return p;q.mana-=SPELLS.repair.cost;q.spells.repair=clamp((q.spells.repair||0)+15,0,100);q.stage=9;flag(q,'register-restored');xp(q,16);step(q);note(q,'Reparo przywróciło zapis dawnego ostrzeżenia.');break;
 case 'show-register':if(q.stage!==8||q.location!=='crypt')return p;q.stage=9;flag(q,'register-shown');xp(q,10);step(q);note(q,'Lupin naprawił rejestr na Twoich oczach i kazał Ci samodzielnie odczytać ostrzeżenie.');break;
 case 'lift-seal':if(q.stage!==8||q.location!=='crypt'||!canLift(q))return p;if(!hasTalent(q,'makeshift')){q.mana-=SPELLS.levitate.cost;q.spells.levitate=clamp((q.spells.levitate||0)+15,0,100)}q.stage=9;flag(q,'seal-lifted');xp(q,16);step(q);note(q,(hasTalent(q,'makeshift')?'Przemieniony kamień':'Wingardium Leviosa')+' odsłonił'+(hasTalent(q,'makeshift')?'':'o')+' inskrypcję pod uszkodzonym kamieniem.');break;
 case 'chapter2-truth':if(q.stage!==9||q.location!=='crypt')return p;q.stage=10;flag(q,'chapter2-truth');moral(q,'honesty',3);moral(q,'sacrifice',2);rel(q,'warden','trust',3);q.coins+=10;xp(q,38);step(q);note(q,'Dowody przekazano profesorowi. Hogwart może przygotować ochronę.');break;
 case 'chapter2-secret':if(q.stage!==9||q.location!=='crypt')return p;q.stage=10;flag(q,'chapter2-secret');moral(q,'power',3);moral(q,'honesty',-2);rel(q,'dorian','trust',3);q.items.rune=1;xp(q,38);step(q);note(q,'Dowód zostaje u Ciebie jako karta przetargowa.');break;
 case 'chapter2-friend':if(q.stage!==9||q.location!=='crypt'||q.rels.mira.trust<5)return p;q.stage=10;flag(q,'chapter2-friend');moral(q,'loyalty',3);rel(q,'mira','trust',3);rel(q,'warden','respect',2);xp(q,38);step(q);note(q,'Neville dostaje od Ciebie całą wiedzę. Powstał mały krąg zaufania.');break;
 case 'rest':if(q.location!=='dorm')return p;q.hp=maxHP(q);q.mana=maxMana(q);step(q);note(q,'Odpoczynek w komnacie.');break;
 case 'lesson':if(q.location!=='court'||q.flags.includes('lesson'))return p;discover(q,'bind');flag(q,'lesson');xp(q,10);step(q);note(q,'Pokaz rozbrajania za Tobą. Expelliarmus czeka na ćwiczenia.');break;
 case 'buy-tonic':if(q.location!=='hall'||q.coins<12)return p;q.coins-=12;q.items.tonic=(q.items.tonic||0)+1;break;
 case 'buy-book':if(q.location!=='library'||q.coins<20||q.items.book)return p;q.coins-=20;q.items.book=1;q.attrs.control++;note(q,'Atlas osłon zwiększył kontrolę.');break;
 case 'drink':if(!q.items.tonic)return p;q.items.tonic--;q.hp=clamp(q.hp+(hasTalent(q,'field-medic')?36:18),0,maxHP(q));q.mana=clamp(q.mana+(hasTalent(q,'field-medic')?16:8),0,maxMana(q));break;
 default:return p;
 }return q;
}
/** Warunki rozwiązań fabularnych. Sceny i silnik korzystają z tych samych funkcji. */
export const canNegotiate=(p:Player)=>p.flags.includes('reported')||p.flags.includes('extra-clue')||p.attrs.mind>=5||hasTalent(p,'peacemaker')||p.flags.includes('runes-read');
export const canPick=(p:Player)=>hasTalent(p,'makeshift')||(p.spells.unlock!==undefined&&p.mana>=SPELLS.unlock.cost);
export const canLift=(p:Player)=>hasTalent(p,'makeshift')||(p.spells.levitate!==undefined&&p.mana>=SPELLS.levitate.cost&&p.attrs.control>=4);
export function train(p:Player,k:SpellId){if(busy(p)||p.location!=='court'||k==='veil'||p.spells[k]===undefined||p.mana<SPELLS[k].cost||p.spells[k]===100)return p;const q=clone(p);q.mana-=SPELLS[k].cost;q.spells[k]=clamp((q.spells[k]||0)+10,0,100);step(q);return settle(p,q)}
export function spend(p:Player,k:Attribute){if(p.combat||p.points<1)return p;const q=clone(p);q.points--;q.attrs[k]++;return q}
export {startCombat,battle,type BattleAction} from './combat';
export function ending(p:Player){if(p.stage<5)return '';if(p.route==='shadow')return 'Piętno Głosu: Hogwart jest bezpieczny, ale cień rozpoznał Twoją ambicję. Neville coraz mniej ufa Twoim zamiarom.';if(p.flags.includes('peaceful'))return 'Opiekun pieczęci: tajemnica ustąpiła dzięki wiedzy i opanowaniu, nie sile.';if(p.flags.includes('reported'))return 'Strażnik Hogwartu: Lupin dostrzega w Tobie odpowiedzialnego czarodzieja.';return 'Nosiciel sekretu: nikt poza Tobą nie zna pełnej prawdy. Odłam nadal czeka.'}
export function validateSave(x:unknown):x is Player{if(!x||typeof x!=='object')return false;const p=x as Player;const finite=(v:unknown)=>typeof v==='number'&&Number.isFinite(v);return p.schema===1&&typeof p.id==='string'&&p.id.length>0&&typeof p.name==='string'&&p.name.trim().length>0&&p.name.length<=40&&Object.hasOwn(HOUSES,p.house)&&Object.hasOwn(ORIGINS,p.origin)&&Object.hasOwn(WANDS,p.wand)&&Number.isInteger(p.stage)&&p.stage>=0&&p.stage<=10&&Number.isInteger(p.level)&&p.level>0&&[p.xp,p.points,p.hp,p.mana,p.coins,p.time,p.updated,p.portrait].every(v=>finite(v)&&Number.isInteger(v)&&v>=0)&&p.portrait<=3&&!!p.attrs&&Object.keys(ATTRS).every(k=>finite(p.attrs[k as Attribute]))&&!!p.morals&&Object.keys(MORALS).every(k=>finite(p.morals[k as Moral]))&&!!p.rels&&['mira','dorian','warden'].every(k=>p.rels[k as Npc]&&(['trust','respect','fear'] as const).every(v=>finite(p.rels[k as Npc][v])&&Math.abs(p.rels[k as Npc][v])<=20))&&Array.isArray(p.flags)&&p.flags.every(v=>typeof v==='string')&&Array.isArray(p.journal)&&p.journal.every(v=>typeof v==='string')&&!!p.spells&&Object.entries(p.spells).every(([k,v])=>Object.hasOwn(SPELLS,k)&&finite(v)&&Number.isInteger(v)&&v>=0&&v<=100)&&!!p.items&&Object.entries(p.items).every(([k,v])=>Object.hasOwn(ITEMS,k)&&finite(v)&&Number.isInteger(v)&&v>=0)&&(p.combat===null||validateCombat(p.combat))&&(p.duel===undefined||validateDuel(p.duel))&&(p.travel===undefined||validateTravel(p.travel))&&(p.quidditch===undefined||validateQuidditch(p.quidditch,p.years?.year??1))&&(p.clubs===undefined||validateClubs(p.clubs,p))&&(p.evenings===undefined||validateEvenings(p.evenings))&&(p.night===undefined||validateNight(p.night))&&(p.shops===undefined||validateShops(p.shops))&&(p.rules===undefined||validateRules(p.rules))&&(p.years===undefined||validateYears(p.years,p.time))&&validateWork(p)&&validActiveSpell(p)&&(p.degrees===undefined||validateDegrees(p.degrees))&&(p.summer===undefined||validateSummer(p.summer))&&(p.patronus===undefined||validatePatronus(p.patronus))&&(p.copy===undefined||p.copy===true)&&(p.kit===undefined||validateKit(p.kit))&&(p.path===undefined||validatePath(p.path))&&(p.mentors===undefined||validateMentors(p.mentors))&&(p.dark===undefined||validateDark(p.dark))&&(p.tournament===undefined||validateTournament(p.tournament))&&(p.quests===undefined||validateQuests(p.quests))&&(p.study===undefined||validateStudy(p.study))&&(p.social===undefined||validateSocial(p.social))&&(p.craft===undefined||validateCraft(p.craft))&&(p.tracked===undefined||typeof p.tracked==='string'&&p.tracked.length>0&&p.tracked.length<=64)&&Object.hasOwn(LOCATIONS,p.location)&&(p.school===undefined||validateSchool(p.school))&&!(p.combat&&p.school?.active)&&['none','honest','secret','shadow'].includes(p.route)}
