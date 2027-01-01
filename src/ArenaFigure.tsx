/** Postać na arenie: portret wycięty z tła albo postać w kapturze, gdy rywal nie ma jeszcze portretu. */
import React from 'react';
import {NPC_ART,foeArt,heroArt,personArt} from './art';
import type {EnemyId} from './enemies';
import type {Player} from './engine';
import {yearOf} from './year';
const cuts=import.meta.glob<string>('./assets/cut/*.webp',{eager:true,import:'default'});
const cut=(name:string)=>cuts['./assets/cut/'+name+'.webp'];
const PEOPLE:Partial<Record<EnemyId,[string,string]>>={duel:[NPC_ART.dorian,'draco'],malfoy:[NPC_ART.dorian,'draco'],neville:[NPC_ART.mira,'neville'],lupin:[NPC_ART.warden,'lupin'],mcgonagall:[personArt('wray'),'mcgonagall'],flitwick:[personArt('marrin'),'flitwick'],sprout:[personArt('brant'),'sprout'],snape:[personArt('crewe'),'snape'],ginny:[personArt('ginny'),'ginny'],cedric:[personArt('cedric'),'cedric'],hermione:[personArt('hermione'),'hermione'],cho:[personArt('cho'),'cho'],fred:[personArt('fred'),'fred'],harry:[personArt('harry'),'harry'],ron:[personArt('ron'),'ron'],luna:[personArt('luna'),'luna'],percy:[personArt('percy'),'percy'],hagrid:[personArt('hagrid'),'hagrid'],dumbledore:[personArt('dumbledore'),'dumbledore']};
/** Maska wycina postać z portretu, więc nowy portret od razu działa w miękkiej ramce, nawet bez maski. */
const Cut=({src,mask,className=''}:{src:string;mask?:string;className?:string})=><span className={'cut '+(mask?'':'soft ')+className} style={{backgroundImage:`url("${src}")`,...(mask?{WebkitMaskImage:`url("${mask}")`,maskImage:`url("${mask}")`}:{})}}/>;
/** Rywale bez portretu stoją w kapturach: barwa szaty, światło różdżki i jeden znak szczególny. */
const LOOK:Partial<Record<EnemyId,{robe:string;rim:string;eyes?:string;extra?:React.ReactNode}>>={
 cato:{robe:'#4a1c16',rim:'#ff8a5c'},
 linnea:{robe:'#1b3d4c',rim:'#a8e4f6'},
 perrin:{robe:'#3b2153',rim:'#cfa4ff',extra:<path d="M88 112q14 9 25-5" fill="none" stroke="#e9d5ff" strokeWidth="2.4" strokeLinecap="round" opacity=".85"/>},
 tonks:{robe:'#33223f',rim:'#ff8fcb',extra:<path d="M76 66c2-14 12-24 26-26-4 6-2 8 4 10-10 2-12 6-10 14-8-2-14 0-20 2zM104 44c12 2 20 12 22 22-6-4-12-4-16 0 0-8-2-14-6-22z" fill="#f067b0"/>},
 bill:{robe:'#4a2c18',rim:'#ffb37a'},
 moody:{robe:'#3a3120',rim:'#e0b96a',eyes:'#f5e6c0',extra:<><circle cx="113" cy="88" r="12" fill="#4fb4ff" opacity=".35"/><circle cx="113" cy="88" r="7.5" fill="#e9f7ff" stroke="#b08a4a" strokeWidth="2.5"/><circle cx="113" cy="88" r="3.4" fill="#1f7fff"/><path d="M84 72l8 34" stroke="#8a5a44" strokeWidth="2.4"/></>}
};
function Wizard({id}:{id:EnemyId}){const l=LOOK[id]!,g='g-'+id,url=(x:string)=>`url(#${g+x})`;return <svg className="figure-svg" viewBox="0 0 200 200" aria-hidden="true"><defs>
  <linearGradient id={g+'r'} x1=".05" y1="0" x2=".9" y2="1"><stop offset="0" stopColor={l.rim} stopOpacity=".55"/><stop offset=".22" stopColor={l.robe}/><stop offset="1" stopColor="#090b0b"/></linearGradient>
  <radialGradient id={g+'f'} cx=".5" cy=".42" r=".6"><stop offset="0" stopColor="#1d1715"/><stop offset=".7" stopColor="#090807"/><stop offset="1" stopColor="#020202"/></radialGradient>
  <linearGradient id={g+'s'} x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stopColor={l.rim}/><stop offset=".5" stopColor={l.rim} stopOpacity=".25"/><stop offset="1" stopColor={l.rim} stopOpacity=".05"/></linearGradient><filter id={g+'b'}><feGaussianBlur stdDeviation="3"/></filter></defs>
 <path d="M4 200c2-40 22-62 58-76h76c36 14 56 36 58 76z" fill={url('r')}/><path d="M62 126c10 18 22 28 38 34 16-6 28-16 38-34l12 10c-10 26-26 44-50 64-24-20-40-38-50-64z" fill="#0a0c0b" opacity=".6"/>
 <path d="M100 18c-36 2-52 34-52 66 0 26 8 44 20 56 10 10 22 14 32 20 10-6 22-10 32-20 12-12 20-30 20-56 0-32-16-64-52-66z" fill={url('r')}/>
 <path d="M100 42c-22 2-32 22-32 44 0 26 14 44 32 54 18-10 32-28 32-54 0-22-10-42-32-44z" fill={url('f')}/><path d="M100 42c-22 2-32 22-32 44 0 26 14 44 32 54" fill="none" stroke={url('s')} strokeWidth="2.5"/>
 <path d="M100 18c-36 2-52 34-52 66 0 26 8 44 20 56M62 126C30 138 8 160 4 200M30 200c2-24 10-40 24-52M168 200c-2-24-10-40-24-52" fill="none" stroke={url('s')} strokeWidth="2.2"/><path d="M84 24c-14 20-20 44-18 70" fill="none" stroke={l.rim} strokeOpacity=".16" strokeWidth="5" filter={url('b')}/>
 <g fill={l.eyes??l.rim}><ellipse cx="87" cy="88" rx="6" ry="2.6" transform="rotate(10 87 88)"/>{id!=='moody'&&<ellipse cx="113" cy="88" rx="6" ry="2.6" transform="rotate(-10 113 88)"/>}</g><g fill={l.rim} opacity=".5" filter={url('b')}><ellipse cx="87" cy="88" rx="9" ry="5"/><ellipse cx="113" cy="88" rx="9" ry="5"/></g>{l.extra}</svg>}
