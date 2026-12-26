/** Postać Patronusa wynika z charakteru, a wspomnienie z najbliższej relacji. Nic się tu nie losuje. */
import {MORALS,type Moral} from './data';
import {DAY} from './calendar';
import {note,type Player} from './engine';
import {ACQUAINTANCES,nameOf,relationOf,type Acquaintance} from './social';
export type PatronusRecord={form:Moral;who:Acquaintance;/** Dzień ostatniego wywołania. */day:number;kept?:true};
export const FORMS:Record<Moral,{name:string;text:string}>={
 compassion:{name:'łania',text:'Łania staje między Tobą a chłodem i odwraca głowę, żeby sprawdzić, czy nikt nie został z tyłu.'},
 ambition:{name:'jastrząb',text:'Jastrząb zatacza jeden krąg pod sklepieniem i od razu wie, gdzie jest najwyższe miejsce w sali.'},
 honesty:{name:'wydra',text:'Wydra wyskakuje z różdżki, otrząsa się ze światła i patrzy na Ciebie prosto, bez cienia powagi.'},
 loyalty:{name:'pies',text:'Wielki, kudłaty pies obchodzi Cię dookoła i siada tak blisko, że czujesz ciepło, którego nie powinno tam być.'},
 cruelty:{name:'ryś',text:'Ryś przysiada bez dźwięku. Nie broni Cię tak, jak broni pies. Po prostu nic nie ma odwagi podejść.'},
 law:{name:'żuraw',text:'Żuraw stawia kroki tak równo, jakby ktoś narysował mu linię. Cienie cofają się o tyle, ile trzeba.'},
 power:{name:'niedźwiedź',text:'Niedźwiedź wypełnia pół sali i nie musi się podnosić, żeby było wiadomo, czyja to sala.'},
 sacrifice:{name:'łabędź',text:'Łabędź rozkłada skrzydła nad wszystkimi, którzy stoją za Tobą. Na siebie zostawia najmniej.'}
};
const today=(p:Player)=>Math.floor(p.time/DAY)+1;
/** Cechy od najsilniejszej. Przy remisie decyduje stała kolejność. */
const ranked=(p:Player)=>(Object.keys(MORALS) as Moral[]).map((k,i)=>({k,i,v:p.morals[k]})).sort((a,b)=>b.v-a.v||a.i-b.i).map(x=>x.k);
const dearest=(p:Player)=>{const warmth=(w:Acquaintance)=>{const r=relationOf(p,w);return r.trust+r.respect-r.fear};return ACQUAINTANCES.reduce((best,w)=>warmth(w)>warmth(best)?w:best)};
export function meetPatronus(q:Player){q.patronus={form:ranked(q)[0],who:dearest(q),day:today(q)}}
export const patronusLines=(p:Player)=>p.patronus?[FORMS[p.patronus.form].text,'Wspomnienie, które go przywołało: '+nameOf(p.patronus.who)+'.']:[];
export function patronusBlocked(p:Player,verb:string|undefined):string|null{
 const r=p.patronus;if(!r)return 'Najpierw poznaj Expecto Patronum.';if(r.kept)return 'Twój Patronus ma już swoją postać.';
 return verb==='keep'?null:verb!=='again'?'Nieznana czynność.':r.day===today(p)?'Spróbuj ponownie jutro.':null;
}
/** Akcje `patronus:keep` i `patronus:again`. Kolejna próba sięga po następną cechę charakteru i nie zajmuje pory dnia. */
export function patronusAct(q:Player,action:string):boolean{
 const verb=action.split(':')[1];if(patronusBlocked(q,verb)!==null)return false;const r=q.patronus!;
 if(verb==='keep'){r.kept=true;note(q,'Twój Patronus: '+FORMS[r.form].name+'.');return true}
 const list=ranked(q);r.form=list[(list.indexOf(r.form)+1)%4];r.who=dearest(q);r.day=today(q);return true;
}
export function validatePatronus(x:unknown):x is PatronusRecord{const r=x as PatronusRecord|null;return !!r&&typeof r==='object'&&Object.hasOwn(FORMS,r.form)&&ACQUAINTANCES.includes(r.who)&&Number.isInteger(r.day)&&r.day>=1&&(r.kept===undefined||r.kept===true)}
