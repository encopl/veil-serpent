/** Spacer 2D: plan zamku, kolizje, droga i to, co gdzie czeka. Bez Reacta i bez zasad gry: czynności wykonuje silnik. */
import type {Location} from './data';
import {calendar} from './calendar';
import type {Player} from './engine';
import type {PersonId} from './people';
import {questRecord,questScene,questsWith} from './quests';
import {resolveScene} from './narrative';
import {openScenes,termScene} from './secondTerm';
import {ENCOUNTER_IDS,ENCOUNTERS,doneEncounter,encounterOf} from './encounters';
import {inquiryOpen} from './darkArts';
import {penancePlace} from './regulations';
import {houseEvent} from './school';
import {SUBJECTS} from './curriculum';
import {lessonNow} from './education';
import {blocked} from './education';
import {placeShut} from './travel';
import {DOOR_TEXT,SPOT_TEXT,VIEW_TEXT} from './walkTexts';
/** Kafel ma 48 pikseli świata. Lico muru zajmuje dwa kafle nad podłogą. */
export const T=48,W=88,H=86;
/** Zamek i dziedziniec kończą się tu. Dalej na planie leżą osobne sale, do których prowadzą drzwi. */
export const MAINLAND=42;
/** Od tego wiersza w dół leżą miejsca poza zamkiem, pod gołym niebem. */
export const WILDS=56;
/** Jezioro: wszystko poniżej brzegu, poza pomostem. */
export const isWater=(x:number,y:number)=>x>=59&&y>=70&&!floorAt(x,y);
/** Podłoga: 0 mur, 1 kamień, 2 posadzka sali, 3 deski, 4 trawa, 5 bruk, 6 loch, 7 szklarnia, 8 krypta, 9 piasek. */
const grid:number[]=new Array(W*H).fill(0);
for(const [x,y,w,h,k] of [[2,5,12,17,2],[14,17,3,2,1],[17,5,5,28,1],[22,11,3,2,1],[25,6,12,11,3],[22,23,13,3,1],[22,31,3,2,1],[25,29,10,6,3],[18,33,3,5,1],[4,38,32,12,4],[18,38,3,12,5],[4,43,32,2,5],[52,7,12,9,3],[57,16,2,1,1],[74,7,12,9,6],[79,16,2,1,6],[52,30,12,9,7],[57,39,2,1,7],[74,30,12,9,8],[79,39,2,1,8],[4,62,24,11,4],[4,66,24,3,5],[14,69,2,4,5],[36,62,20,12,4],[36,67,12,2,5],[46,64,2,3,5],[64,62,20,8,4],[64,68,20,2,9],[74,65,10,2,5],[73,67,2,1,5],[73,68,2,6,3]])for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)grid[j*W+i]=k;
export const floorAt=(x:number,y:number)=>x<0||y<0||x>=W||y>=H?0:grid[y*W+x];
/** Miejsca, po których się chodzi. Od 2.5.0 wszystkie. */
export const WALKS=['hall','library','court','dorm','classroom','dungeon','greenhouse','crypt','village','forest','lake'] as const;
export type Walk=typeof WALKS[number];
export const isWalk=(l:Location):l is Walk=>(WALKS as readonly string[]).includes(l);
/** Prostokąt miejsca i punkt, w którym staje się po wejściu z mapy. */
export const ZONES:Record<Walk,{box:readonly [number,number,number,number];entry:readonly [number,number]}>={hall:{box:[2,5,12,17],entry:[8,19.6]},library:{box:[25,6,12,11],entry:[26.5,12.3]},court:{box:[4,38,32,12],entry:[19.5,40.6]},dorm:{box:[25,29,10,6],entry:[26.2,32.1]},classroom:{box:[52,7,12,10],entry:[58,15.1]},dungeon:{box:[74,7,12,10],entry:[80,15.1]},greenhouse:{box:[52,30,12,10],entry:[58,38.1]},crypt:{box:[74,30,12,10],entry:[80,38.1]},village:{box:[4,62,24,11],entry:[6,67.5]},forest:{box:[36,62,20,12],entry:[38,68.1]},lake:{box:[64,62,20,12],entry:[82,66.1]}};
export const zoneAt=(x:number,y:number):Walk|null=>WALKS.find(k=>{const [a,b,w,h]=ZONES[k].box;return x>=a*T&&x<(a+w)*T&&y>=b*T&&y<(b+h)*T})??null;
export type PropKind='high'|'table'|'shelf'|'desk'|'globe'|'armour'|'bench'|'tree'|'fountain'|'benchw'|'bush'|'stall'|'trunks'|'hatch'|'sign'|'bed'|'sofa'|'chest'|'herbs'|'pupil'|'wardrobe'|'perch'|'cauldron'|'jars'|'plants'|'pots'|'vines'|'barrel'|'pillar'|'tomb'|'seal'|'steps'|'mat'|'house'|'hut'|'fence'|'pumpkins'|'pen'|'dog'|'logs'|'boat'|'reeds'|'rock'|'well'|'snowman'|'mush'|'ripple';
export type Prop={k:PropKind;x:number;y:number;w:number;d:number;col?:string;/** Leży płasko, więc nie zagradza drogi. */flat?:boolean};
const raw:[PropKind,number,number,number,number,string?][]=[
 ['high',4,8,8,1],['table',3.2,18,1.3,8,'#9c2b2b'],['table',5.6,18,1.3,8,'#dcae3c'],['table',9.1,18,1.3,8,'#34539e'],['table',11.5,18,1.3,8,'#2f7a56'],['stall',2.3,20.9,2.2,.8],['trunks',11.4,21.6,2,.7],
 ...[26,29.5,33].flatMap(x=>[['shelf',x,10,2.5,.7],['shelf',x,15.6,2.5,.7]] as [PropKind,number,number,number,number][]),['desk',28.2,12.9,2,.9],['desk',32.2,12.9,2,.9],['globe',35.4,8,1,.6],
 ['armour',17.1,8,.8,.5],['armour',21.1,8,.8,.5],['armour',17.1,30,.8,.5],['armour',21.1,29.6,.8,.5],['bench',17.1,24,.8,2],
 ['bed',33,31,1.6,1.7],['sofa',28.6,32.6,2.4,.7],['desk',31.6,34.2,1.9,.9],['chest',25.3,34.6,1.1,.7],
 ['tree',6,42,1.2,.7],['tree',32.5,41.4,1.2,.7],['tree',5,48.6,1.2,.7],['tree',34,49,1.2,.7],['tree',13,49.3,1.2,.7],['fountain',11.2,42.6,3,1.9],['benchw',23,42.4,2.4,.6],['benchw',23.4,48.9,2.4,.6],['bush',8.4,47.5,1.5,.7],['bush',30.6,48.8,1.5,.7],['herbs',14.6,40.1,2.6,.9],
 ['hatch',31.1,47.3,1.6,1],['sign',4.4,42.8,.6,.4],['sign',34.8,42.8,.6,.4],['sign',21.3,49.4,.6,.4],
 ['desk',57,9.5,2,.9],['wardrobe',52.3,8,1.5,.7],['shelf',61.3,7.9,2.5,.7],['perch',55,9.2,.6,.5],['pupil',53.4,12.2,2.8,.7],['pupil',59.8,12.2,2.8,.7],['pupil',53.4,14.5,2.8,.7],['pupil',59.8,14.5,2.8,.7],['mat',57.2,16.9,1.6,.7],
 ['desk',79,9.4,2,.9],['jars',74.4,7.9,2.5,.7],['jars',83.1,7.9,2.5,.7],['cauldron',76,12.2,1.3,.8],['cauldron',82.7,12.2,1.3,.8],['cauldron',76,15,1.3,.8],['cauldron',82.7,15,1.3,.8],['steps',79,16.95,2,.9],
 ['pots',57,32.1,2,.9],['plants',52.7,32.6,2.9,.9],['plants',52.7,35.2,2.9,.9],['plants',60.4,34.8,2.9,.9],['vines',61.2,31.5,2.6,1],['pots',60.9,37.5,2,.8],['barrel',53,38,.8,.6],['mat',57.2,39.9,1.6,.7],
 ['pillar',75.6,32.9,.9,.8],['pillar',83.5,32.9,.9,.8],['pillar',75.6,37,.9,.8],['pillar',83.5,37,.9,.8],['tomb',76.7,31.3,1.7,.8],['tomb',81.6,31.3,1.7,.8],['seal',78.1,36.1,3.8,2.6],['steps',79,39.95,2,.9],
 ['house',4.5,65.5,3.4,1.8,'joke'],['house',9,65.5,5.2,1.8,'broom'],['house',16.2,65.5,4.2,1.8,'honey'],['house',22.2,65.5,4.6,1.8,'post'],['well',19.3,71,1.7,1],['benchw',8.4,70.2,2.4,.6],['benchw',22.4,70.4,2.4,.6],['tree',5,71.6,1.2,.7],['tree',12,72,1.2,.7],['tree',26,71.9,1.2,.7],['snowman',17.1,70.3,.8,.5],['sign',4.4,65.95,.6,.3],
 ['hut',39.4,66.2,4.2,1.9],['logs',44.1,66,1.5,.7],['pumpkins',38,71.7,4,1.4],['pen',49.2,71.4,4.6,2.4],['fence',36.2,62.7,9.6,.3],['fence',48.2,62.7,7.6,.3],['dog',44.2,69.9,1,.5],['mush',54.2,67.4,1.1,.6],['tree',50.4,65.4,1.2,.7],['tree',53.6,65.2,1.2,.7],['tree',44.6,73,1.2,.7],['tree',46.9,72.4,1.2,.7],['tree',36.4,73.6,1.2,.7],['bush',52.1,67.6,1.5,.7],['sign',36.5,66.6,.6,.3],
 ['ripple',64,79,20,8],['tree',65,64,1.2,.7],['tree',69.2,63.6,1.2,.7],['tree',79.5,63.8,1.2,.7],['bush',72,64.2,1.5,.7],['bush',82,69,1.5,.7],['rock',66.5,67.6,1.9,1],['benchw',77,68.2,2.4,.6],['reeds',68.6,69.9,2.9,.7],['boat',71,71.9,1.6,.7],['boat',75.6,72.7,1.6,.7],['sign',83,64.8,.6,.3]];
