import type { KnowledgeBase } from '../../schemas/knowledge';
import { establishmentContract } from './context';

export function reportedNumber(kb:KnowledgeBase,id:string) {
 const n=kb.numericFacts.find(n=>n.id===id);
 if(!n||n.value===null||n.verification!=='verified'||!n.sourceIds.length||!n.sourceIds.every(id=>kb.sourceLocations.some(s=>s.id===id)))throw new Error('Verified source-linked numeric fact required: '+id);
 return {...n,value:n.value};
}
export function experimentalSelection(kb:KnowledgeBase,nutrient:'overall'|'low'|'high') {
 if(!['overall','low','high'].includes(nutrient))throw new Error('Unknown phosphorus selection.');
 const base=establishmentContract(kb),replicates=reportedNumber(kb,'NUM-P01-design-replicates_per_combination');
 const levels=reportedNumber(kb,'NUM-P01-design-phosphorus_levels');
 const rows=base.treatments.map(t=>{
  if(t.total.value!==replicates.value!*levels.value!)throw new Error('Treatment design and aggregate denominator disagree.');
  const total=nutrient==='overall'?t.total.value:replicates.value!;
  let successes=t.successes.value,rule='reported_overall_aggregate',ids=[t.successes.numericFactId,t.total.numericFactId];
  if(nutrient!=='overall'){
   if(t.treatment==='LZ'){
    const low=reportedNumber(kb,'NUM-P01-establishment-LZ_success_by_nutrients.low'),high=reportedNumber(kb,'NUM-P01-establishment-LZ_success_by_nutrients.high');
    if(low.value!+high.value!==successes)throw new Error('Nutrient partitions do not reconcile.');
    const n=nutrient==='low'?low:high;successes=n.value!;ids=[n.id,replicates.id];rule='reported_nutrient_aggregate';
   }else{
    if(successes!==0)throw new Error('Nonzero total cannot determine an unreported nutrient partition.');
    ids.push(replicates.id);rule='zero_total_exhaustive_partition';
   }
  }
  if(successes<0||successes>total)throw new Error('Invalid aggregate.');
  return {treatment:t.treatment,successes,total,rule,numericFactIds:ids,sourceIds:[...new Set(ids.flatMap(id=>reportedNumber(kb,id).sourceIds))]};
 });
 return {...base,rows,nutrient,individualTankObservations:null,origin:'candidate_ai_assisted' as const,
  partitionExplanation:'AZ/IP nutrient-specific zeros follow from zero overall successes and the exhaustive crossed design; denominators use the reported replicates. No individual tank identities are inferred.'};
}

export function interactionPairs(kb:KnowledgeBase) {
 return kb.evidence.filter(e=>e.publicationId==='P02'&&e.coefficientRole==='interaction').map(interaction=>{
  const p=kb.propositions.find(p=>p.id===interaction.propositionId);
  const mains=kb.evidence.filter(e=>interaction.relatedEvidenceIds.includes(e.id)&&e.coefficientRole==='main');
  const main=mains[0],pm=kb.propositions.find(p=>p.id===main?.propositionId);
  if(mains.length!==1||!main||!p||!pm||p.modelId!==pm.modelId||p.predictorMeasurementId!==pm.predictorMeasurementId||p.responseMeasurementId!==pm.responseMeasurementId||!p.moderatorMeasurementId)throw new Error('Unverified main/interaction alignment.');
  const beta=reportedNumber(kb,main.estimate.value??''),gamma=reportedNumber(kb,interaction.estimate.value??'');
  if(beta.disputedBy.length||gamma.disputedBy.length)throw new Error('Disputed coefficients cannot drive algebra.');
  return {id:interaction.id,main,interaction,beta,gamma,proposition:p,model:kb.models.find(m=>m.id===p.modelId)!,predictor:kb.measurements.find(m=>m.id===p.predictorMeasurementId)!,outcome:kb.measurements.find(m=>m.id===p.responseMeasurementId)!,moderator:kb.measurements.find(m=>m.id===p.moderatorMeasurementId)!,sourceIds:[...new Set([...main.sourceIds,...interaction.sourceIds])],origin:'candidate_ai_assisted' as const};
 });
}
export function illustrativeSlope(kb:KnowledgeBase,id:string,z:number) {
 if(!Number.isFinite(z)||Math.abs(z)>1)throw new Error('Use a finite illustrative input between -1 and 1; this is not an observed range.');
 const pair=interactionPairs(kb).find(p=>p.id===id);if(!pair)throw new Error('Unsupported interaction.');
 return {...pair,z,value:pair.beta.value!+pair.gamma.value!*z,kind:'candidate_derived' as const,formula:'beta_main + beta_interaction × z',
  originalModeratorCoding:'unresolved',observedRange:null,intercept:null,fittedOutcome:null,confidenceBand:null,conditionalSignificance:null,interventionForecast:null,
  inputNumericFactIds:[pair.beta.id,pair.gamma.id],explanation:'Educational algebra only. The hypothetical coordinate z is not a real TLI, concentration or water depth. Exact coding, centering, transformation and observed ranges are unresolved. Sign does not establish conditional significance; covariance is unavailable.'};
}
export function fishRegions(kb:KnowledgeBase) {
 return ['global',...new Set(kb.contexts.filter(c=>c.publicationId==='P03'&&c.realm.value).map(c=>c.realm.value!))];
}
export function regionalEvidence(kb:KnowledgeBase,realm:string,outcome:'richness'|'occurrence') {
 if(!fishRegions(kb).includes(realm)||!['richness','occurrence'].includes(outcome))throw new Error('Unsupported fish scope.');
 const model=kb.models.find(m=>m.id===`MOD-P03-${realm}-${outcome}`);if(!model)throw new Error('Missing model specification.');
 const observations=kb.observations.filter(o=>o.id===`OBS-P03-${realm}-${outcome}`);
 const facts=observations.flatMap(o=>o.numericFactIds.map(id=>kb.numericFacts.find(n=>n.id===id)!));
 const importance=facts.filter(n=>n.field.startsWith('relative coefficient importance '));
 if(realm!=='global'&&(importance.length!==3||facts.some(n=>!n||n.value===null||!n.sourceIds.every(id=>kb.sourceLocations.some(s=>s.id===id)))))throw new Error('Incomplete verified realm labels.');
 const records=kb.evidence.filter(e=>kb.propositions.some(p=>p.id===e.propositionId&&p.modelId===model.id));
 return {realm,outcome,model,records,importance,reportedRealmCount:facts.find(n=>n.field==='reported realm basin count')??null,
  predictors:model.predictorMeasurementIds.map(id=>kb.measurements.find(m=>m.id===id)!),adjustments:model.covariateConceptIds.map(id=>kb.concepts.find(c=>c.id===id)!),
  issues:kb.discrepancies.filter(d=>['D02','D03','D04','D08','D09','D10'].includes(d.id)),
  exactCoefficients:null,confidenceEndpoints:null,basinObservations:null,importanceMeaning:'Reported relative coefficient importance; not independent explained variance or statistical significance.'};
}

