import {schoolStatus,houseEvent} from './school';
import {ensureCup} from './cup';
import {schoolAct,validateSchool,type SchoolRecord} from './education';
import {ATTRS,MORALS,HOUSES,ORIGINS,WANDS,SPELLS,ITEMS,LOCATIONS,type Attribute,type Moral,type House,type Origin,type Wand,type Npc,type Location,type SpellId,type Item} from './data';
export type Relation={trust:number;respect:number;fear:number};
export type Combat={hp:number;max:number;turn:number;intent:'strike'|'charge'|'guard';guard:boolean;log:string[];kind:'duel'|'shadow';burn?:number};
export type Player={schema:1;id:string;name:string;portrait:number;house:House;origin:Origin;wand:Wand;level:number;xp:number;points:number;attrs:Record<Attribute,number>;morals:Record<Moral,number>;rels:Record<Npc,Relation>;hp:number;mana:number;coins:number;time:number;location:Location;stage:number;route:'none'|'honest'|'secret'|'shadow';flags:string[];spells:Partial<Record<SpellId,number>>;items:Partial<Record<Item,number>>;combat:Combat|null;journal:string[];updated:number;/** Od 0.3.0. Brak pola oznacza zapis sprzed 0.3.0 lub postać, która nie zaczęła nauki. */school?:SchoolRecord};
export const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
export const maxHP=(p:Player)=>36+p.attrs.resolve*3;
export const maxMana=(p:Player)=>24+p.attrs.control*3;
export const xpNeed=(p:Player)=>40+(p.level-1)*25;
const clone=(p:Player):Player=>structuredClone(p);
export function createPlayer(o:{name:string;portrait:number;house:House;origin:Origin;wand:Wand;trait:Attribute}):Player{
 const attrs=Object.fromEntries(Object.keys(ATTRS).map(k=>[k,3])) as Player['attrs']; for(const a of [HOUSES[o.house].bonus,ORIGINS[o.origin].bonus,WANDS[o.wand].bonus,o.trait]) attrs[a]+=1;
 const p:Player={schema:1,id:crypto.randomUUID(),name:o.name.trim().slice(0,40)||'Nowicjusz',portrait:o.portrait,house:o.house,origin:o.origin,wand:o.wand,level:1,xp:0,points:0,attrs,morals:Object.fromEntries(Object.keys(MORALS).map(k=>[k,0])) as Player['morals'],rels:{mira:{trust:0,respect:0,fear:0},dorian:{trust:0,respect:0,fear:0},warden:{trust:0,respect:0,fear:0}},hp:0,mana:0,coins:25,time:0,location:'hall',stage:0,route:'none',spells:{spark:0,ward:0,light:0},flags:[],items:{robe:1,tonic:1},combat:null,journal:['Przybycie do Hogwartu.'],updated:Date.now()};
 const firstRelation:Record<House,Npc>={veyr:'dorian',aster:'dorian',thorn:'warden',sol:'mira'};p.rels[firstRelation[p.house]].respect=1;p.hp=maxHP(p);p.mana=maxMana(p);return p;
}
export function xp(p:Player,v:number){p.xp+=v;while(p.xp>=xpNeed(p)){p.xp-=xpNeed(p);p.level++;p.points+=2;p.journal.unshift('Osiągnięto poziom '+p.level+'.');}}
export function note(p:Player,s:string){p.journal.unshift(s);p.journal=p.journal.slice(0,60)}
export function moral(p:Player,k:Moral,v:number){p.morals[k]=clamp(p.morals[k]+v,-20,20)}
export function rel(p:Player,n:Npc,k:keyof Relation,v:number){p.rels[n][k]=clamp(p.rels[n][k]+v,-20,20)}
export function step(p:Player,t=1){p.time+=t;p.updated=Date.now()}
export function flag(p:Player,k:string){if(!p.flags.includes(k))p.flags.push(k)}
export function learn(p:Player,k:SpellId){if(p.spells[k]===undefined){p.spells[k]=0;note(p,'Poznano: '+SPELLS[k].name)}}
export function clock(p:Player){return {day:Math.floor(p.time/4)+1,period:['Poranek','Południe','Popołudnie','Wieczór'][p.time%4]}}
export const busy=(p:Player)=>!!p.combat||!!p.school?.active;
export function move(p:Player,l:Location){if(busy(p)||(!p.flags.includes('crypt-open')&&l==='crypt'))return p;const q=clone(p);q.location=l;if(q.school)q.school.report=null;return q}
/** Rozstrzyga Puchar Domów po każdej czynności, która przesunęła czas. */
const settle=(before:Player,after:Player)=>{if(after!==before)ensureCup(after);return after};
export function act(p:Player,a:string):Player{
 if(a.startsWith('school:')){const q=clone(p);return schoolAct(q,a)?settle(p,q):p}
 return settle(p,storyAct(p,a));
}
function storyAct(p:Player,a:string):Player{
 if(busy(p))return p;const q=clone(p);
 switch(a){
 case 'welcome':if(q.stage!==0||q.location!=='hall')return p;q.stage=1;step(q);xp(q,8);note(q,'Profesor Rook polecił Ci zbadać zaginioną księgę.');break;
 case 'mira':if(q.stage!==1||q.location!=='library')return p;q.route='honest';q.stage=2;moral(q,'compassion',3);moral(q,'honesty',2);rel(q,'mira','trust',4);rel(q,'warden','respect',2);learn(q,'mend');xp(q,14);step(q);note(q,'Pomogłeś Mirze i usłyszałeś o tajemniczej runie.');break;
 case 'dorian':if(q.stage!==1||q.location!=='library')return p;q.route='secret';q.stage=2;moral(q,'ambition',3);moral(q,'law',-2);rel(q,'dorian','trust',4);learn(q,'bind');xp(q,14);step(q);note(q,'Zawarłeś układ z Dorianem. Profesor Rook o nim nie wie.');break;
 case 'search':if(q.stage!==1||q.location!=='library')return p;q.route='secret';q.stage=2;moral(q,'ambition',1);if(q.mana<SPELLS.light.cost)return p;q.mana-=SPELLS.light.cost;q.spells.light=Math.min(100,(q.spells.light||0)+12+q.attrs.perception);if(q.attrs.perception>=5){flag(q,'extra-clue');note(q,'Dostrzegłeś drugi, ukryty wzór pieczęci.')}xp(q,14);step(q);note(q,'Lumos ujawnił ukryty znak pod półką.');break;
 case 'open':if(q.stage!==2||q.location!=='court')return p;q.stage=3;flag(q,'crypt-open');learn(q,'bind');step(q);xp(q,12);note(q,'Znak z biblioteki otworzył zejście pod wieżą.');break;
 case 'report':if(q.stage!==3||q.location!=='crypt')return p;q.stage=4;flag(q,'reported');moral(q,'honesty',3);moral(q,'law',2);rel(q,'warden','trust',5);q.coins+=12;xp(q,20);step(q);note(q,'Powiadomiono profesora Rooka o niebezpieczeństwie. Osłabił pieczęć.');break;
 case 'keep':if(q.stage!==3||q.location!=='crypt')return p;q.stage=4;moral(q,'ambition',3);moral(q,'law',-2);q.items.rune=1;xp(q,20);step(q);note(q,'Zachowałeś odłam i ukryłeś odkrycie.');break;
 case 'shadow':if(q.stage!==3||q.location!=='crypt')return p;q.stage=4;q.route='shadow';moral(q,'power',5);moral(q,'law',-3);rel(q,'dorian','respect',2);rel(q,'mira','fear',2);learn(q,'veil');xp(q,20);step(q);note(q,'Przyjąłeś wiedzę od Głosu. Runy rozpoznały Twoje piętno.');break;
 case 'negotiate':if(q.stage!==4||q.location!=='crypt'||(!q.flags.includes('reported')&&!q.flags.includes('extra-clue')&&q.attrs.mind<5))return p;q.stage=5;moral(q,'sacrifice',2);xp(q,35);step(q);note(q,'Pieczęć zamknięta dzięki zrozumieniu wzoru.');flag(q,'peaceful');break;
 case 'chapter2-start':if(q.stage!==5||q.location!=='crypt')return p;q.stage=6;step(q);if(q.route==='shadow'&&(q.flags.includes('dark-used')||q.morals.cruelty>0)){flag(q,'dark-exposed');rel(q,'warden','trust',-5);rel(q,'mira','fear',4);note(q,'Profesorowie wykryli ślad klątwy. Przyznano szlaban i odjęto punkty domu.');}else if(q.flags.includes('reported')){rel(q,'warden','respect',2);note(q,'Wcześniejsza uczciwość owocuje zaufaniem nauczycieli.');}else{rel(q,'dorian','respect',1);note(q,'Plotki o ukrytej pieczęci krążą po zamku.');}break;
 case 'council-truth':if(q.stage!==6||q.location!=='hall')return p;q.stage=7;flag(q,'council-truth');moral(q,'honesty',3);rel(q,'warden','trust',3);rel(q,'mira','trust',2);xp(q,12);step(q);note(q,'Opowiedziałeś profesorowi o echem pieczęci.');break;
 case 'council-secret':if(q.stage!==6||q.location!=='hall')return p;q.stage=7;flag(q,'council-secret');moral(q,'ambition',2);moral(q,'honesty',-2);rel(q,'dorian','trust',2);xp(q,12);step(q);note(q,'Zachowałeś część informacji przed opiekunami.');break;
 case 'utility-lesson':if(q.stage<1||q.location!=='court'||q.flags.includes('utility-lesson'))return p;flag(q,'utility-lesson');learn(q,'unlock');learn(q,'repair');learn(q,'levitate');xp(q,12);step(q);note(q,'Ukończono lekcję zaklęć użytkowych.');break;
 case 'library-study':if(q.stage<1||q.location!=='library'||q.flags.includes('library-study'))return p;flag(q,'library-study');learn(q,'silence');xp(q,10);step(q);note(q,'Studium zaklęć ujawniło Silencio.');break;
 case 'house-virtue':case 'house-temptation':if(!houseEvent(q))return p;flag(q,a);if(a==='house-virtue'){moral(q,'loyalty',3);moral(q,'compassion',2);rel(q,'mira','trust',2);rel(q,'warden','respect',1);note(q,'Pomogłeś we własnym domu. Zdobyto 10 punktów domu.');}else{moral(q,'ambition',3);moral(q,'honesty',-2);rel(q,'dorian','respect',2);q.coins+=8;note(q,'Zyskałeś 8 sykli kosztem zaufania. Dom stracił 5 punktów.');}xp(q,10);step(q);break;
 case 'detention':if(q.location!=='library'||!schoolStatus(q).detention)return p;flag(q,'detention-served');rel(q,'warden','trust',2);moral(q,'law',2);step(q,2);note(q,'Odbyłeś szlaban w bibliotece. Nauczyciele odnotowali poprawę.');break;
 case 'investigate-open':if(q.stage!==7||q.location!=='library'||schoolStatus(q).detention)return p;q.stage=8;flag(q,'investigate-open');moral(q,'honesty',2);rel(q,'warden','respect',2);learn(q,'repair');xp(q,18);step(q);note(q,'Profesor udostępnił zniszczony rejestr pieczęci.');break;
 case 'investigate-secret':if(q.stage!==7||q.location!=='library'||q.spells.unlock===undefined||q.mana<SPELLS.unlock.cost)return p;q.stage=8;flag(q,'investigate-secret');moral(q,'law',-2);rel(q,'dorian','trust',2);q.mana-=SPELLS.unlock.cost;q.spells.unlock=clamp((q.spells.unlock||0)+12,0,100);learn(q,'repair');xp(q,18);step(q);note(q,'Alohomora otworzyła zamknięty rejestr. Nikt nie udzielił Ci zgody.');break;
 case 'investigate-friends':if(q.stage!==7||q.location!=='library'||q.rels.mira.trust<4)return p;q.stage=8;flag(q,'investigate-friends');moral(q,'loyalty',2);rel(q,'mira','trust',2);learn(q,'repair');xp(q,18);step(q);note(q,'Mira pomogła odnaleźć drugi egzemplarz rejestru.');break;
 case 'restore-register':if(q.stage!==8||q.location!=='crypt'||q.spells.repair===undefined||q.mana<SPELLS.repair.cost)return p;q.mana-=SPELLS.repair.cost;q.spells.repair=clamp((q.spells.repair||0)+15,0,100);q.stage=9;flag(q,'register-restored');xp(q,16);step(q);note(q,'Reparo przywróciło zapis dawnego ostrzeżenia.');break;
 case 'lift-seal':if(q.stage!==8||q.location!=='crypt'||q.spells.levitate===undefined||q.mana<SPELLS.levitate.cost||q.attrs.control<4)return p;q.mana-=SPELLS.levitate.cost;q.spells.levitate=clamp((q.spells.levitate||0)+15,0,100);q.stage=9;flag(q,'seal-lifted');xp(q,16);step(q);note(q,'Wingardium Leviosa odsłoniło inskrypcję pod uszkodzonym kamieniem.');break;
 case 'chapter2-truth':if(q.stage!==9||q.location!=='crypt')return p;q.stage=10;flag(q,'chapter2-truth');moral(q,'honesty',3);moral(q,'sacrifice',2);rel(q,'warden','trust',3);q.coins+=10;xp(q,38);step(q);note(q,'Dowody przekazano profesorowi. Hogwart może przygotować ochronę.');break;
 case 'chapter2-secret':if(q.stage!==9||q.location!=='crypt')return p;q.stage=10;flag(q,'chapter2-secret');moral(q,'power',3);moral(q,'honesty',-2);rel(q,'dorian','trust',3);q.items.rune=1;xp(q,38);step(q);note(q,'Zachowałeś dowód jako własną kartę przetargową.');break;
 case 'chapter2-friend':if(q.stage!==9||q.location!=='crypt'||q.rels.mira.trust<5)return p;q.stage=10;flag(q,'chapter2-friend');moral(q,'loyalty',3);rel(q,'mira','trust',3);rel(q,'warden','respect',2);xp(q,38);step(q);note(q,'Przekazałeś wiedzę Mirze. Powstał mały krąg zaufania.');break;
 case 'rest':if(q.location!=='dorm')return p;q.hp=maxHP(q);q.mana=maxMana(q);step(q);note(q,'Odpoczynek w komnacie.');break;
 case 'lesson':if(q.location!=='court'||q.flags.includes('lesson'))return p;learn(q,'bind');flag(q,'lesson');xp(q,10);step(q);note(q,'Ukończono lekcję kontroli.');break;
 case 'buy-tonic':if(q.location!=='hall'||q.coins<12)return p;q.coins-=12;q.items.tonic=(q.items.tonic||0)+1;break;
 case 'buy-book':if(q.location!=='library'||q.coins<20||q.items.book)return p;q.coins-=20;q.items.book=1;q.attrs.control++;note(q,'Atlas osłon zwiększył kontrolę.');break;
 case 'drink':if(!q.items.tonic)return p;q.items.tonic--;q.hp=clamp(q.hp+18,0,maxHP(q));q.mana=clamp(q.mana+8,0,maxMana(q));break;
 default:return p;
 }return q;
}
export function train(p:Player,k:SpellId){if(busy(p)||p.location!=='court'||k==='veil'||p.spells[k]===undefined||p.mana<SPELLS[k].cost||p.spells[k]===100)return p;const q=clone(p);q.mana-=SPELLS[k].cost;q.spells[k]=clamp((q.spells[k]||0)+10,0,100);step(q);return settle(p,q)}
export function spend(p:Player,k:Attribute){if(p.combat||p.points<1)return p;const q=clone(p);q.points--;q.attrs[k]++;return q}
export function startCombat(p:Player,kind:'duel'|'shadow'){if(busy(p)||p.hp<1||(kind==='duel'&&p.location!=='court')||(kind==='shadow'&&(p.location!=='crypt'||p.stage!==4)))return p;const q=clone(p),hp=kind==='duel'?24:q.flags.includes('reported')?30:40;q.combat={hp,max:hp,turn:1,intent:'charge',guard:false,log:[kind==='duel'?'Dorian unosi różdżkę.':'Cień wyłania się za pieczęcią.'],kind};return q}
export type BattleAction=SpellId|'focus';
export function battle(p:Player,a:BattleAction){if(!p.combat)return p;if(a!=='focus'&&(p.spells[a]===undefined||!SPELLS[a].combat||(a==='veil'&&p.combat.kind==='duel')||p.mana<SPELLS[a].cost))return p;const q=clone(p),c=q.combat!;let damage=0,shield=0,interrupt=false;
 if(a==='focus'){q.mana=clamp(q.mana+9,0,maxMana(q));shield=2;c.log.unshift('Skupienie odzyskuje energię.')}
 else{q.mana-=SPELLS[a].cost;const mastery=Math.floor((q.spells[a]||0)/25);q.spells[a]=clamp((q.spells[a]||0)+6,0,100);
 if(a==='spark')damage=6+q.attrs.power+mastery;
 if(a==='ward')shield=8+q.attrs.control+mastery;
 if(a==='bind'){damage=3+mastery;interrupt=c.intent==='charge'}
 if(a==='mend')q.hp=clamp(q.hp+10+q.attrs.empathy+mastery,0,maxHP(q));
 if(a==='silence'){damage=2+mastery;interrupt=c.intent==='charge'||c.intent==='strike'}
 if(a==='dispel')damage=c.intent==='guard'?7+q.attrs.control+mastery:2+mastery;
 if(a==='flame'){damage=3+q.attrs.power+mastery;if(c.intent!=='guard')c.burn=3}
 if(a==='veil'){flag(q,'dark-used');damage=13+q.attrs.power+mastery;moral(q,'power',1);moral(q,'cruelty',1);rel(q,'warden','trust',-1);}
 if(c.intent==='guard'&&a!=='dispel')damage=Math.floor(damage/2);c.hp=clamp(c.hp-damage,0,c.max);c.log.unshift(SPELLS[a].name+(damage?' • '+damage+' obrażeń.':'.'));
 }
 if(c.burn){if(!(a==='flame'&&c.burn===3)&&c.hp>0){c.hp=clamp(c.hp-3,0,c.max);c.log.unshift('Oparzenie zadaje 3 obrażenia.')}c.burn--}
 if(c.hp===0){note(q,c.kind==='shadow'?'Pokonano Cień pieczęci.':'Zwycięstwo w pojedynku.');if(c.kind==='shadow'){q.stage=5;xp(q,35);flag(q,'shadow-defeated')}else if(!q.flags.includes('duel-win')){xp(q,15);flag(q,'duel-win');rel(q,'dorian','respect',3)}q.combat=null;step(q);return settle(p,q)}
 let hit=interrupt?0:c.intent==='charge'?13:c.intent==='strike'?7:2;if(c.kind==='shadow')hit+=interrupt?0:2;hit=Math.max(0,hit-shield);q.hp=clamp(q.hp-hit,0,maxHP(q));c.log.unshift(interrupt?'Przerwano atak przeciwnika.':'Przeciwnik zadaje '+hit+' obrażeń.');
 if(!q.hp){note(q,'Porażka. Nauczyciele sprowadzili Cię do komnaty.');q.location='dorm';q.hp=Math.ceil(maxHP(q)/2);q.mana=Math.ceil(maxMana(q)/2);q.combat=null;step(q);return settle(p,q)}
 c.turn++;c.intent=(['charge','strike','guard'] as const)[(c.turn-1)%3];c.log=c.log.slice(0,8);return q
}
export function ending(p:Player){if(p.stage<5)return '';if(p.route==='shadow')return 'Piętno Głosu: Hogwart jest bezpieczny, ale cień rozpoznał Twoją ambicję. Mira coraz mniej ufa Twoim zamiarom.';if(p.flags.includes('peaceful'))return 'Opiekun pieczęci: tajemnica ustąpiła dzięki wiedzy i opanowaniu, nie sile.';if(p.flags.includes('reported'))return 'Strażnik Hogwartu: Rook dostrzega w Tobie odpowiedzialnego czarodzieja.';return 'Nosiciel sekretu: nikt poza Tobą nie zna pełnej prawdy. Odłam nadal czeka.'}
export function validateSave(x:unknown):x is Player{if(!x||typeof x!=='object')return false;const p=x as Player;const finite=(v:unknown)=>typeof v==='number'&&Number.isFinite(v);return p.schema===1&&typeof p.id==='string'&&p.id.length>0&&typeof p.name==='string'&&p.name.trim().length>0&&p.name.length<=40&&Object.hasOwn(HOUSES,p.house)&&Object.hasOwn(ORIGINS,p.origin)&&Object.hasOwn(WANDS,p.wand)&&Number.isInteger(p.stage)&&p.stage>=0&&p.stage<=10&&Number.isInteger(p.level)&&p.level>0&&[p.xp,p.points,p.hp,p.mana,p.coins,p.time,p.updated,p.portrait].every(v=>finite(v)&&Number.isInteger(v)&&v>=0)&&p.portrait<=3&&!!p.attrs&&Object.keys(ATTRS).every(k=>finite(p.attrs[k as Attribute]))&&!!p.morals&&Object.keys(MORALS).every(k=>finite(p.morals[k as Moral]))&&!!p.rels&&['mira','dorian','warden'].every(k=>p.rels[k as Npc]&&(['trust','respect','fear'] as const).every(v=>finite(p.rels[k as Npc][v])&&Math.abs(p.rels[k as Npc][v])<=20))&&Array.isArray(p.flags)&&p.flags.every(v=>typeof v==='string')&&Array.isArray(p.journal)&&p.journal.every(v=>typeof v==='string')&&!!p.spells&&Object.entries(p.spells).every(([k,v])=>Object.hasOwn(SPELLS,k)&&finite(v)&&Number.isInteger(v)&&v>=0&&v<=100)&&!!p.items&&Object.entries(p.items).every(([k,v])=>Object.hasOwn(ITEMS,k)&&finite(v)&&Number.isInteger(v)&&v>=0)&&(!p.combat||(['duel','shadow'].includes(p.combat.kind)&&['strike','charge','guard'].includes(p.combat.intent)&&[p.combat.hp,p.combat.max,p.combat.turn].every(finite)&&Array.isArray(p.combat.log)&&(p.combat.burn===undefined||(Number.isInteger(p.combat.burn)&&p.combat.burn>=0&&p.combat.burn<=3))))&&Object.hasOwn(LOCATIONS,p.location)&&(p.school===undefined||validateSchool(p.school))&&!(p.combat&&p.school?.active)&&['none','honest','secret','shadow'].includes(p.route)}