const FLAT:readonly PropKind[]=['hatch','seal','steps','mat','ripple','mush'];
export const PROPS:readonly Prop[]=raw.map(([k,x,y,w,d,col])=>({k,x:x*T,y:y*T,w:w*T,d:d*T,col,flat:FLAT.includes(k)}));
export type WallKind='window'|'torch'|'door'|'tapestry'|'hearth'|'board'|'crest'|'slate'|'arch'|'pipes';
/** Na licu muru. Ostatnia liczba powiększa okno. */
export const WALL:readonly {k:WallKind;x:number;y:number;big?:boolean;dorm?:boolean}[]=([['window',3.5,4],['window',7.5,4,1],['window',11.5,4],['torch',5.8,4],['torch',10.2,4],['window',19,4,1],['torch',17.7,4],['torch',21.3,4],['torch',25.3,5],['window',28,5],['window',31,5],['window',34,5],['torch',36.6,5],['torch',23.2,22],['door',25.5,22],['tapestry',28,22],['door',31,22],['torch',33.5,22],['board',26.4,28],['hearth',29.3,28],['crest',31.6,28],['torch',16.8,37],['torch',22.2,37],['door',7,37],['window',11,37],['door',27,37],['window',31,37],['window',54,6],['window',60,6],['slate',57.5,6],['torch',55.6,6],['torch',59.3,6],['torch',77.5,6],['torch',81.5,6],['pipes',79.5,6],['torch',77.4,29],['torch',81.6,29],['arch',79.5,29]] as [WallKind,number,number,number?][]).map(([k,x,y,big])=>({k,x:(x+.5)*T,y:(y+1)*T,big:!!big}));
const solidProps=PROPS.filter(q=>!q.flat);
export function solid(x:number,y:number,r=12):boolean{
 for(const [a,b] of [[-r,-6],[r,-6],[-r,4],[r,4]])if(!floorAt(Math.floor((x+a)/T),Math.floor((y+b)/T)))return true;
 return solidProps.some(q=>x+r>q.x&&x-r<q.x+q.w&&y+5>q.y-q.d&&y-5<q.y);
}
/** Osoba na drodze. Duchy nie zagradzają przejścia. */
export type Block={x:number;y:number;r:number};
const S=24;
/** Najkrótsza droga po połówkach kafla, do celu albo możliwie najbliżej. Bez ścinania rogów. */
export function route(fx:number,fy:number,x:number,y:number,blocks:readonly Block[]=[]):[number,number][]{
 const cols=W*2,id=(a:number,b:number)=>b*cols+a,free=(a:number,b:number)=>!solid(a*S+12,b*S+12)&&!blocks.some(n=>Math.hypot(n.x-a*S-12,n.y-b*S-12)<n.r),ex=Math.floor(x/S),ey=Math.floor(y/S);
 const sx=Math.floor(fx/S),sy=Math.floor(fy/S),from=new Map<number,number>([[id(sx,sy),-1]]),line:[number,number][]=[[sx,sy]];let best=id(sx,sy),near=Infinity;
 for(let i=0;i<line.length;i++){const [a,b]=line[i],d=Math.hypot(a-ex,b-ey);if(d<near){near=d;best=id(a,b)}if(!d)break;
  for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const n=id(a+u,b+v);if(from.has(n)||!free(a+u,b+v)||(u&&v&&(!free(a+u,b)||!free(a,b+v))))continue;from.set(n,id(a,b));line.push([a+u,b+v])}}
 const path:[number,number][]=[];for(let n=best;n!==-1;n=from.get(n)!)path.unshift([n%cols*S+12,Math.floor(n/cols)*S+12]);path.shift();return path;
}
/** Części widoku z listą czynności. Spacer pokazuje te same części, tylko podzielone między miejsca w sali. */
export const PARTS=['story','year','quid','clubs','way','evening','board','scenes','quests','duels','spells','travel','sweets','jokes','post','craft','studies','event','misc'] as const;
export type Part=typeof PARTS[number];
export type Spot={id:string;at:Walk|null;x:number;y:number;name:string;label:string;text:readonly string[];/** Czynności otwierane w tym miejscu. Puste: tylko opis. */parts?:readonly Part[];door?:Location;/** Wyjście z sali za drzwiami. */out?:boolean};
type SpotId=keyof typeof SPOT_TEXT;
const spot=(at:Walk|null,id:SpotId,x:number,y:number,label:string,parts?:readonly Part[]):Spot=>({id,at,x:x*T,y:y*T,label,name:SPOT_TEXT[id].name,text:SPOT_TEXT[id].text,parts});
const SIDE:Record<Walk,Spot[]>={
 village:[spot('village','joke',6.2,66,'Wejdź',['jokes']),spot('village','honey',18.3,66,'Wejdź',['sweets']),spot('village','owls',24.5,66,'Wejdź',['post'])],
 forest:[spot('forest','thicket',53,68.1,'Zbieraj',['craft']),spot('forest','pen',51.5,71.9,'Zajrzyj',['clubs'])],
 lake:[spot('lake','reeds',70,68.7,'Zbieraj',['craft'])],
 classroom:[spot('classroom','wardrobe',53.1,8.4,'Posłuchaj',['duels']),spot('classroom','slate',60.6,8.2,'Czytaj',['spells'])],
 dungeon:[spot('dungeon','cauldron',77.8,12.2,'Warz',['craft'])],
 greenhouse:[spot('greenhouse','beds',54.2,33,'Zbieraj',['craft']),spot('greenhouse','vines',62.4,32,'Zajrzyj',['duels'])],
 crypt:[spot('crypt','deep',80,30.5,'Nasłuchuj',['duels'])],
 hall:[spot('hall','stall',3.4,21.3,'Zajrzyj',['craft']),spot('hall','trunks',11.1,21.4,'Zajrzyj',['year','travel'])],
 library:[spot('library','spellshelf',30.7,10.4,'Czytaj',['spells'])],
 court:[spot('court','lockers',27.5,38.3,'Wejdź',['quid']),spot('court','herbs',15.9,40.5,'Zbieraj',['craft'])],
 dorm:[spot('dorm','board',26.9,29.3,'Czytaj',['board','clubs']),spot('dorm','bed',32.7,31.2,'Łóżko',['misc'])]};
