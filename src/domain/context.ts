import type { KnowledgeBase } from '../../schemas/knowledge';

export function establishmentContract(kb: KnowledgeBase) {
  const demo=kb.demonstrations.find(d=>d.id==='DEMO-P01');
  if(!demo)throw new Error('Observed establishment contract unavailable.');
  const get=(id:string)=>{const fact=kb.numericFacts.find(n=>n.id===id);if(!fact||fact.value===null)throw new Error('Missing reported aggregate '+id);return {value:fact.value,numericFactId:id,sourceLocationIds:fact.sourceIds};};
  return {kind:'observed_aggregates' as const,
    treatments:['LZ','AZ','IP'].map(t=>({treatment:t,successes:get('NUM-P01-establishment-'+t+'.success'),total:get('NUM-P01-establishment-'+t+'.total')})),
    definition:kb.measurements.find(m=>m.id==='ME-P01-establishment')!,
    totalTanks:get('NUM-P01-design-mesocosms'),replicatesPerCombination:get('NUM-P01-design-replicates_per_combination'),
    nutrientLevels:get('NUM-P01-design-phosphorus_levels'),constraints:demo.constraints,
    individualTankObservations:null,sourceLocationIds:demo.sourceIds};
}

export function conditionalSlope(kb: KnowledgeBase,demoId:string,standardizedEnvironment:number,
  options: {purpose?:'algebraic_example';confidenceBand?:false}={}) {
  if(!Number.isFinite(standardizedEnvironment))throw new Error('Environmental algebra input must be finite.');
  if(options.purpose&&options.purpose!=='algebraic_example')throw new Error('Ecological intervention forecasts are unsupported.');
  if(options.confidenceBand)throw new Error('Confidence bands require covariance and a verified complete model specification.');
  const demo=kb.demonstrations.find(d=>d.id===demoId&&d.kind==='conditional_algebra');
  if(!demo)throw new Error('No verified conditional-algebra contract for '+demoId);
  const main=kb.evidence.find(e=>e.id===demo.mainEvidenceId),interaction=kb.evidence.find(e=>e.id===demo.interactionEvidenceId);
  const pm=kb.propositions.find(p=>p.id===main?.propositionId),pi=kb.propositions.find(p=>p.id===interaction?.propositionId);
  if(!main||!interaction||!pm||!pi||main.coefficientRole!=='main'||interaction.coefficientRole!=='interaction'||pm.modelId!==pi.modelId||!interaction.relatedEvidenceIds.includes(main.id)||!pi.moderatorMeasurementId)
    throw new Error('Main and interaction must be verified related components of the same model.');
  const beta=kb.numericFacts.find(n=>n.id===main.estimate.value),gamma=kb.numericFacts.find(n=>n.id===interaction.estimate.value);
  if(!beta||!gamma||beta.value===null||gamma.value===null||beta.disputedBy.length||gamma.disputedBy.length)throw new Error('Unresolved coefficients cannot drive conditional algebra.');
  return {kind:'candidate_derived' as const,label:'Candidate-derived algebraic illustration; not an ecological intervention forecast',
    value:beta.value+gamma.value*standardizedEnvironment,formula:'beta_main + beta_interaction * standardized_environment',
    inputNumericFactIds:[beta.id,gamma.id],hypotheticalInput:{value:standardizedEnvironment,role:'hypothetical_standardized_environment' as const},
    assumptions:['Use the reported model-scale coefficients.','Other modeled context is at its reference; complete formula remains unresolved.','No ecological threshold or absolute biomass prediction is inferred.'],
    sourceLocationIds:[...new Set([...demo.sourceIds,...beta.sourceIds,...gamma.sourceIds])].sort(),
    confidenceBand:null,interventionForecast:null,validatedPredictionSurface:false as const,constraints:demo.constraints};
}

export function tianContextContract(kb:KnowledgeBase) {
  return {globalModels:kb.models.filter(m=>m.publicationId==='P03'&&m.id.startsWith('MOD-P03-global-')),
    regionalModels:kb.models.filter(m=>m.publicationId==='P03'&&!m.id.includes('global')&&!m.id.includes('SEM')),
    regionalLabels:kb.observations.filter(o=>o.id.startsWith('OBS-P03-')&&o.numericFactIds.some(id=>id.includes('-reported-n'))),
    causalEdges:kb.causalEdges.filter(e=>e.publicationId==='P03'),
    constraints:['Global and regional adjustment sets differ.','Coefficient importance is not variance explained.','Exact GLMM coefficients remain null; no basin-level values are fabricated.'],
    basinValues:null};
}
