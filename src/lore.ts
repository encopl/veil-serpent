/** Setting presentation only. Stable engine IDs deliberately remain unchanged for older saves. */
export const HOUSE_NAMES={veyr:'Slytherin',aster:'Ravenclaw',thorn:'Gryffindor',sol:'Hufflepuff'} as const;
export const SPELL_NAMES={spark:'Stupefy',ward:'Protego',light:'Lumos',bind:'Expelliarmus',mend:'Episkey',veil:'Crucio',unlock:'Alohomora',repair:'Reparo',levitate:'Wingardium Leviosa',silence:'Silencio',dispel:'Finite Incantatem',flame:'Incendio',accio:'Accio',riddikulus:'Riddikulus',petrify:'Petrificus Totalus',impede:'Impedimenta',confundo:'Confundo',reducto:'Reducto',diffindo:'Diffindo',aguamenti:'Aguamenti',glacius:'Glacius',tickle:'Rictusempra',flagrate:'Flagrate',expulso:'Expulso'} as const;
export const SCHOOL_NAME='Hogwart';
const LEGACY_TERMS:readonly [string,string][]=[
 ['Akademii Mglistego Przylądka','Hogwartu'],['Akademia Mglistego Przylądka','Hogwart'],['Mistrza Rooka','profesora Rooka'],['Mistrz Rook','Profesor Rook'],['Mistrzowie','Nauczyciele'],['Ignis Minor','Stupefy'],['Aegis','Protego'],['Lumen','Lumos'],['Vinculum','Expelliarmus'],['Sano','Episkey'],['Velum Noctis','Crucio']
];
export function modernizeJournal(text:string){return LEGACY_TERMS.reduce((s,[from,to])=>s.replaceAll(from,to),text)}
