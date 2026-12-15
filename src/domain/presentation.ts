import type { KnowledgeBase } from '../../schemas/knowledge';
import type { ComparisonResult } from './compare';
export const comparabilityLabels = {direct:'Directly comparable',conditional:'Conditionally comparable',conceptual:'Conceptually related',insufficient:'Insufficiently comparable'} as const;
export const measurementLabels = {equivalent:'Equivalent measurements',different_operationalization:'Different operationalizations of a shared concept',distinct_constructs:'Non-equivalent, distinct constructs',unknown:'Measurement equivalence unresolved'} as const;
/** Deterministic progressive disclosure. Complete engine trace is retained verbatim. */
export function presentComparison(kb:KnowledgeBase, r:ComparisonResult) {
  const d=r.dimensions, samePredictor=d.explanatoryConcepts.relationship==='same_concept', sameOutcome=d.responseConcepts.relationship==='same_concept';
  const identity=r.selectedRecordIds[0]===r.selectedRecordIds[1], interaction=r.appliedRuleIds.includes('R-interaction');
  const primary=identity?'One record, viewed twice.':r.inputKind==='source_accounts'?'A source reporting conflict, not an ecological contradiction.':
    !r.supported?'These records cannot support an empirical comparison.':interaction?'One model. A relationship that depends on context.':
    r.appliedRuleIds.includes('R-endpoint')?'Different invasion endpoints. No probability conversion.':samePredictor&&!sameOutcome?'Same predictor. Different invasion outcome.':
    !samePredictor&&sameOutcome?'Same outcome. Different explanatory constructs.':samePredictor&&sameOutcome?'Shared concepts. Different scientific settings.':'Related hypothesis. Different scientific questions.';
  const reasons:string[]=[];
  if(identity) reasons.push('Selecting a record twice establishes identity, not independent replication.');
  else if(r.inputKind==='source_accounts') reasons.push(r.explanations.find(x=>x.ruleId==='R-source-conflict')?.text??'Inspect both original reporting accounts.');
  else {
    if(!samePredictor)reasons.push(measurementLabels[d.measurementEquivalence.explanatory]+'.');
    if(!sameOutcome)reasons.push('The response constructs differ; their coefficients describe different outcomes.');
    if(interaction)reasons.push('The main and interaction terms are dependent components of one conditional relationship.');
    if(r.appliedRuleIds.includes('R-signs'))reasons.push('Opposite coefficient directions do not establish direct scientific contradiction.');
    if(d.ecologicalContext.studyLevel==='different_studies')reasons.push('Taxonomic scope, ecological setting and observation structure must be considered across studies.');
    if(d.ecologicalContext.studyLevel==='same_study'&&!d.ecologicalContext.modelSpecific.sameModel)reasons.push('The study is shared; model-specific response scopes differ and identical analytical samples are not established.');
    if(d.researchDesign.status==='different')reasons.push('The research designs address different inferential questions.');
  }
  const qualifications=[d.statisticalEstimand.reason,...r.causalLimitations];
  const issues=r.relevantDiscrepancyIds.map(id=>({id,kind:r.relevantNumericalDisputeIds.includes(id)?'Used numerical value disputed':'Methodological qualification',text:kb.discrepancies.find(x=>x.id===id)?.applicationImpact??id}));
  return {primary,reasons:[...new Set(reasons)],classification:comparabilityLabels[r.conceptual],qualifications,issues,trace:r.explanations};
}
