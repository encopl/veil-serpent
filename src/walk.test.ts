import {describe,expect,it} from 'vitest';
import {readFileSync,readdirSync} from 'node:fs';
import {DOORS,EXITS,MAIN,PARTS,PROPS,RESIDENTS,SPOTS,STANDS,T,WALKS,ZONES,callsAt,doorShut,exitOf,isWalk,people,route,solid,zoneAt,type Walk} from './walk';
import {LOCATIONS,type Location} from './data';
import {createPlayer,move,type Player} from './engine';
import {PEOPLE} from './people';
import {questsHere} from './questJournal';
import {readSettings} from './settings';
import {LOOKS} from './walkPeople';
import {SMALL_TALK} from './walkTexts';
const hero=()=>createPlayer({name:'Test',portrait:0,house:'thorn',origin:'ordinary',wand:'ash',trait:'control'});
/** Sale za drzwiami leżą osobno, więc drogę zaczyna się przy ich wejściu. */
const startOf=(x:number,y:number)=>{const z=zoneAt(x,y);return ZONES[z&&islands.includes(z)?z:'hall'].entry.map(v=>v*T) as [number,number]};
const ends=(x:number,y:number,blocks:Parameters<typeof route>[4]=[])=>{const s=startOf(x,y);return route(s[0],s[1],x,y,blocks).at(-1)??s};
const islands=WALKS.filter(k=>DOORS.some(d=>d.door===k));
/** Wszystkie dawne zapisy: pojedyncze i zestawy. */
const old:[string,Player][]=readdirSync('tests/fixtures').filter(f=>/^saves?-/.test(f)).flatMap(f=>{const raw=JSON.parse(readFileSync('tests/fixtures/'+f,'utf8')) as {player?:Player;players?:Record<string,Player>};return raw.player?[[f,raw.player] as [string,Player]]:Object.entries(raw.players??{}).map(([k,p]):[string,Player]=>[f+' '+k,p])});
describe('spacer 2D',()=>{
 it('każde miejsce ma wszystkie części widoku z listą, a żadna się nie powtarza',()=>{for(const at of WALKS){const parts=SPOTS.filter(s=>s.at===at).flatMap(s=>s.parts??[]);expect([...parts].sort(),at).toEqual([...PARTS].sort());expect(MAIN[at].parts).toContain('quests')}});
 it('każda lokacja to sala na planie albo drzwi, a osobne sale mają drzwi i wyjście',()=>{for(const l of Object.keys(LOCATIONS) as Location[])expect((isWalk(l)&&!islands.includes(l))!==DOORS.some(d=>d.door===l),l).toBe(true);expect(islands).toEqual(['classroom','dungeon','greenhouse','crypt','village','forest','lake']);expect(EXITS.map(e=>e.at)).toEqual(islands);for(const k of islands)expect(exitOf(k).to).toBe(k==='classroom'||k==='dungeon'?'hall':'court')});
 it('z osobnej sali nie da się wyjść bez drzwi',()=>{for(const k of islands){const [x,y]=ZONES[k].entry;for(const other of WALKS.filter(o=>o!==k)){const e=route(x*T,y*T,ZONES[other].entry[0]*T,ZONES[other].entry[1]*T).at(-1)??[x*T,y*T];expect(zoneAt(e[0],e[1]),k+' '+other).toBe(k)}}});
 it('lekcja z planu jest zaznaczona tylko w swojej sali i tylko wtedy, gdy można na nią pójść',()=>{const p={...hero(),stage:1} as Player;let seen=0;for(let time=0;time<20;time++){const on=(Object.keys(LOCATIONS) as Location[]).filter(l=>callsAt({...p,time},l).lesson);expect(on.length).toBeLessThan(2);seen+=on.length}expect(seen).toBeGreaterThan(3)});
 it('do każdego miejsca, drzwi i przedmiotu da się dojść',()=>{for(const s of SPOTS){const [x,y]=ends(s.x,s.y);expect(Math.hypot(x-s.x,y-s.y),s.id).toBeLessThan(44)}});
 it('wejścia leżą w swoich salach i nie w meblach',()=>{for(const at of WALKS){const [x,y]=ZONES[at].entry;expect(solid(x*T,y*T),at).toBe(false);expect(zoneAt(x*T,y*T)).toBe(at);expect(ends(x*T,y*T)).toEqual([expect.closeTo(x*T,-2),expect.closeTo(y*T,-2)])}});
 it('wyjście zza drzwi prowadzi na wolne pole przy tych samych drzwiach',()=>{for(const d of DOORS){const e=exitOf(d.door!);expect(solid(e.x,e.y),d.id).toBe(false);expect(Math.hypot(e.x-d.x,e.y-d.y)).toBeLessThan(30);const z=zoneAt(e.x,e.y);if(z)expect(z).toBe(e.to)}});
 it('osoby stoją na wolnych polach, nie na sobie, i da się do nich podejść przy pełnej sali',()=>{
  for(const at of WALKS as readonly Walk[]){const all=STANDS[at].map(([x,y])=>({x:x*T,y:y*T,r:27}));
   for(const [i,a] of all.entries()){expect(solid(a.x,a.y),at+i).toBe(false);expect(zoneAt(a.x,a.y),at+i).toBe(at);for(const b of all.slice(i+1))expect(Math.hypot(a.x-b.x,a.y-b.y),at+i).toBeGreaterThan(52);expect(Math.hypot(a.x-ZONES[at].entry[0]*T,a.y-ZONES[at].entry[1]*T),at+i).toBeGreaterThan(34);const [x,y]=ends(a.x,a.y+38,all);expect(Math.hypot(x-a.x,y-a.y),at+i).toBeLessThan(70)}
   for(const s of SPOTS.filter(s=>s.at===at)){const [x,y]=ends(s.x,s.y,all);expect(Math.hypot(x-s.x,y-s.y),s.id+' w tłoku').toBeLessThan(62)}}
  for(const r of RESIDENTS){expect(SMALL_TALK[r.who]).toHaveLength(4);for(const d of r.day)if(d){expect(solid(d[1]*T,d[2]*T),r.who+d).toBe(false);expect(zoneAt(d[1]*T,d[2]*T),r.who+d).toBe(d[0]);expect(r.teach&&d[0]===r.teach||!r.teach||d[0]==='hall').toBe(true)}}for(let i=0;i<4;i++){const now=RESIDENTS.map(r=>({who:r.who,d:r.day[i]})).filter(r=>r.d);for(const [k,a] of now.entries())for(const b of now.slice(k+1))if(a.who!=='nick'&&b.who!=='nick')expect(Math.hypot(a.d![1]-b.d![1],a.d![2]-b.d![2])*T,a.who+b.who+i).toBeGreaterThan(60)}});
 it('każda osoba ma wygląd',()=>{expect(Object.keys(LOOKS).sort()).toEqual(Object.keys(PEOPLE).sort())});
 it('meble nie nachodzą na siebie',()=>{const all=PROPS.filter(p=>p.k!=='ripple');for(const [i,a] of all.entries())for(const b of all.slice(i+1))expect(a.x<b.x+b.w&&b.x<a.x+a.w&&a.y-a.d<b.y&&b.y-b.d<a.y,a.k+' i '+b.k).toBe(false)});
 it('wskazuje te same questy co lista, także w starych zapisach',()=>{
  expect(old.length).toBeGreaterThan(10);
  for(const [name,p] of old)for(const at of WALKS){const q={...p,location:at} as Player,h=questsHere(q),givers=new Set([...h.active,...h.offers,...h.rest].map(x=>x.giver));expect(new Set(callsAt(p,at).givers),name+at).toEqual(givers);const shown=people(p).filter(n=>n.at===at&&n.quest).map(n=>n.who);expect(shown.length,name+at).toBe(Math.min(givers.size,STANDS[at].length))}});
 it('patrzenie na plan nie zmienia zapisu',()=>{for(const [,p] of old){const before=JSON.stringify(p);people(p);for(const l of Object.keys(LOCATIONS) as Location[])callsAt(p,l);expect(JSON.stringify(p)).toBe(before)}});
 it('przejście między salami nie zużywa czasu, a zamknięte drzwi podają powód z mapy',()=>{const p=hero(),q=move(p,'library');expect(q.time).toBe(p.time);expect(doorShut(p,DOORS.find(d=>d.door==='crypt')!)).toContain('Zamknięte');expect(callsAt(p,'hall').story).toBe(true);expect(callsAt(p,'library').story).toBe(false)});
 it('spacer jest domyślnie włączony, także w starych ustawieniach',()=>{expect(readSettings('{"sound":true}').walk).toBe(true);expect(readSettings('{"walk":false}').walk).toBe(false)});
});
