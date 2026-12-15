import type { KnowledgeBase, EvidenceRecord } from '../../schemas/knowledge';

export type ExplorationFilters = { publication: string; predictor: string; outcome: string; design: string; stance: string; assessment: string };
export const emptyFilters: ExplorationFilters = { publication:'all', predictor:'all', outcome:'all', design:'all', stance:'all', assessment:'all' };
export function filterEvidence(kb:KnowledgeBase, filters:Partial<ExplorationFilters>={}) {
 const f={...emptyFilters,...filters};
 return kb.evidence.filter(e=>{
  const p=kb.propositions.find(p=>p.id===e.propositionId),x=kb.measurements.find(m=>m.id===p?.predictorMeasurementId),y=kb.measurements.find(m=>m.id===p?.responseMeasurementId),c=kb.contexts.find(c=>c.id===p?.contextId);
  if(!p||!x||!y||!c)return false;
  return (f.publication==='all'||e.publicationId===f.publication)&&(f.predictor==='all'||x.conceptId===f.predictor)&&(f.outcome==='all'||y.conceptId===f.outcome)&&(f.design==='all'||c.design===f.design)&&(f.stance==='all'||e.hypothesisStance===f.stance)&&
   (f.assessment==='all'||e.significance===(f.assessment==='significant'?'reported_significant':f.assessment==='non-significant'?'reported_non_significant':f.assessment));
 });
}
export type PathNode = { id:string; kind:'hypothesis'|'formulation'|'publication'|'concept'|'measurement'|'outcome'|'context'|'model'|'evidence'|'source'; label:string; description:string; sourceIds:string[] };
export type PathEdge = {from:string;to:string;relation:string;semantics:'representation_or_provenance';causal:false};
export function scientificPath(kb:KnowledgeBase,evidenceId:string):{supported:boolean;nodes:PathNode[];edges:PathEdge[];reason:string|null} {
 const e=kb.evidence.find(e=>e.id===evidenceId),p=kb.propositions.find(p=>p.id===e?.propositionId);
 if(!e||!p)return {supported:false,nodes:[],edges:[],reason:'Select an empirical evidence record; a reporting account is not an ecological pathway.'};
 const f=kb.formulations.find(f=>f.id===p.formulationId),h=kb.hypotheses.find(h=>h.id===f?.parentId),publication=kb.publications.find(x=>x.id===e.publicationId),x=kb.measurements.find(m=>m.id===p.predictorMeasurementId),y=kb.measurements.find(m=>m.id===p.responseMeasurementId),c=kb.contexts.find(c=>c.id===p.contextId),m=kb.models.find(m=>m.id===p.modelId),concept=kb.concepts.find(v=>v.id===x?.conceptId);
 if(!f||!h||!publication||!x||!y||!c||!m||!concept)return {supported:false,nodes:[],edges:[],reason:'A required typed scientific relationship is unresolved.'};
 const nodes:PathNode[]=[
  {id:h.id,kind:'hypothesis',label:h.label,description:h.definitionParaphrase,sourceIds:h.sourceIds},
  {id:f.id,kind:'formulation',label:'Study-specific formulation',description:f.text,sourceIds:f.sourceIds},
  {id:publication.id,kind:'publication',label:publication.title,description:`${publication.journal}, ${publication.year}; DOI ${publication.doi}`,sourceIds:e.sourceIds},
  {id:concept.id,kind:'concept',label:concept.label,description:concept.definition,sourceIds:concept.sourceIds},
  {id:x.id,kind:'measurement',label:x.originalTerminology,description:x.definition,sourceIds:x.sourceIds},
  {id:y.id,kind:'outcome',label:y.originalTerminology,description:y.definition,sourceIds:y.sourceIds},
  {id:c.id,kind:'context',label:c.label,description:`${c.populationDescription}. ${c.observationStructure}.`,sourceIds:c.sourceIds},
  {id:m.id,kind:'model',label:m.label,description:m.estimand,sourceIds:m.sourceIds},
  {id:e.id,kind:'evidence',label:'Reported evidence',description:e.summary,sourceIds:e.sourceIds},
  ...e.sourceIds.map(id=>kb.sourceLocations.find(s=>s.id===id)).filter(s=>!!s).map(s=>({id:s.id,kind:'source' as const,label:[s.table&&'Table '+s.table,s.figure&&'Figure '+s.figure,s.printedPage&&'p. '+s.printedPage].filter(Boolean).join(' · ')||s.section||'Source location',description:s.paraphrase,sourceIds:[s.id]})),
 ];
 const edge=(from:string,to:string,relation:string):PathEdge=>({from,to,relation,semantics:'representation_or_provenance',causal:false});
 const edges=[edge(h.id,f.id,'formulated_as'),edge(f.id,publication.id,'documented_in'),edge(f.id,concept.id,'specifies_predictor'),edge(concept.id,x.id,'operationalized_by'),edge(x.id,y.id,'paired_with_outcome'),edge(y.id,c.id,'observed_in'),edge(c.id,m.id,'analysed_with'),edge(m.id,e.id,'reports'),...e.sourceIds.filter(id=>nodes.some(n=>n.id===id)).map(id=>edge(e.id,id,'located_at'))];
 return {supported:true,nodes,edges,reason:null};
}