const Snare=()=><svg className="figure-svg" viewBox="0 0 200 200" aria-hidden="true"><g fill="none" strokeLinecap="round">{[[20,200,-10,90,80,110,50,30],[60,200,40,120,130,110,84,18],[100,200,150,140,70,90,120,24],[140,200,100,130,190,110,150,40],[180,200,210,130,130,110,176,70],[40,200,90,160,20,120,24,80]].map((v,i)=>{const d=`M${v[0]} ${v[1]}C${v[2]} ${v[3]} ${v[4]} ${v[5]} ${v[6]} ${v[7]}`;return <g key={i}><path d={d} stroke="#10231a" strokeWidth="17"/><path d={d} stroke="#2c5a3c" strokeWidth="11"/><path d={d} stroke="#79b27c" strokeOpacity=".55" strokeWidth="2.5" strokeDasharray="3 9"/></g>})}</g></svg>;
const Books=()=><svg className="figure-svg" viewBox="0 0 200 200" aria-hidden="true">{[[62,60,-18,'#6b2d22'],[138,48,14,'#274a63'],[104,112,-4,'#5a4a1e'],[48,142,20,'#3c2a55'],[156,136,-16,'#24533c']].map(([x,y,a,c],i)=><g key={i} transform={`translate(${x} ${y}) rotate(${a}) scale(${i===2?1.25:.95})`}><path d="M0 8C-14-8-34-8-44-2v34c10-6 30-6 44 8 14-14 34-14 44-8V-2C34-8 14-8 0 8z" fill={c as string} stroke="#0d0c0a" strokeWidth="2"/><path d="M0 8C-12-5-28-6-38-2v28c10-4 26-3 38 8 12-11 28-12 38-8V-2C28-6 12-5 0 8z" fill="#dccfa8"/><path d="M0 8v26M-32 4q14-3 26 6M-32 12q14-3 26 6M32 4q-14-3-26 6M32 12q-14-3-26 6" stroke="#7d6c45" fill="none" strokeWidth="1.5"/><path d="M-14-2l7 5M14-2l-7 5" stroke="#b02f22" strokeWidth="3"/></g>)}</svg>;
export function FoeFigure({p,kind}:{p:Player;kind:EnemyId}){
 if(kind==='mirror')return <Cut src={heroArt(p.portrait,yearOf(p))} mask={cut('portrait-'+p.portrait)} className="mirror"/>;
 const person=PEOPLE[kind];if(person)return <Cut src={person[0]} mask={cut(person[1])}/>;
 const art=foeArt(kind);if(art)return <Cut src={art} mask={cut(kind)}/>;
 return LOOK[kind]?<Wizard id={kind}/>:kind==='snare'?<Snare/>:<Books/>;
}
export const HeroFigure=({p}:{p:Player})=><Cut src={heroArt(p.portrait,yearOf(p))} mask={cut('portrait-'+p.portrait)}/>;