export type ContextRole='Measured context'|'Experimentally manipulated'|'Adjusted covariate'|'Environmental moderator'|'Unmeasured mechanism'|'Unresolved context'|'Not applicable';
export function crossStudyContext(kb:KnowledgeBase,publicationId:string) {
 const contexts=kb.contexts.filter(c=>c.publicationId===publicationId),measurements=kb.measurements.filter(m=>m.publicationId===publicationId),models=kb.models.filter(m=>m.publicationId===publicationId);
 if(!contexts.length)throw new Error('Unknown context publication.');
 const unique=(s:Array<string|null>)=>[...new Set(s.filter((s):s is string=>s!==null))].join('; ');
 const sourceIds=[...new Set(contexts.flatMap(c=>c.sourceIds))];
 const simple=(label:string,value:string,role:ContextRole='Measured context',sources=sourceIds)=>({label,value,role,sourceIds:sources});
 const variable=(label:string,concepts:string[])=>{const ms=measurements.filter(m=>concepts.includes(m.conceptId));return simple(label,ms.length?unique(ms.map(m=>m.originalTerminology+': '+m.definition)):'No direct measurement is registered; this does not establish ecological absence.',ms.length?(ms.some(m=>m.statisticalRole==='treatment')?'Experimentally manipulated':ms.some(m=>m.statisticalRole==='moderator')?'Environmental moderator':'Adjusted covariate'):'Unresolved context',ms.length?[...new Set(ms.flatMap(m=>m.sourceIds))]:sourceIds);};
 return {publicationId,contexts,models,rows:[simple('Organism group',unique(contexts.map(c=>c.organism.value??c.organism.missingReason))),simple('Habitat',unique(contexts.map(c=>c.ecosystem))),simple('Observation unit',unique(measurements.map(m=>m.observationUnit.value??m.observationUnit.missingReason))),simple('Spatial scale',unique(contexts.map(c=>c.spatialScale.value??c.spatialScale.missingReason))),simple('Temporal scope',unique(contexts.map(c=>c.temporalScope.value??c.temporalScope.missingReason))),simple('Geography',unique(contexts.map(c=>c.label))),simple('Manipulation',unique(measurements.filter(m=>m.statisticalRole==='treatment').map(m=>m.originalTerminology))||'No experimental treatment in this design.',contexts.some(c=>c.design==='manipulated_experiment')?'Experimentally manipulated':'Not applicable'),variable('Nutrient conditions',['C-nutrient-supply','C-TLI']),variable('Water depth',['C-water-depth']),variable('Human pressure',['C-HFI']),simple('Geographical adjustment',unique(models.flatMap(m=>m.covariateConceptIds.map(id=>kb.concepts.find(c=>c.id===id)?.label??id)))||'No geographical covariate is registered.',models.some(m=>m.covariateConceptIds.length)?'Adjusted covariate':'Not applicable'),simple('Competition mechanism','An unmeasured mechanism is not an absent ecological process.','Unmeasured mechanism'),simple('Invasion outcome',unique(measurements.filter(m=>m.statisticalRole==='response').map(m=>m.definition))),simple('Analytical population',unique(contexts.map(c=>c.populationDescription))+'; model-specific fitted counts retain their separate missing reasons.')]};
}
