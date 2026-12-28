import {describe,expect,it} from 'vitest';
import {createPlayer} from './engine';
import {WEEK} from './calendar';
import {REMIND_AFTER,importText,monthsSince,monthsText,packAll,playedTime,unpack} from './backup';
import {DEFAULTS,readSettings} from './settings';
import saves6 from '../tests/fixtures/saves-0.6.0.json';
const make=(name:string,time=0)=>{const p=createPlayer({name,portrait:0,house:'sol',origin:'ordinary',wand:'ash',trait:'mind'});p.time=time;return p};
let n=0;const id=()=>'nowy-'+n++;
describe('kopia wszystkich postaci',()=>{
 it('wraca w całości, z nowymi numerami i bez nadpisywania',()=>{const all=[make('Ala',5),make('Olek',9),{...make('Ala',3),copy:true as const}],r=unpack(JSON.parse(JSON.stringify(packAll(all))),[],id);
  expect(r.add.map(p=>p.name)).toEqual(['Ala','Olek','Ala']);expect(r.add[2]!.copy).toBe(true);expect(new Set([...all,...r.add].map(p=>p.id)).size).toBe(6);expect(r.add.map(p=>p.updated)).toEqual(all.map(p=>p.updated))});
 it('identyczne postacie pomija, a tę samą w innym momencie dodaje',()=>{const a=make('Ala',5),file=packAll([a,{...a,time:20}]),r=unpack(file,[{...a,id:'inny',updated:1}],id);expect(r.same).toBe(1);expect(r.add).toHaveLength(1);expect(r.add[0]!.time).toBe(20);expect(unpack(packAll([a,a]),[],id)).toMatchObject({same:1,bad:0})});
 it('uszkodzona postać nie blokuje pozostałych',()=>{const r=unpack({format:'veil-saves',version:1,players:[make('Ala'),{name:'zły'},null]},[],id);expect(r).toMatchObject({bad:2,same:0});expect(r.add).toHaveLength(1)});
 it('czyta dawne kopie jednej postaci i odrzuca cudze pliki',()=>{for(const p of Object.values(saves6.players))expect(unpack({format:'veil-save',version:1,player:p},[],id).add).toHaveLength(1);
  for(const x of [null,5,{},[],{format:'veil-save',version:2,player:make('Ala')},{format:'veil-saves',version:1,players:[]},{format:'veil-saves',version:1,players:'x'},{format:'veil-save',version:1,player:{}}])expect(()=>unpack(x,[],id),JSON.stringify(x)).toThrow()});
});
describe('przypomnienie o kopii',()=>{
 it('liczy miesiące szkolne wszystkich postaci, bez kopii z końca roku',()=>{const a=make('Ala',2*WEEK),b=make('Olek',WEEK),c={...make('Ala',9*WEEK),copy:true as const};expect(playedTime([a,b,c])).toBe(REMIND_AFTER);expect(monthsSince([a,b,c],0)).toBe(3);expect(monthsSince([a,b],1)).toBe(0);expect(monthsSince([],50)).toBe(0)});
 it('odmienia liczby',()=>{expect([1,2,5,12,22,25].map(monthsText)).toEqual(['1 miesiąc szkolny','2 miesiące szkolne','5 miesięcy szkolnych','12 miesięcy szkolnych','22 miesiące szkolne','25 miesięcy szkolnych']);expect(importText({add:[make('A')],same:2,bad:0})).toBe('Dodano: 1 postać. Już tu były: 2.')});
});
describe('ustawienia',()=>{
 it('zaczynają się od zwykłego tekstu i ciszy, a uszkodzone wracają do początkowych',()=>{for(const x of [null,'','{','5','null','{"text":"toString","sound":1,"backup":-4}'])expect(readSettings(x)).toEqual(DEFAULTS)});
 it('zachowują dawny wybór o innych postaciach',()=>{expect(readSettings(null,'1').marks).toBe(true);expect(readSettings('{"marks":false}','1').marks).toBe(false)});
});
