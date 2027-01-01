/** Setting presentation only. Stable engine IDs deliberately remain unchanged for older saves. */
export const HOUSE_NAMES={veyr:'Slytherin',aster:'Ravenclaw',thorn:'Gryffindor',sol:'Hufflepuff'} as const;
export const SPELL_NAMES={spark:'Stupefy',ward:'Protego',light:'Lumos',bind:'Expelliarmus',mend:'Episkey',veil:'Crucio',unlock:'Alohomora',repair:'Reparo',levitate:'Wingardium Leviosa',silence:'Silencio',dispel:'Finite Incantatem',flame:'Incendio',accio:'Accio',riddikulus:'Riddikulus',petrify:'Petrificus Totalus',impede:'Impedimenta',confundo:'Confundo',reducto:'Reducto',diffindo:'Diffindo',aguamenti:'Aguamenti',glacius:'Glacius',tickle:'Rictusempra',flagrate:'Flagrate',expulso:'Expulso',impervius:'Impervius',depulso:'Depulso',locomotor:'Locomotor',relashio:'Relashio',revelio:'Homenum Revelio',engorgio:'Engorgio',reducio:'Reducio',patronum:'Expecto Patronum',sonorus:'Sonorus',avis:'Avis',incarcerous:'Incarcerous',duro:'Duro',muffliato:'Muffliato',inimicum:'Cave Inimicum',vulnera:'Vulnera Sanentur',totalum:'Protego Totalum',bombarda:'Bombarda',oppugno:'Oppugno',maxima:'Protego Maxima',piertotum:'Piertotum Locomotor',ascendio:'Ascendio',prior:'Priori Incantatem',anapneo:'Anapneo',orchideus:'Orchideus',descendo:'Descendo',protean:'Zaklęcie Proteusza',salvio:'Salvio Hexia',confringo:'Confringo',evanesco:'Evanesco',geminio:'Geminio',ferula:'Ferula',herbivicus:'Herbivicus',aparecium:'Aparecium',arresto:'Arresto Momentum',immobulus:'Immobulus',horribilis:'Protego Horribilis',erecto:'Erecto',defodio:'Defodio',meteo:'Meteolojinx Recanto',rennervate:'Rennervate',tergeo:'Tergeo',ventus:'Ventus',everte:'Everte Statum',solem:'Lumos Solem',deletrius:'Deletrius',occlumens:'Oklumencja',baubillious:'Baubillious',fidelius:'Zaklęcie Fideliusa'} as const;
export const SCHOOL_NAME='Hogwart';
const LEGACY_TERMS:readonly [string,string][]=[
 ['Akademii Mglistego Przylądka','Hogwartu'],['Akademia Mglistego Przylądka','Hogwart'],['Mistrza Rooka','profesora Lupina'],['Mistrz Rook','Profesor Lupin'],['Mistrzowie','Nauczyciele'],['Ignis Minor','Stupefy'],['Aegis','Protego'],['Lumen','Lumos'],['Vinculum','Expelliarmus'],['Sano','Episkey'],['Velum Noctis','Crucio']
];
/** Zdania z dzienników sprzed 0.5.0, w których wraz z nazwiskiem zmienia się rodzaj czasownika. */
const LEGACY_LINES:readonly [string,string][]=[
 ['Mira pomogła odnaleźć','Neville pomógł odnaleźć'],['Mira ręczy','Neville ręczy'],['Mira położyła dłoń','Neville położył dłoń'],
 ['Mira opowiedziała, dlaczego wybrała rośliny zamiast ludzi. Pod koniec wieczoru przyznała, że zmienia zdanie.','Neville opowiedział, dlaczego łatwiej mu z roślinami niż z ludźmi. Pod koniec wieczoru przyznał, że chyba zmienia zdanie.'],
 ['Wray otworzył jej okno','McGonagall otworzyła jej okno'],['Wray nie skomentował, więc był zachwycony','McGonagall nie skomentowała, więc była zachwycona'],
 ['Marrin sama wpisała','Flitwick sam wpisał'],['Marrin kiwnęła głową, co u niej oznacza owację','Flitwick kiwnął głową, co u niego oznacza owację'],['czyj to był uczeń','czyja to zasługa'],
 ['Quill przytulił każdą książkę z osobna','Binns wyrecytował tytuł każdej ocalonej książki']
];
/** Od 0.5.0 nauczyciele i rówieśnicy noszą kanoniczne nazwiska. Klucze w zapisach (mira, dorian, warden, brant…) się nie zmieniły. */
const LEGACY_NAMES:readonly [RegExp,string][]=([
 ['Elian Rook','Remus Lupin'],['Isolde Marrin','Filius Flitwick'],['Cassian Wray','Minerwa McGonagall'],['Odila Brant','Pomona Sprout'],['Halden Crewe','Severus Snape'],['Tobias Quill','Cuthbert Binns'],['Dorian Vale','Draco Malfoy'],['Mira Fen','Neville Longbottom'],
 ['Rookowi','Lupinowi'],['Rookiem','Lupinem'],['Rooka','Lupina'],['Rook','Lupin'],['Dorian(?:owi|em|a|ie)?','Draco'],
 ['Quillowi','Binnsowi'],['Quillem','Binnsem'],['Quilla','Binnsa'],['Quill','Binns'],['Crewe','Snape'],['Brant','Sprout'],['Marrin','Flitwick'],['Wray','McGonagall'],
 ['Miry','Neville’a'],['Mirze','Neville’owi'],['Mirę','Neville’a'],['Mirą','Neville’em'],['Mira','Neville']
] as const).map(([a,b])=>[new RegExp('(?<!\\p{L})'+a+'(?!\\p{L})','gu'),b]);
export function modernizeJournal(text:string){
 const lines=[...LEGACY_TERMS,...LEGACY_LINES].reduce((s,[from,to])=>s.replaceAll(from,to),text);
 return LEGACY_NAMES.reduce((s,[from,to])=>s.replace(from,to),lines);
}
