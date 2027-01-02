import {describe,expect,it} from 'vitest';
import {readFileSync,readdirSync} from 'node:fs';
import {DOORS,MAIN,PARTS,PROPS,RESIDENTS,SPOTS,STANDS,T,WALKS,ZONES,callsAt,doorShut,exitOf,isWalk,people,route,solid,zoneAt,type Walk} from './walk';
import {LOCATIONS,type Location} from './data';
import {createPlayer,move,type Player} from './engine';
import {PEOPLE} from './people';
import {questsHere} from './questJournal';
import {readSettings} from './settings';
import {LOOKS} from './walkPeople';
import {SMALL_TALK} from './walkTexts';
const hero=()=>createPlayer({name:'Test',portrait:0,house:'thorn',origin:'ordinary',wand:'ash',trait:'control'});
const start=ZONES.hall.entry.map(v=>v*T) as [number,number];
const ends=(x:number,y:number,blocks={} as Parameters<typeof route>[4])=>route(start[0],start[1],x,y,Array.isArray(blocks)?blocks:[]).at(-1)??start;
/** Wszystkie dawne zapisy: pojedyncze i zestawy. */
const old:[string,Player][]=readdirSync('tests/fixtures').filter(f=>/^saves?-/.test(f)).flatMap(f=>{const raw=JSON.parse(readFileSync('tests/fixtures/'+f,'utf8')) as {player?:Player;players?:Record<string,Player>};return raw.player?[[f,raw.player] as [string,Player]]:Object.entries(raw.players??{}).map(([k,p]):[string,Player]=>[f+' '+k,p])});
describe('spacer 2D',()=>{
 it('każde miejsce ma wszystkie części widoku z listą, a żadna się nie powtarza',()=>{for(const at of WALKS){const parts=SPOTS.filter(s=>s.at===at).flatMap(s=>s.parts??[]);expect([...parts].sort(),at).toEqual([...PARTS].sort());expect(MAIN[at].parts).toContain('quests')}});
 it('każda lokacja to sala na planie albo drzwi',()=>{for(const l of Object.keys(LOCATIONS) as Location[])expect(isWalk(l)!==DOORS.some(d=>d.door===l),l).toBe(true)});
 it('do każdego miejsca, drzwi i przedmiotu da się dojść',()=>{for(const s of SPOTS){const [x,y]=ends(s.x,s.y);expect(Math.hypot(x-s.x,y-s.y),s.id).toBeLessThan(44)}});
 it('wejścia leżą w swoich salach i nie w meblach',()=>{for(const at of WALKS){const [x,y]=ZONES[at].entry;expect(solid(x*T,y*T),at).toBe(false);expect(zoneAt(x*T,y*T)).toBe(at);expect(ends(x*T,y*T)).toEqual([expect.closeTo(x*T,-2),expect.closeTo(y*T,-2)])}});
 it('wyjście zza drzwi prowadzi na wolne pole przy tych samych drzwiach',()=>{for(const d of DOORS){const e=exitOf(d.door!);expect(solid(e.x,e.y),d.id).toBe(false);expect(Math.hypot(e.x-d.x,e.y-d.y)).toBeLessThan(30);const z=zoneAt(e.x,e.y);if(z)expect(z).toBe(e.to)}});
 it('osoby stoją na wolnych polach, nie na sobie, i da się do nich podejść przy pełnej sali',()=>{
  for(const at of WALKS as readonly Walk[]){const all=STANDS[at].map(([x,y])=>({x:x*T,y:y*T,r:27}));
   for(const [i,a] of all.entries()){expect(solid(a.x,a.y),at+i).toBe(false);expect(zoneAt(a.x,a.y),at+i).toBe(at);for(const b of all.slice(i+1))expect(Math.hypot(a.x-b.x,a.y-b.y),at+i).toBeGreaterThan(52);expect(Math.hypot(a.x-ZONES[at].entry[0]*T,a.y-ZONES[at].entry[1]*T),at+i).toBeGreaterThan(34);const [x,y]=ends(a.x,a.y+38,all);expect(Math.hypot(x-a.x,y-a.y),at+i).toBeLessThan(70)}
   for(const s of SPOTS.filter(s=>s.at===at)){const [x,y]=ends(s.x,s.y,all);expect(Math.hypot(x-s.x,y-s.y),s.id+' w tłoku').toBeLessThan(62)}}
  for(const r of RESIDENTS){expect(solid(r.x*T,r.y*T),r.who).toBe(false);expect(SMALL_TALK[r.who]).toHaveLength(4)}});
 it('każda osoba ma wygląd',()=>{expect(Object.keys(LOOKS).sort()).toEqual(Object.keys(PEOPLE).sort())});
 it('meble nie nachodzą na siebie',()=>{for(const [i,a] of PROPS.entries())for(const b of PROPS.slice(i+1))expect(a.x<b.x+b.w&&b.x<a.x+a.w&&a.y-a.d<b.y&&b.y-b.d<a.y,a.k+' i '+b.k).toBe(false)});
 it('wskazuje te same questy co lista, także w starych zapisach',()=>{
  expect(old.length).toBeGreaterThan(10);
  for(const [name,p] of old)for(const at of WALKS){const q={...p,location:at} as Player,h=questsHere(q),givers=new Set([...h.active,...h.offers,...h.rest].map(x=>x.giver));expect(new Set(callsAt(p,at).givers),name+at).toEqual(givers);const shown=people(p).filter(n=>n.at===at&&n.quest).map(n=>n.who);expect(shown.length,name+at).toBe(Math.min(givers.size,STANDS[at].length))}});
 it('patrzenie na plan nie zmienia zapisu',()=>{for(const [,p] of old){const before=JSON.stringify(p);people(p);for(const l of Object.keys(LOCATIONS) as Location[])callsAt(p,l);expect(JSON.stringify(p)).toBe(before)}});
 it('przejście między salami nie zużywa czasu, a zamknięte drzwi podają powód z mapy',()=>{const p=hero(),q=move(p,'library');expect(q.time).toBe(p.time);expect(doorShut(p,DOORS.find(d=>d.door==='crypt')!)).toContain('Zamknięte');expect(callsAt(p,'hall').story).toBe(true);expect(callsAt(p,'library').story).toBe(false)});
 it('spacer jest domyślnie włączony, także w starych ustawieniach',()=>{expect(readSettings('{"sound":true}').walk).toBe(true);expect(readSettings('{"walk":false}').walk).toBe(false)});
});
