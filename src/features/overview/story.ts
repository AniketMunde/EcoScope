import { knowledge as kb } from '../../data/knowledge';
import { experimentalSelection } from '../../domain/advanced-context';
import type { AppState } from '../../app/state';

// Presentation references only. Every reported number remains in the accepted registry.
export const featuredEvidenceIds=['EV-P01-establishment','EV-P02-M3-native-richness','EV-P02-M5-native-richness','EV-P02-M3-native-performance','EV-P03-native-occurrence','EV-P03-niche-occurrence','EV-P02-M4-native-richness','EV-P02-M4-interaction'] as const;
export function storySource(id:string) {
 const e=kb.evidence.find(e=>e.id===id);
 if(!e)throw new Error('Unknown story evidence: '+id);
 return e.sourceIds.find(id=>id.endsWith('primary'))??e.sourceIds[0]!;
}
export function storyExperiment(){return experimentalSelection(kb,'overall');}
export const storyDestinations:Record<string,Partial<AppState>>={
 experiment:{route:'context',publication:'P01',contextView:'lab',evidence:'EV-P01-establishment',expMode:'evidence',nutrient:'overall'},
 outcomes:{route:'compare',compareView:'pair',left:'EV-P02-M3-native-richness',right:'EV-P02-M5-native-richness'},
 performance:{route:'compare',compareView:'pair',left:'EV-P02-M3-native-richness',right:'EV-P02-M3-native-performance'},
 niche:{route:'compare',compareView:'pair',left:'EV-P03-native-occurrence',right:'EV-P03-niche-occurrence'},
 environment:{route:'context',contextView:'lab',publication:'P02',interaction:'EV-P02-M4-interaction',evidence:'EV-P02-M4-interaction',z:0},
 across:{route:'context',contextView:'across'},
};
export const synthesisClaims=[
 {title:'Different outcomes change the test.',text:'Establishment in an experiment, exotic biomass, species richness and historical occurrence describe different aspects of invasion.',ids:['EV-P01-establishment','EV-P02-M3-native-richness','EV-P02-M5-native-richness','EV-P03-native-occurrence'],destination:'outcomes'},
 {title:'Different concepts change the question.',text:'Species count, community performance and environmental niche differentiation are distinct explanatory ideas, not interchangeable units.',ids:['EV-P02-M3-native-richness','EV-P02-M3-native-performance','EV-P03-niche-occurrence'],destination:'performance'},
 {title:'Context sets the inferential boundary.',text:'A manipulated community, an environmental interaction and a global association support different interpretations. Their effects cannot automatically be pooled.',ids:['EV-P01-establishment','EV-P02-M4-interaction','EV-P03-niche-occurrence'],destination:'across'},
];
