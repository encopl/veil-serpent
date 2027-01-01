import {heroArt} from './art';
import {HOUSES} from './data';
import type {Player} from './engine';
import {prefect} from './houseKit';
import {roleName,seasonOf} from './quidditch';
import {SPECIALIZATIONS} from './specializations';
import {wayOf} from './way';
import {yearOf} from './year';

type Mark={id:string;icon:string;name:string;color:string};
/** Co widać na szacie: odznaka, główna droga i drużyna. Same fakty z zapisu, nic nie dają w grze. */
export function robeMarks(p:Player):Mark[]{
 const way=wayOf(p),role=seasonOf(p).role;
 return [
  ...prefect(p)?[{id:'prefect',icon:'P',name:'Odznaka prefekta',color:'#dcdfe2'}]:[],
  ...way?[{id:'way',icon:SPECIALIZATIONS[way].icon,name:SPECIALIZATIONS[way].name,color:SPECIALIZATIONS[way].color}]:[],
  ...role?[{id:'team',icon:'➶',name:roleName(role),color:'#e4c378'}]:[]
 ];
}
/** Portret w kolorach domu, w wieku właściwym dla roku nauki. */
export const HeroFace=({p,className,marks=false,alt='Portret '+p.name}:{p:Player;className:string;marks?:boolean;alt?:string})=><span className={className+' robe'} data-house={p.house} style={{color:HOUSES[p.house].color}}>
 <img src={heroArt(p.portrait,yearOf(p))} alt={alt}/>{marks&&<span className="robe-marks" aria-hidden="true">{robeMarks(p).map(m=><i key={m.id} style={{color:m.color}}>{m.icon}</i>)}</span>}
</span>;
export const RobeNames=({p}:{p:Player})=>{const all=robeMarks(p);return all.length?<small className="robe-names">{all.map(m=>m.name).join(' · ')}</small>:null};
