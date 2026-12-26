import {expect,test} from 'vitest';
import {createPlayer,validateSave,type Player} from './engine';
import {QUESTS,questScene,questStatus,questsWith} from './quests';
import {CATEGORIES,OFFERS,allCategorised,categoryOf,countBy,inOrder,journal,questsHere,track,trackedQuest,type Category} from './questJournal';
import saves6 from '../tests/fixtures/saves-0.6.0.json';
const newPlayer=(name:string)=>createPlayer({name,portrait:0,house:'aster',origin:'ordinary',wand:'ash',trait:'mind'});
const grown=():Player=>{const p=newPlayer('Dziennik');Object.assign(p,{time:200,stage:10,location:'court'});return p};
const finished=()=>{const p=grown();p.quests=Object.fromEntries(QUESTS.map((q,i)=>[q.id,{step:null,choices:[],started:1,ending:q.endings[0].id,day:1+i%9}]));return p};
test('rejestr obejmuje dokładnie wszystkie questy, a każda kategoria coś zawiera',()=>{
 expect(QUESTS).toHaveLength(116);expect(allCategorised()).toBe(true);
 for(const c of Object.keys(CATEGORIES) as Category[])expect(QUESTS.some(q=>categoryOf(q)===c),c).toBe(true);
});
test('dużo spraw w jednym miejscu: trzy od razu, reszta w całości pod przyciskiem',()=>{
 const p=grown(),all=questsWith(p,'available'),places=[...new Set(all.map(q=>questScene(p,q)!.location))];
 const most=Math.max(...places.map(l=>{p.location=l;const h=questsHere(p),here=all.filter(q=>questScene(p,q)!.location===l);
  expect(h.offers.length).toBe(Math.min(OFFERS,here.length));expect([...h.offers,...h.rest].map(q=>q.id).sort()).toEqual(here.map(q=>q.id).sort());return here.length}));
 expect(most).toBeGreaterThan(OFFERS);
 // Dziesięć i więcej w jednym miejscu: każda sprawa przeniesiona do tej samej lokacji.
 const crowded=inOrder(p,all);expect(crowded.length).toBeGreaterThanOrEqual(10);expect(new Set(crowded).size).toBe(all.length);
});
test('kolejność jest stała, a śledzony i rozpoczęty quest stoją na początku',()=>{
 const p=grown(),all=questsWith(p,'available');expect(inOrder(p,all)).toEqual(inOrder(p,[...all].reverse()));
 const last=inOrder(p,all).at(-1)!,begun=inOrder(p,all).at(-2)!;p.quests={[begun.id]:{step:begun.steps[0].id,choices:[],started:1,day:1}};
 expect(inOrder(p,all)[0].id).toBe(begun.id);const t=track(p,last.id);expect(inOrder(t,all).slice(0,2).map(q=>q.id)).toEqual([last.id,begun.id]);
});
test('śledzona nowa sprawa zawsze mieści się w pierwszej trójce swojego miejsca',()=>{
 const p=grown();for(const q of questsWith(p,'available')){const t=track(p,q.id);t.location=questScene(t,q)!.location;expect(questsHere(t).offers[0].id).toBe(q.id)}
});
test('śledzenie jest jedno na postać, daje się wyłączyć i niczego poza sobą nie zmienia',()=>{
 const p=grown(),[a,b]=questsWith(p,'available'),one=track(p,a.id),two=track(one,b.id);
 expect(p.tracked).toBeUndefined();expect(two.tracked).toBe(b.id);expect({...two,tracked:undefined}).toEqual({...p,tracked:undefined});
 expect(track(two,b.id).tracked).toBeUndefined();expect(track(p,'nie-ma')).toBe(p);
 const other=grown();expect(trackedQuest(other)).toBeUndefined();
});
test('ukończony, ukryty i usunięty quest traci śledzenie bez wpływu na zapis',()=>{
 const p=finished();for(const id of ['name','courage','usunięty-quest']){p.tracked=id;expect(trackedQuest(p)).toBeUndefined();expect(validateSave(p)).toBe(true);expect(track(p,id)).toBe(p)}
 const copy=JSON.parse(JSON.stringify(track(grown(),'rat')));expect(validateSave(copy)).toBe(true);
 for(const bad of ['',5,null,'x'.repeat(65)])expect(validateSave({...grown(),tracked:bad}),String(bad)).toBe(false);
});
test('dziennik: brak rozpoczętych, wszystkie ukończone i filtr kategorii',()=>{
 const p=grown();expect(journal(p,{status:'active',category:'all'})).toEqual([]);
 const f=finished(),all=journal(f,{status:'finished',category:'all'});expect(all).toHaveLength(116);expect(journal(f,{status:'available',category:'all'})).toEqual([]);
 const days=all.map(q=>f.quests![q.id].day!);expect(days).toEqual([...days].sort((a,b)=>b-a));
 expect((Object.keys(CATEGORIES) as Category[]).reduce((n,c)=>n+countBy(f,'finished',c),0)).toBe(116);
});
test('dziennik nie wymienia questów, których postać jeszcze nie zna',()=>{
 const p=newPlayer('Nowa'),listed=(['active','available','finished'] as const).flatMap(status=>journal(p,{status,category:'all'}));
 for(const q of QUESTS.filter(q=>!['active','available','finished'].includes(questStatus(p,q))))expect(listed).not.toContain(q);
});
test('zapisy z 0.6.0 nie mają śledzenia, pozostają poprawne i mają pełny dziennik',()=>{
 for(const p of Object.values(saves6.players) as unknown as Player[]){expect(p.tracked).toBeUndefined();expect(validateSave(p)).toBe(true);for(const status of ['active','finished'] as const)expect(countBy(p,status)).toBe(questsWith(p,status).length)}
});
