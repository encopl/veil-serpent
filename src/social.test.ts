import {describe,expect,it} from 'vitest';
import {createPlayer,validateSave,type Player} from './engine';
import {meets} from './quests';
import {ACQUAINTANCES,SOCIAL_IDS,changeRelation,relationOf} from './social';
import saves6 from '../tests/fixtures/saves-0.6.0.json';
const fresh=()=>createPlayer({name:'Rowan Ashford',portrait:0,house:'aster',origin:'ordinary',wand:'ash',trait:'mind'});
describe('0.7 relacje: zapis',()=>{
 it('nowa postać jest neutralna wobec znajomych, a odczyt niczego nie zapisuje',()=>{const p=fresh(),before=JSON.stringify(p);for(const id of SOCIAL_IDS)expect(relationOf(p,id)).toEqual({trust:0,respect:0,fear:0});expect(JSON.stringify(p)).toBe(before);expect(p.social).toBeUndefined()});
 it('Neville, Draco i Lupin zostają w dawnym miejscu, bez drugiego licznika',()=>{const p=fresh();for(const id of ['mira','dorian','warden'] as const){const was=p.rels[id].trust;changeRelation(p,id,'trust',2);expect(p.rels[id].trust).toBe(was+2);expect(relationOf(p,id)).toBe(p.rels[id])}expect(p.social).toBeUndefined();expect(new Set(ACQUAINTANCES).size).toBe(12)});
 it('zaufanie, respekt i strach są niezależne i mają granice',()=>{const p=fresh();changeRelation(p,'harry','fear',3);expect(relationOf(p,'harry')).toEqual({trust:0,respect:0,fear:3});for(let i=0;i<12;i++){changeRelation(p,'harry','trust',3);changeRelation(p,'luna','respect',-3)}expect(relationOf(p,'harry').trust).toBe(20);expect(relationOf(p,'luna').respect).toBe(-20);expect(validateSave(JSON.parse(JSON.stringify(p)))).toBe(true)});
 it('stare zapisy nie dostają nowych pól, a warunki czytają je jako neutralne',()=>{for(const x of Object.values(saves6.players)){const p=structuredClone(x) as unknown as Player;expect(validateSave(p)).toBe(true);expect(meets(p,{rel:{hermione:{trust:1}}})).toBe(false);expect(meets(p,{rel:{hermione:{trust:0}}})).toBe(true);expect(p.social).toBeUndefined()}});
 it('uszkodzony zapis relacji jest odrzucany',()=>{const p=fresh(),ok={trust:1,respect:0,fear:0},bad=(social:unknown)=>validateSave({...p,social});expect(bad({v:1,people:{harry:ok}})).toBe(true);expect(bad({v:1,people:{}})).toBe(true);
  for(const s of [null,[],{},{v:2,people:{}},{v:1},{v:1,people:[]},{v:1,people:{voldemort:ok}},{v:1,people:{mira:ok}},{v:1,people:{harry:null}},{v:1,people:{harry:{trust:1}}},{v:1,people:{harry:{...ok,trust:21}}},{v:1,people:{harry:{...ok,fear:null}}},{v:1,people:{harry:{...ok,fear:.5}}}])expect(bad(s)).toBe(false)});
});
