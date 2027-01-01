import type {PersonId} from './people';
import p0 from './assets/portrait-0.webp';import p1 from './assets/portrait-1.webp';import p2 from './assets/portrait-2.webp';import p3 from './assets/portrait-3.webp';
export const PLAYER_ART=[p0,p1,p2,p3];
const ages=import.meta.glob<string>('./assets/ages/*.webp',{eager:true,import:'default'});
/** Trzy wieki bohatera: lata I–II, III–V i VI–VII. Brakujący młodszy obraz zastępuje portret podstawowy. */
export const heroArt=(n:number,year:number):string=>(year<6?ages[`./assets/ages/portrait-${n}-${year<3?'young':'middle'}.webp`]:undefined)??PLAYER_ART[n]??p0;
const foes=import.meta.glob<string>('./assets/foes/*.webp',{eager:true,import:'default'});
export const foeArt=(kind:string):string|undefined=>foes['./assets/foes/'+kind+'.webp'];
const files=import.meta.glob<string>('./assets/people/*.webp',{eager:true,import:'default'});
const art=(name:string)=>files['./assets/people/'+name+'.webp'];
/** Klucze mira, dorian, warden, brant… pochodzą ze starszych zapisów; pliki noszą kanoniczne nazwiska. */
export const NPC_ART={mira:art('neville'),dorian:art('draco'),warden:art('lupin')};
export const MENTOR_ART={rook:NPC_ART.warden,marrin:art('flitwick'),wray:art('mcgonagall'),brant:art('sprout'),crewe:art('snape'),quill:art('binns')};
export const personArt=(id:PersonId):string=>id in NPC_ART?NPC_ART[id as keyof typeof NPC_ART]:id in MENTOR_ART?MENTOR_ART[id as keyof typeof MENTOR_ART]:art(id);
