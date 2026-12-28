import {describe,expect,it} from 'vitest';
import {HOUSES,type House} from './data';
import {WEEK} from './calendar';
import {act,createPlayer,maxHP,maxMana,validateSave,type Player} from './engine';
import {DUTY_SCENES,HOUSE_SCENES} from './houseTerm';
import {QUESTS,questStatus} from './quests';
import {TERM_IDS,openScenes,termScene,type TermScene} from './secondTerm';
import {fifth,fourth,reach,second,seventh,sixth,third} from '../tests/questPlayer';
const AT={2:second,3:third,4:fourth,5:fifth,6:sixth,7:seventh} as const,YEARS=[2,3,4,5,6,7] as const,NAMES=Object.keys(HOUSES) as House[];
const pupil=(house:House,year:keyof typeof AT,at=9*WEEK):Player=>{const p=AT[year](createPlayer({name:'Rowan',portrait:0,house,origin:'ordinary',wand:'ash',trait:'mind'}),at);p.flags.push('permit-home');p.hp=maxHP(p);p.mana=maxMana(p);return p};
const sceneText=(p:Player,s:TermScene)=>typeof s.text==='string'?s.text:s.text(p);
const OWN=TERM_IDS.filter(id=>/^h[2-7]-/.test(id));
describe('historie domów',()=>{
 it('48 scen: po dwie w każdym roku II–VII każdego domu, widoczne tylko dla niego',()=>{
  expect(OWN).toHaveLength(48);for(const h of NAMES)for(const y of YEARS){const p=pupil(h,y);expect(openScenes(p).filter(id=>OWN.includes(id))).toEqual(['h'+y+'-'+h+'-a','h'+y+'-'+h+'-b'])}
 });
 it.each(OWN)('%s: każda decyzja działa i zostaje w zapisie',id=>{
  const [,y,h]=/^h(\d)-(\w+)-/.exec(id)!,scene=termScene(id)!,p=reach(pupil(h as House,Number(y) as 2),scene.location);expect(scene.choices).toHaveLength(3);expect(sceneText(p,scene).length).toBeGreaterThan(180);
  for(let i=0;i<3;i++){const q=act(p,'sc:'+id+':'+i);expect(q.flags).toContain('sc:'+id+':'+i);expect(validateSave(structuredClone(q))).toBe(true);expect(act(q,'sc:'+id+':'+i)).toBe(q)}
 });
 it('osiem questów, po jednym w roku IV i VI każdego domu',()=>{
  const all=QUESTS.filter(q=>/^y\d-house-/.test(q.id));expect(all).toHaveLength(8);
  for(const h of NAMES)for(const y of [4,6] as const){const q=all.find(x=>x.id==='y'+y+'-house-'+h)!;expect(q.endings).toHaveLength(3);for(const o of NAMES)expect(questStatus(pupil(o,y),q)).toBe(o===h?'available':'hidden')}
 });
 it('finał nie pyta o dom, drogę ani profil, więc każdy ma dostęp do wszystkich dziewięciu zakończeń',()=>{for(const id of ['ch13','ch14'])expect(JSON.stringify(QUESTS.find(q=>q.id===id))).not.toMatch(/"(house|way|profile)":/);expect(QUESTS.find(q=>q.id==='ch14')!.endings).toHaveLength(9)});
 it('teksty nie zdradzają płci gracza i nie wstawiają romansów',()=>{const all=JSON.stringify(HOUSE_SCENES)+OWN.map(id=>sceneText(pupil('sol',2),termScene(id)!)).join();
  expect((all.match(/\S+(ałeś|ałaś|iłeś|iłaś|yłeś|yłaś|łbyś|łabyś)/g)??[]).filter(w=>!/szukałeś|chciałeś|zabrałeś|dałaś|Dobrze/.test(w))).toEqual([]);expect(all).not.toMatch(/zakochan|randk/i)});
});
describe('odznaka prefekta',()=>{
 const badge=(n:number)=>{const p=reach(pupil('thorn',5),'hall');return act(p,'sc:y5-badge:'+n)};
 it('można ją przyjąć, oddać i odesłać, a dyżury dostaje tylko prefekt',()=>{
  expect(termScene('y5-badge')!.choices).toHaveLength(5);for(let n=0;n<5;n++){const p=badge(n);expect(openScenes(p).some(id=>id.startsWith('pre'))).toBe(n===3)}
  expect(Object.keys(DUTY_SCENES)).toHaveLength(4);
 });
 it('prefekt nie może udawać, że nie widzi',()=>{const free=reach(badge(4),'court'),on=reach(badge(3),'court');expect(act(free,'sc:h5-thorn-a:2')).not.toBe(free);expect(act(on,'sc:h5-thorn-a:2')).toBe(on);expect(termScene('h5-thorn-a')!.choices[2].need!(on)).toContain('Prefekt')});
 it('odznaka nie daje siły w walce',()=>{const a=badge(3),b=badge(4);expect(maxHP(a)).toBe(maxHP(b));expect(maxMana(a)).toBe(maxMana(b));expect(a.attrs).toEqual(b.attrs)});
});