/** Główne miejsce sali przejmuje wszystko, czego nie ma gdzie indziej, więc żadna czynność nie może zginąć. */
const main=(at:Walk,id:SpotId,x:number,y:number,label:string):Spot=>{const taken=SIDE[at].flatMap(s=>s.parts??[]);return spot(at,id,x,y,label,PARTS.filter(k=>!taken.includes(k)))};
export const MAIN:Record<Walk,Spot>={hall:main('hall','high',8,8.5,'Podejdź'),library:main('library','reading',33.2,13.4,'Usiądź'),court:main('court','ring',28,46.3,'Stań w kręgu'),dorm:main('dorm','hearth',29.8,29.4,'Usiądź'),classroom:main('classroom','lectern',58,10,'Podejdź'),dungeon:main('dungeon','master',80,9.9,'Podejdź'),greenhouse:main('greenhouse','bench',58,32.6,'Podejdź'),crypt:main('crypt','seal',80,35,'Uklęknij'),village:main('village','broomsticks',11.6,66,'Wejdź'),forest:main('forest','hut',41.5,66.7,'Zapukaj'),lake:main('lake','pier',74,73,'Usiądź')};
const door=(id:keyof typeof DOOR_TEXT,x:number,y:number,at:Walk|null,label='Wejdź'):Spot=>({id:'door-'+id,at,x:x*T,y:y*T,label,name:DOOR_TEXT[id].name,text:[DOOR_TEXT[id].text],door:id});
export const DOORS:readonly Spot[]=[door('classroom',26,23.3,null),door('dungeon',31.5,23.3,null),door('greenhouse',7.5,38.3,'court'),door('crypt',31.9,46.9,'court','Zejdź'),door('lake',4.7,43.6,'court','Idź'),door('forest',35.2,43.6,'court','Idź'),door('village',20.5,49.5,'court','Idź')];
/** Wyjścia z osobnych sal. Prowadzą pod te same drzwi, którymi się weszło. */
const out=(at:Walk,x:number,y:number):Spot=>({id:'out-'+at,at,x:x*T,y:y*T,label:y>WILDS?'Wróć':'Wyjdź',name:y>WILDS?'Droga do zamku':at==='greenhouse'||at==='crypt'?'Wyjście na Dziedziniec':'Wyjście na korytarz',text:[],out:true});
export const EXITS:readonly Spot[]=[out('classroom',58,16.4),out('dungeon',80,16.4),out('greenhouse',58,39.4),out('crypt',80,39.4),out('village',4.6,67.5),out('forest',36.6,68.1),out('lake',83.4,66.1)];
/** Przedmioty do obejrzenia. Bez nagród i bez wpływu na grę. */
export const VIEWS:readonly Spot[]=([['fountain','court',12.7,43.1],['shelf1','library',27.2,10.3],['shelf2','library',34.2,10.3],['shelf3','library',27.2,15.9],['shelf4','library',30.7,15.9],['shelf5','library',34.2,15.9],['globe','library',35.6,8.3],['tapestry',null,28.5,23.3],['armour1',null,17.6,8.3],['armour2',null,21.4,8.3],['armour3',null,17.6,30.3],['armour4',null,21.4,29.9],['window',null,19.5,5.3],['crest','dorm',32.1,29.3],['chest','dorm',26.3,34.3],['oak','court',6.6,42.4],['perch','classroom',55.3,9.6],['books','classroom',62.6,8.3],['ink','classroom',54.8,14.9],['jars1','dungeon',75.6,8.3],['jars2','dungeon',84.4,8.3],['rinse','dungeon',83.3,15.4],['mandrakes','greenhouse',61.9,37.9],['barrel','greenhouse',53.9,37.6],['tomb1','crypt',77.5,31.7],['tomb2','crypt',82.5,31.7],['pillar','crypt',76,37.4],['well','village',20.2,71.4],['snowman','village',17.5,70.7],['fang','forest',44.7,70.3],['pumpkins','forest',40,72.1],['mush','forest',54.4,68],['track','forest',47,64.3],['boats','lake',74.5,71.8],['rock','lake',67.5,68],['ripples','lake',80.5,69.3]] as [keyof typeof VIEW_TEXT,Walk|null,number,number][]).map(([id,at,x,y])=>({id,at,x:x*T,y:y*T,label:'Obejrzyj',name:VIEW_TEXT[id].name,text:VIEW_TEXT[id].text}));
export const SPOTS:readonly Spot[]=[...WALKS.flatMap(k=>[MAIN[k],...SIDE[k]]),...DOORS,...EXITS,...VIEWS];
/** Gdzie mogą stanąć osoby z questami. Kto się nie zmieści, czeka w głównym miejscu sali. */
export const STANDS:Record<Walk,readonly (readonly [number,number])[]>={
 hall:[[6.1,19.8],[10.4,19.6],[5.6,9.6],[10.6,9.6],[7,21],[9.4,21.2],[2.8,9.8],[13.2,9.8]],
 library:[[29.2,11.5],[33.2,11.5],[36,12.2],[26,8],[31.5,13.7],[28.9,16.7],[32.4,16.7],[36.2,16.4]],
 court:[[25.5,44.2],[16,45.9],[30,42.4],[9.8,45.6],[22.3,41.2],[16.8,48.4],[29.7,45.2],[8.5,40.2]],
 dorm:[[27.6,31],[31.6,31.4],[27.6,33.9],[30.6,34.1],[25.8,30.6],[34.3,33.2],[29.6,31.2],[34.4,34.5]],
 classroom:[[56.2,10.4],[60.2,10.6],[57,13.2],[59,14.2],[63.2,10.2],[53,10.2]],
 dungeon:[[78.2,10.6],[82.2,10.4],[79.2,13.2],[81.3,13.8],[85.2,10.2],[75,10]],
 greenhouse:[[56.4,33.6],[59.6,32.8],[56.8,36.2],[59.4,36],[53.2,36.6],[63.3,35.9]],
 crypt:[[78.2,33.2],[82,33.2],[77.6,37.4],[82.4,37.2],[75.1,34.9],[85,35]],
 village:[[9.4,68],[13.4,68.3],[17,67.3],[21.2,68],[24.4,68.5],[14.9,70.6]],
 forest:[[40.2,68.3],[43.2,68.1],[46.6,68.6],[47,65.7],[43,71.6],[49.9,67]],
 lake:[[73.6,66.4],[72.3,68.9],[76,69.2],[77.2,66.2],[70.2,66.4],[80,67.8]]};