export const coverageLabels={investigated:'Explicitly investigated',manipulated:'Manipulated treatment',joint:'Jointly affected or measured',component:'Component of a composite',contextual:'Contextual or methodological',not_measured:'Not measured in reviewed records',unresolved:'Unresolved'} as const;
export type CoverageKind=keyof typeof coverageLabels;
// Reviewed representation rule, not a new empirical finding. The accepted source
// explicitly records jointly changed richness/biomass and prohibits isolated effects.
export const jointMeasurementRule={id:'COV-joint-treatment-properties',measurementIds:['ME-P01-richness','ME-P01-biomass'],observationId:'OBS-P01-confounding',relation:'jointly_affected_or_measured'} as const;
export const compositionMethodRule={id:'COV-composition-PCA',conceptId:'C-community-composition',publicationId:'P01',observationId:'OBS-P01-pca',relation:'documented_by_method'} as const;
export function conceptCoverage(kb:KnowledgeBase,conceptId:string,publicationId:string) {
 const concept=kb.concepts.find(c=>c.id===conceptId),pub=kb.publications.find(p=>p.id===publicationId);
 const measurements=kb.measurements.filter(m=>m.conceptId===conceptId&&m.publicationId===publicationId);
 const direct=kb.evidence.filter(e=>e.publicationId===publicationId&&kb.propositions.some(p=>p.id===e.propositionId&&measurements.some(m=>[p.predictorMeasurementId,p.responseMeasurementId,p.moderatorMeasurementId].includes(m.id))));
 const composites=kb.measurements.filter(m=>m.publicationId===publicationId&&m.componentIds.some(id=>measurements.some(v=>v.id===id)));
 const compositeEvidence=kb.evidence.filter(e=>kb.propositions.some(p=>p.id===e.propositionId&&composites.some(m=>[p.predictorMeasurementId,p.moderatorMeasurementId].includes(m.id))));
 const contextualSources=(concept?.sourceIds??[]).filter(id=>kb.sourceLocations.some(s=>s.id===id&&s.publicationId===publicationId));
 const joint=measurements.some(m=>jointMeasurementRule.measurementIds.some(id=>id===m.id));
 const jointObservation=joint?kb.observations.find(o=>o.id===jointMeasurementRule.observationId):null;
 const composition=conceptId===compositionMethodRule.conceptId&&publicationId===compositionMethodRule.publicationId;
 const compositionObservation=composition?kb.observations.find(o=>o.id===compositionMethodRule.observationId):null;
 const jointEvidence=joint&&jointObservation?kb.evidence.filter(e=>e.publicationId===publicationId&&kb.propositions.some(p=>p.id===e.propositionId&&kb.measurements.some(m=>m.id===p.predictorMeasurementId&&m.statisticalRole==='treatment'))):[];
 const kinds:CoverageKind[]=[];
 if(!concept||!pub||measurements.length>0&&measurements.every(m=>['unresolved','unsupported'].includes(m.verification)))kinds.push('unresolved');
 else if(joint&&!jointObservation||composition&&!compositionObservation)kinds.push('unresolved');
 else {
  if(measurements.some(m=>m.statisticalRole==='treatment'))kinds.push('manipulated');
  if(joint&&jointObservation)kinds.push('joint');
  if(composites.length)kinds.push('component');
  if(direct.length&&!kinds.includes('manipulated'))kinds.push('investigated');
  if(!measurements.length&&!composition)kinds.push('not_measured');
  if(contextualSources.length&&(!direct.length&&!composites.length&&!joint))kinds.push('contextual');
  if(!kinds.length)kinds.push('contextual');
 }
 const related=[...new Map([...direct,...compositeEvidence,...jointEvidence].map(e=>[e.id,e])).values()];
 const sourceIds=[...new Set([...measurements.flatMap(m=>m.sourceIds),...composites.flatMap(m=>m.sourceIds),...contextualSources,...(jointObservation?.sourceIds??[]),...(compositionObservation?.sourceIds??[])])];
 return {conceptId,publicationId,kinds,measurements,composites,directEvidenceIds:direct.map(e=>e.id),relatedEvidenceIds:related.map(e=>e.id),sourceIds,
  limitationIds:[...new Set([...measurements.flatMap(m=>m.limitationIds),...composites.flatMap(m=>m.limitationIds),...(jointObservation?.limitationIds??[])])],
  explanation:kinds.includes('unresolved')?'Required measurement verification or reviewed relationship is unresolved.':composition?'Community composition is documented through the source-linked PCA method. No separate operational measure or independently manipulated composition effect is registered.':joint?'Richness and biomass changed jointly with treatment; related treatment evidence does not isolate a richness or biomass intervention.':composites.length?'These measurements contribute to a composite. Related performance coefficients are not isolated component effects.':!measurements.length?'No direct study-specific measurement of this concept is registered in the reviewed corpus. Contextual discussion does not create neutral empirical evidence.':'Classification is derived from the registered measurement role and its links to empirical propositions.',
  empiricalStance:null,ruleIds:[...(joint?[jointMeasurementRule.id]:[]),...(composition?[compositionMethodRule.id]:[])],
 };
}

