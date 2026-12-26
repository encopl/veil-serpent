import {LOCATIONS,SPELLS,type Location,type SpellId} from './data';
import {periodsLabel} from './calendar';
import {progress,schoolOf} from './education';
import {busy,learn,note,step,xp,type Player} from './engine';
export type SpellStudy={location:Location;need:(p:Player)=>string|null};
const all=(...rules:[boolean,string][])=>{const miss=rules.filter(([ok])=>!ok).map(([,t])=>t);return miss.length?'Wymaga: '+miss.join(', ')+'.':null};
const mastery=(p:Player,k:SpellId)=>p.spells[k]??-1;
/** Czary, których postać uczy się świadomie, jednorazową czynnością. Żaden nie odblokowuje się sam. */
export const STUDIES:Partial<Record<SpellId,SpellStudy>>={
 tickle:{location:'classroom',need:p=>all([progress(p,'charms').lessons>=1,'1 lekcja Zaklęć'])},
 accio:{location:'classroom',need:p=>all([progress(p,'charms').lessons>=2,'2 lekcje Zaklęć'])},
 diffindo:{location:'classroom',need:p=>all([progress(p,'charms').practice>=20,'praktyka z Zaklęć 20'])},
 impede:{location:'court',need:p=>all([progress(p,'defence').practice>=20,'praktyka z Obrony 20'])},
 aguamenti:{location:'classroom',need:p=>all([progress(p,'transfiguration').lessons>=2,'2 lekcje Transmutacji'])},
 riddikulus:{location:'court',need:p=>all([progress(p,'defence').lessons>=2,'2 lekcje Obrony'])},
 petrify:{location:'court',need:p=>all([progress(p,'defence').practice>=35,'praktyka z Obrony 35'],[p.level>=3,'poziom 3'])},
 confundo:{location:'library',need:p=>all([progress(p,'charms').knowledge>=45,'wiedza z Zaklęć 45'])},
 glacius:{location:'classroom',need:p=>all([mastery(p,'aguamenti')>=20,'opanowanie Aguamenti 20'],[progress(p,'charms').practice>=35,'praktyka z Zaklęć 35'])},
 flagrate:{location:'library',need:p=>all([mastery(p,'flame')>=25,'opanowanie Incendio 25'],[progress(p,'charms').knowledge>=35,'wiedza z Zaklęć 35'])},
 reducto:{location:'court',need:p=>all([progress(p,'defence').practice>=50,'praktyka z Obrony 50'],[p.attrs.power>=4,'Moc 4'],[p.level>=4,'poziom 4'])},
 expulso:{location:'court',need:p=>all([p.level>=7,'poziom 7'],[mastery(p,'reducto')>=60,'opanowanie Reducto 60'],[(schoolOf(p).exams.practical.best??0)>=70,'egzamin praktyczny na P'])}
};
export const STUDY_TIME=periodsLabel(1);
export function studyBlocked(p:Player,k:SpellId):string|null{
 const s=STUDIES[k];if(!s)return 'Tego zaklęcia uczysz się w inny sposób.';if(p.spells[k]!==undefined)return 'Znasz to zaklęcie.';
 if(busy(p))return 'Najpierw dokończ bieżącą czynność.';if(p.stage<1)return 'Najpierw porozmawiaj z profesorem Rookiem.';
 return s.need(p)??(p.location!==s.location?'Udaj się: '+LOCATIONS[s.location].name+'.':null);
}
export function studySpell(q:Player,k:string):boolean{
 if(!Object.hasOwn(SPELLS,k)||studyBlocked(q,k as SpellId)!==null)return false;
 learn(q,k as SpellId);xp(q,4);step(q);note(q,'Ćwiczenia przyniosły skutek: '+SPELLS[k as SpellId].name+' należy do Ciebie.');return true;
}