export type Stop=readonly [Walk|null,number,number]|null;
/** Osoby bez sprawy, po prostu w zamku. Ustępują miejsca questom. Od 2.8.0 mają plan dnia: poranek, południe, popołudnie, wieczór. */
export const RESIDENTS:readonly {who:PersonId;day:readonly [Stop,Stop,Stop,Stop];roam?:readonly [number,number][];/** Uczy w swojej sali, więc rozmowa pokazuje tam też zajęcia. */teach?:Walk;/** Znika po zakończeniu całej historii, bo finał mógł zmienić tę osobę. */until?:true}[]=(()=>{
 const all=(s:Stop):[Stop,Stop,Stop,Stop]=>[s,s,s,s],door:Stop=[null,20.4,25.6];
 return [{who:'nick',day:all([null,19.5,12]),roam:[[19.5,8],[19.5,29]]},{who:'mira',day:[door,['greenhouse',59.4,36],['court',22.3,41.2],door]},{who:'hermione',day:all(['library',29.2,11.5])},{who:'luna',day:[['court',30,42.4],['court',30,42.4],['lake',72.3,68.9],['court',30,42.4]]},{who:'hagrid',day:[['court',25.5,44.2],['court',25.5,44.2],['forest',43,71.6],['court',25.5,44.2]]},
  {who:'marrin',day:[['classroom',56.2,10.4],['hall',10.6,9.6],['classroom',56.2,10.4],['classroom',56.2,10.4]],teach:'classroom'},{who:'crewe',day:all(['dungeon',78.2,10.6]),teach:'dungeon'},{who:'brant',day:all(['greenhouse',56.4,33.6]),teach:'greenhouse'},{who:'fred',day:all(['village',8.2,67.9])},{who:'cho',day:all(['lake',76,69.2])},
  {who:'ron',day:[['hall',6.1,19.8],['hall',6.1,19.8],['court',16,45.9],['hall',6.1,19.8]],until:true},{who:'harry',day:[['hall',7,21],['court',29.7,45.2],['court',29.7,45.2],['library',33.2,11.5]],until:true},{who:'ginny',day:[['court',22.3,41.2],['hall',9.4,21.2],['lake',70.2,66.4],['hall',9.4,21.2]],until:true},{who:'cedric',day:[['court',16.8,48.4],['hall',10.4,19.6],['lake',80,67.8],['library',26,8]],until:true},
  {who:'dorian',day:[['dungeon',82.2,10.4],['court',9.8,45.6],['dungeon',82.2,10.4],[null,18.3,22.6]],until:true},{who:'wray',day:[null,['hall',5.6,9.6],['library',36,12.2],['hall',5.6,9.6]],until:true},{who:'dumbledore',day:[null,['hall',13.2,9.8],null,['hall',13.2,9.8]],until:true}] as const;
})();
/** Co czeka w danym miejscu: główna historia, wydarzenia i questy. Czyta stan, niczego nie zmienia. */
export type Calls={story:boolean;event:boolean;/** Spotkanie, które czeka tam, gdzie pojedynki. */foe:boolean;/** Lekcja z planu, na którą można teraz pójść. */lesson:boolean;givers:PersonId[]};
export const standingAt=(p:Player,l:Location):Player=>p.location===l?p:{...p,location:l};
const lessonAt=(p:Player)=>{const s=lessonNow(p.time);return p.stage>0&&!!s&&SUBJECTS[s].location===p.location&&blocked(p,'school:lesson:'+s)===null};
export function callsAt(p:Player,l:Location):Calls{
 const q=standingAt(p,l),here=(['active','available'] as const).flatMap(s=>questsWith(p,s)).filter(x=>questScene(p,x)!.location===l);
 return {story:!!resolveScene(q),event:openScenes(p).some(id=>termScene(id)!.location===l)||(l==='hall'&&inquiryOpen(p))||penancePlace(p)===l||!!houseEvent(q),foe:ENCOUNTER_IDS.some(id=>ENCOUNTERS[id].location===l&&!doneEncounter(p,id)&&encounterOf(id)!.need(p)===null),lesson:lessonAt(q),givers:[...new Set(here.map(x=>x.giver))]};
}
export type Standing={who:PersonId;at:Walk|null;x:number;y:number;quest:boolean;roam?:readonly (readonly [number,number])[];teach?:boolean};
/** Kto gdzie stoi w tej chwili. */
export function people(p:Player):Standing[]{
 const out:Standing[]=[];
 for(const at of WALKS)callsAt(p,at).givers.slice(0,STANDS[at].length).forEach((who,i)=>out.push({who,at,x:STANDS[at][i][0]*T,y:STANDS[at][i][1]*T,quest:true}));
 const taken=new Set(out.map(n=>n.who));
 const period=calendar(p.time).period,over=!!questRecord(p,'ch14')?.ending;
 for(const r of RESIDENTS){const s=r.day[period];if(!s||taken.has(r.who)||(r.until&&over))continue;const [at,a,b]=s,x=a*T,y=b*T;if(!out.some(n=>Math.hypot(n.x-x,n.y-y)<60))out.push({who:r.who,at,x,y,quest:false,roam:r.roam,teach:!!r.teach&&r.teach===at})}
 return out;
}
/** Dokąd wychodzi się z osobnego miejsca: sala albo Dziedziniec, tuż przy tych samych drzwiach. */
export function exitOf(l:Location):{to:Walk;x:number;y:number}{const d=DOORS.find(x=>x.door===l);return d?{to:d.at??'hall',x:d.x,y:d.y+(solid(d.x,d.y+20)?0:20)}:{to:'hall',x:ZONES.hall.entry[0]*T,y:ZONES.hall.entry[1]*T}}
export const doorShut=(p:Player,s:Spot)=>s.door?placeShut(p,s.door):null;