export function studyOverview(kb:KnowledgeBase,publicationId:string) {
 const publication=kb.publications.find(p=>p.id===publicationId);if(!publication)return null;
 const evidence=kb.evidence.filter(e=>e.publicationId===publicationId),measurements=kb.measurements.filter(m=>m.publicationId===publicationId),contexts=kb.contexts.filter(c=>c.publicationId===publicationId),models=kb.models.filter(m=>m.publicationId===publicationId);
 const conceptIds=[...new Set(measurements.filter(m=>['explanatory','treatment'].includes(m.statisticalRole)).map(m=>m.conceptId))];
 return {publication,evidence,measurements,contexts,models,formulations:kb.formulations.filter(f=>f.publicationId===publicationId),concepts:kb.concepts.filter(c=>conceptIds.includes(c.id)),
  outcomes:measurements.filter(m=>m.statisticalRole==='response'),observationUnits:[...new Set(measurements.map(m=>m.observationUnit.value).filter(x=>x!==null))],
  populations:[...new Set(contexts.map(c=>c.populationDescription))],fittedSamples:models.map(m=>({modelId:m.id,label:m.label,...m.fittedN})),
  limitationIds:[...new Set(evidence.flatMap(e=>e.limitationIds))],sourceIds:[...new Set([...contexts.flatMap(c=>c.sourceIds),...evidence.flatMap(e=>e.sourceIds)])],
  researchContrast:measurements.some(m=>jointMeasurementRule.measurementIds.some(id=>id===m.id))?'Experimental community treatments change joint resident properties; richness and biomass are not independently isolated.':measurements.some(m=>m.componentIds.length>0)?'Native richness and composite plant performance are distinct constructs; outcomes and environmental interactions change the scientific question.':conceptIds.includes('C-niche-differentiation')?'Global and regional observational evidence separates taxonomic richness from environmental, functional and phylogenetic differentiation.':'Inspect the study-specific formulations and registered measurements.',
  // No whole-publication verdict or common numerical effect is defined.
  universalStance:null,pooledEffect:null,
 };
}
