import type { ComparisonResult } from '../src/domain/compare';
type Scenario={id:string;label:string;left:string;right:string;expected:{conceptual:ComparisonResult['conceptual'];numerical:ComparisonResult['dimensions']['statisticalEstimand']['status'];rules:string[];phrases:string[]}};
export const scenarios:Scenario[]=[
  {id:'A',label:'Different invasion responses',left:'EV-P02-M3-native-richness',right:'EV-P02-M5-native-richness',expected:{conceptual:'conceptual',numerical:'incompatible',rules:['R-outcome-difference','R-signs'],phrases:['different response constructs','contradiction']}},
  {id:'B',label:'Richness versus performance',left:'EV-P02-M3-native-richness',right:'EV-P02-M3-native-performance',expected:{conceptual:'conceptual',numerical:'incompatible',rules:['R-concept-difference'],phrases:['distinct explanatory concepts']}},
  {id:'C',label:'Main and environmental interaction',left:'EV-P02-M4-native-richness',right:'EV-P02-M4-interaction',expected:{conceptual:'conditional',numerical:'incompatible',rules:['R-interaction'],phrases:['one conditional statistical relationship','not independent']}},
  {id:'D',label:'Manipulation versus performance association',left:'EV-P01-establishment',right:'EV-P02-M2-native-performance',expected:{conceptual:'conceptual',numerical:'incompatible',rules:['R-design','R-concept-difference'],phrases:['different causal estimands','joint properties']}},
  {id:'E',label:'Shared richness across publications',left:'EV-P02-M1-native-richness',right:'EV-P03-native-richness',expected:{conceptual:'conditional',numerical:'incompatible',rules:['R-shared-concept','R-context','R-significance'],phrases:['shared broad concept','does not establish a statistically significant difference']}},
  {id:'F',label:'Richness versus environmental differentiation',left:'EV-P03-native-occurrence',right:'EV-P03-niche-occurrence',expected:{conceptual:'conceptual',numerical:'incompatible',rules:['R-concept-difference'],phrases:['taxonomic count','environmental differentiation','distinct concepts']}},
  {id:'G',label:'Establishment versus historical occurrence',left:'EV-P01-establishment',right:'EV-P03-niche-occurrence',expected:{conceptual:'insufficient',numerical:'incompatible',rules:['R-endpoint'],phrases:['distinct endpoints and denominators','establishment probability']}},
  {id:'H',label:'Tian reporting conflicts',left:'ACCOUNT-D02-A',right:'ACCOUNT-D02-B',expected:{conceptual:'insufficient',numerical:'incompatible',rules:['R-source-conflict','R-field-dispute'],phrases:['source reporting conflict','rather than empirical ecological contradiction']}}
];
// Explanation wording must be scientifically meaningful; this helper does not alter results.
export function assessScenario(s:Scenario,result:ComparisonResult) {
  const checks={conceptual:result.conceptual===s.expected.conceptual,numerical:result.dimensions.statisticalEstimand.status===s.expected.numerical,
    rules:s.expected.rules.every(rule=>result.appliedRuleIds.includes(rule)),
    explanation:s.expected.phrases.every(phrase=>result.explanation.toLowerCase().includes(phrase.toLowerCase())),
    sources:result.sourceLocationIds.length>0,noPooling:result.pooling.allowed===false,noContradictionShortcut:!result.dimensions.directionAndUncertainty.ecologicalContradictionEstablished};
  return {id:s.id,label:s.label,selectedRecordIds:result.selectedRecordIds,expected:s.expected,actual:result,checks,passed:Object.values(checks).every(Boolean)};
}
