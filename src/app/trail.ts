import type { AppState } from './state';
// Navigation narrative; scientific facts remain in the knowledge registry.
export const trailSteps:Array<{title:string;description:string;target:Partial<AppState>}>= [
 {title:'The question before the coefficients',description:'Start with the freshwater question, then follow a finding into the detailed research workspace. This optional trail can be exited and resumed during this session.',target:{route:'overview'}},
 {title:'Why these three studies?',description:'Compare experimental communities, plant survey models and fish macroecology without reducing a whole paper to one verdict.',target:{route:'compare',compareView:'three'}},
 {title:'When the invasion outcome changes',description:'Follow native richness into two distinct Fan outcomes; opposite signs do not establish direct contradiction.',target:{route:'compare',compareView:'pair',left:'EV-P02-M3-native-richness',right:'EV-P02-M5-native-richness'}},
 {title:'When the explanatory construct changes',description:'Native richness and composite plant performance are distinct concepts, not different units of one measurement.',target:{route:'compare',compareView:'pair',left:'EV-P02-M3-native-richness',right:'EV-P02-M3-native-performance'}},
 {title:'Across publication boundaries',description:'Compare ecological contexts and inferential bases: a treatment contrast, an association and a directed statistical model path answer different questions.',target:{route:'context',contextView:'across',left:'EV-P01-establishment',right:'EV-P03-niche-occurrence'}},
 {title:'A finding belongs to its conditions',description:'Inspect an environmental interaction as explicitly labelled educational algebra, never an intervention forecast.',target:{route:'context',contextView:'lab',publication:'P02',interaction:'EV-P02-M4-interaction',z:0,evidence:'EV-P02-M4-interaction'}},
 {title:'Follow the provenance and uncertainty',description:'Inspect both original reporting accounts and their field-specific impact. A source conflict is not an ecological contradiction.',target:{route:'sources',sourceView:'integrity',issue:'D02'}},
];
