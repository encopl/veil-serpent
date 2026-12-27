import {describe,expect,it} from 'vitest';
import {createPlayer,type Player} from './engine';
import {CHRONICLE_TEXTS,TONE,chronicle,type Finale} from './chronicle';
import {YEAR_TEXTS,leanOf,schoolNote,yearNotes} from './chronicleYears';
import {EPILOGUE_TEXTS} from './epilogue';
import {QUESTS,questOf} from './quests';
import {ACQUAINTANCES,changeRelation,nameOf} from './social';
import {seventh} from '../tests/questPlayer';
import saves from '../tests/fixtures/saves-0.8.0.json';
type Record7={ending:string;choices?:string[]};
const hero=(quests:Record<string,string|Record7>={}):Player=>{const p=seventh(createPlayer({name:'Rowan Ashford',portrait:0,house:'aster',origin:'ordinary',wand:'ash',trait:'mind'}),250);
 p.quests=Object.fromEntries(Object.entries(quests).map(([id,q])=>[id,{step:null,choices:typeof q==='string'?[]:q.choices??[],ending:typeof q==='string'?q:q.ending,started:1,day:2}]));return p};
const FINALES=Object.keys(TONE) as Finale[];
const part=(p:Player,title:string)=>chronicle(p)!.epilogue.find(x=>x.title===title)?.text;
/** Zakończenie, w którym dana rodzina cech dostaje najwięcej. */
const pick=(year:number,want:string)=>{for(const q of QUESTS)if((q.start.year??1)===year)for(const s of q.steps)for(const [i] of s.choices.entries()){const p=hero({[q.id]:{ending:'x',choices:[s.id+':'+i]}});if(leanOf(p,year)===want)return {id:q.id,choice:s.id+':'+i}}return null};
const strings=(x:unknown):string[]=>typeof x==='string'?[x]:x&&typeof x==='object'?Object.values(x).flatMap(strings):[];
describe('1.6.1 epilog',()=>{
 it('każdy finał ma własny ciąg dalszy: następne dni, szkołę, opinię i magię',()=>{for(const title of ['Następne dni','Hogwart','Co o Tobie mówią','Twoja magia'])expect(new Set(FINALES.map(f=>part(hero({ch14:f}),title))).size,title).toBe(9)});
 it('dawne krzywdy zmieniają to, co mówi świat, w każdym finale',()=>{const past={ch6:'master',ch7:'locked',ch8:'owned',ch9:'hold'};for(const f of FINALES)expect(part(hero({...past,ch14:f}),'Co o Tobie mówią'),f).not.toBe(part(hero({ch14:f}),'Co o Tobie mówią'))});
 it('najbliższa osoba wraca w epilogu, a obca nie',()=>{expect(chronicle(hero({ch14:'dawn'}))!.epilogue.map(x=>x.title)).not.toContain('Harry Potter');for(const w of ACQUAINTANCES)for(const f of ['dawn','usurper','night'] as const){const p=hero({ch14:f});changeRelation(p,w,'trust',18);expect(part(p,nameOf(w)),w).toBe(EPILOGUE_TEXTS.CLOSE[w][TONE[f]])}});
 it('strach i utracone zaufanie nie znikają po zwycięstwie',()=>{const p=hero({ch14:'legend'});changeRelation(p,'hermione','fear',8);expect(part(p,'Czego nie naprawiono')).toMatch(/^Hermiona Granger dziękuje/);const q=hero({ch14:'dawn'});changeRelation(q,'ron','trust',-9);expect(part(q,'Czego nie naprawiono')).toMatch(/^Ron Weasley nie przychodzi/);expect(part(hero({ch14:'dawn'}),'Czego nie naprawiono')).toBeUndefined()});
 it('decyzje sprzed lat wracają, a jest ich najwyżej trzy',()=>{const p=hero({ch14:'dawn','v6-neville-trust':'lead','y7-dark':'keep'});p.flags.push('q-y7-neville-ally');expect(part(p,'Co wróciło po latach')).toContain('swoją pierwszą prezentację');expect(part(p,'Co wróciło po latach')!.split('\n')).toHaveLength(2);
  const all=hero({ch14:'dawn','v6-neville-trust':'lead','v6-draco-promise':'line','y5-career':'teach','v7-lamplighter':'silent','y4-doors':'coats',ch11:'quiet',ch13:'council'});for(const x of ['neville','draco','harry'])all.flags.push('q-y7-'+x+'-ally');expect(part(all,'Co wróciło po latach')!.split('\n')).toHaveLength(3);expect(part(hero({ch14:'dawn'}),'Co wróciło po latach')).toBeUndefined()});
 it('nie obiecuje magii temu, kto ją oddał',()=>{const p=hero({ch14:'price'});p.spells={mend:100,ferula:100,vulnera:100} as Player['spells'];p.attrs.empathy=12;expect(part(p,'Twoja magia')).toBe(EPILOGUE_TEXTS.MAGIC.price)});
 it('odwołuje się tylko do istniejących questów i zakończeń',()=>{for(const [q,...ends] of [['y7-dark','keep'],['ch12','blank'],['v6-draco-promise','deal','line'],['ch10','leash'],['ch5','threshold'],['ch6','master'],['v6-neville-trust','lead','quiet'],['y5-career','teach'],['y2-letters','reply'],['ch8','returned','named','together'],['v7-lamplighter','silent','named','watch'],['y4-doors','coats','bouquet','night'],['ch11','quiet'],['ch13','council'],['y3-casket','name'],['shoes','boats']])expect(questOf(q)!.endings.map(e=>e.id),q).toEqual(expect.arrayContaining(ends))});
});
describe('1.6.1 przemiany w kronice',()=>{
 it('odtwarza charakter roku z wyborów zapisanych w questach',()=>{for(const year of [1,2,3,4,5,6,7])for(const f of ['care','truth','ambition','power'] as const){const hit=pick(year,f);expect(hit,year+' '+f).not.toBeNull();const p=hero({[hit!.id]:{ending:'x',choices:[hit!.choice]}});expect(yearNotes(p)[year]).toContain(YEAR_TEXTS.LEAN[year][f])}expect(leanOf(hero(),3)).toBeNull()});
 it('nazywa zmianę, gdy kolejny rok ważył co innego',()=>{const a=pick(1,'care')!,b=pick(2,'power')!,p=hero({[a.id]:{ending:'x',choices:[a.choice]},[b.id]:{ending:'x',choices:[b.choice]}}),n=yearNotes(p);expect(n[1]).not.toContain(YEAR_TEXTS.SHIFT.care.power);expect(n[2]).toContain(YEAR_TEXTS.SHIFT.care.power)});
 it('osiągnięcia szkolne pochodzą ze świadectwa danego roku',()=>{const c={...hero().years!.first,year:3},say=(theory:number|null,practical:number|null,tournament=0,won=false)=>schoolNote({...c,exams:{theory,practical},tournament,won});expect(say(90,95)).toContain('komisja');expect(say(60,55)).toContain('Oba egzaminy zdane');expect(say(20,30)).toContain('oblane');expect(say(70,10)).toContain('Teoria zdana');expect(say(null,null,4,true)).toBe(YEAR_TEXTS.RIVAL[3]+' Puchar Domów zdobył Twój dom.')});
 it('ścieżka siły czyta się inaczej niż ścieżka troski, przy tym samym finale',()=>{const story=(want:string)=>{const q:Record<string,Record7|string>={ch14:'legend'};for(const y of [1,2,3,4,5,6,7]){const hit=pick(y,want)!;q[hit.id]={ending:'x',choices:[hit.choice]}}return chronicle(hero(q))!};const care=story('care'),power=story('power');for(const y of [1,2,3,4,5,6,7])expect(care.notes[y]).not.toBe(power.notes[y])});
 it('niczego nie zapisuje i nie psuje dawnych postaci',()=>{for(const x of Object.values(saves.players)){const p=structuredClone(x) as unknown as Player;p.quests={...p.quests,ch14:{step:null,choices:[],ending:'dawn',started:1,day:2}};const was=JSON.stringify(p);expect(chronicle(p)!.epilogue.length).toBeGreaterThanOrEqual(4);expect(JSON.stringify(p)).toBe(was)}});
});
it('teksty epilogu i lat są różne, krótkie i nie zdradzają płci gracza',()=>{const all=[...strings(EPILOGUE_TEXTS),...strings(YEAR_TEXTS),...strings(CHRONICLE_TEXTS)].filter(t=>!t.startsWith('q-'));expect(new Set(all).size).toBe(all.length);for(const t of all){expect(t.length,t).toBeLessThanOrEqual(320);expect((t.match(/„/g)??[]).length,t).toBe((t.match(/”/g)??[]).length);expect(t,t).not.toMatch(/(?<![\p{L}])\p{L}+(łeś|łaś|łbyś|łabyś)(?![\p{L}])/u)}
 const uses=(re:RegExp)=>all.filter(t=>re.test(t)).length;expect(uses(/jak ktoś, k/)).toBeLessThanOrEqual(3);expect(uses(/po raz pierwszy|pierwszy raz/i)).toBeLessThanOrEqual(8)});
