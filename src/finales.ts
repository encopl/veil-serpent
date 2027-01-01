/** Dziewięć zakończeń i ton, którym się o nich opowiada: świat ocalony, świat pod nową władzą albo świat w ukryciu. */
export type Tone='light'|'dark'|'hidden';
export type Finale='legend'|'dawn'|'mercy'|'mask'|'price'|'morning'|'serve'|'usurper'|'night';
export const TONE:Record<Finale,Tone>={legend:'light',dawn:'light',mercy:'light',mask:'light',price:'light',morning:'light',serve:'dark',usurper:'dark',night:'hidden'};
