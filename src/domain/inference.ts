import type { KnowledgeBase } from '../../schemas/knowledge';
import { scientificPath } from './explore';

export const relationshipGrammar={
 experimental_treatment:{label:'Experimentally investigated treatment contrast',pattern:'none',directed:true,meaning:'Arrow identifies the manipulated treatment contrast and endpoint; it does not isolate jointly changing richness or biomass.'},
 adjusted_association:{label:'Observational association',pattern:'8 5',directed:false,meaning:'Undirected dashed line: adjusted or within-treatment association, not an ecological causal effect.'},
 reported_SEM_path:{label:'Reported directed SEM path',pattern:'none',directed:true,meaning:'Directed statistical model path. Direction is the reported model specification, not intervention identification.'},
 reported_covariance:{label:'Covariance relationship',pattern:'2 5',directed:false,meaning:'Dotted line without arrows: nondirectional covariance specification, not a directed path.'},
 proposed_mechanism:{label:'Author-proposed ecological mechanism',pattern:'12 6',directed:true,meaning:'Dashed arrow: proposed interpretation; the mechanism was not independently measured or experimentally established.'},
 candidate_interpretation:{label:'Candidate scientific interpretation',pattern:'10 3 2 3',directed:false,meaning:'Dash-dot line: explicitly source-linked candidate interpretation, not a new empirical effect.'},
 conceptual_provenance:{label:'Conceptual / provenance relationship',pattern:'1 4',directed:true,meaning:'Fine dotted arrow: scientific representation or provenance only; no ecological causation.'},
} as const;
export type RelationshipKind=keyof typeof relationshipGrammar;
export type InferenceRelationship={id:string;publicationId:string;from:string;to:string;fromLabel:string;toLabel:string;fromDefinition:string;toDefinition:string;kind:RelationshipKind;directed:boolean;modelId:string|null;evidenceId:string|null;estimateId:string|null;sourceIds:string[];limitationIds:string[];origin:string;verification:string;explanation:string;derivedFromIds:string[];ruleId:string};
function node(kb:KnowledgeBase,id:string) {
 const records=Object.values(kb).filter(Array.isArray).flat() as Array<{id?:string;label?:string;text?:string;definition?:string;paraphrase?:string;originalTerminology?:string|object;title?:string;estimand?:string}>;
 const n=records.find(n=>n.id===id);if(!n)throw new Error('Unresolved inference endpoint: '+id);
 return {label:n.label??(typeof n.originalTerminology==='string'?n.originalTerminology:undefined)??n.title??id,definition:n.definition??n.text??n.paraphrase??n.estimand??'Scientific registry entity; inspect its precise source for interpretation.'};
}
export function inferenceRelationships(kb:KnowledgeBase,publicationId:string,evidenceId?:string|null):InferenceRelationship[] {
 const output:InferenceRelationship[]=[];
 const add=(r:Omit<InferenceRelationship,'fromLabel'|'toLabel'|'fromDefinition'|'toDefinition'>)=>{const a=node(kb,r.from),b=node(kb,r.to);output.push({...r,fromLabel:a.label,toLabel:b.label,fromDefinition:a.definition,toDefinition:b.definition});};
 for(const e of kb.evidence.filter(e=>e.publicationId===publicationId&&e.inferentialBasis!=='reported_SEM_path')){
  const p=kb.propositions.find(p=>p.id===e.propositionId),x=kb.measurements.find(m=>m.id===p?.predictorMeasurementId),y=kb.measurements.find(m=>m.id===p?.responseMeasurementId);
  if(!p||!x||!y)throw new Error('Missing proposition for inference relationship.');
  const kind=e.inferentialBasis==='manipulated_experiment'?'experimental_treatment':'adjusted_association';
  add({id:'INFER-'+e.id,publicationId,from:x.conceptId,to:y.conceptId,kind,directed:relationshipGrammar[kind].directed,modelId:p.modelId,evidenceId:e.id,estimateId:e.estimate.value,sourceIds:e.sourceIds,limitationIds:e.limitationIds,origin:e.origin,verification:e.verification,explanation:e.summary+' Inferential basis: '+e.inferentialBasis.replaceAll('_',' ')+'.',derivedFromIds:[e.id,p.id,x.id,y.id],ruleId:'ADAPT-evidence-basis'});
 }
 for(const e of kb.causalEdges.filter(e=>e.publicationId===publicationId)){
  if(e.verification!=='verified')continue;
  add({id:e.id,publicationId,from:e.fromConceptId,to:e.toConceptId,kind:e.semantics,directed:e.directed,modelId:e.modelId,evidenceId:e.evidenceId,estimateId:e.estimateId,sourceIds:e.sourceIds,limitationIds:e.limitationIds,origin:e.origin,verification:e.verification,explanation:e.explanation,derivedFromIds:[e.id],ruleId:'ADAPT-registered-edge'});
 }
 const joint=kb.observations.find(o=>o.id==='OBS-P01-confounding');
 if(publicationId==='P01'&&joint)add({id:'INFER-P01-joint-properties',publicationId,from:'C-native-richness',to:'C-native-biomass',kind:'candidate_interpretation',directed:false,modelId:null,evidenceId:null,estimateId:null,sourceIds:joint.sourceIds,limitationIds:joint.limitationIds,origin:'candidate_ai_assisted',verification:joint.verification,explanation:joint.text+' Independent causal contributions remain unresolved.',derivedFromIds:[joint.id],ruleId:'INTERPRET-joint-properties'});
 const selected=kb.evidence.find(e=>e.id===evidenceId&&e.publicationId===publicationId)??kb.evidence.find(e=>e.publicationId===publicationId);
 if(selected){const path=scientificPath(kb,selected.id);for(const [i,e] of path.edges.entries())add({id:'PROV-'+selected.id+'-'+i,publicationId,from:e.from,to:e.to,kind:'conceptual_provenance',directed:true,modelId:null,evidenceId:selected.id,estimateId:null,sourceIds:path.nodes.find(n=>n.id===e.to)!.sourceIds,limitationIds:[],origin:'candidate_ai_assisted',verification:'verified',explanation:e.relation.replaceAll('_',' ')+': representation/provenance, causal=false.',derivedFromIds:[selected.id,e.from,e.to],ruleId:'ADAPT-Atlas-typed-relationship'});}
 const errors=validateInferenceRelationships(kb,output);if(errors.length)throw new Error(errors.join('; '));return output;
}
export function validateInferenceRelationships(kb:KnowledgeBase,relationships:InferenceRelationship[]) {
 const errors:string[]=[];
 for(const e of relationships){
  if(!relationshipGrammar[e.kind]||e.directed!==relationshipGrammar[e.kind].directed)errors.push(e.id+': invalid direction semantics');
  if(!e.sourceIds.length||!e.sourceIds.every(id=>kb.sourceLocations.some(s=>s.id===id)))errors.push(e.id+': unresolved provenance');
  try{node(kb,e.from);node(kb,e.to);}catch{errors.push(e.id+': unknown endpoint');}
  if(e.estimateId&&!kb.numericFacts.some(n=>n.id===e.estimateId))errors.push(e.id+': unknown estimate');
  if(e.modelId&&!kb.models.some(m=>m.id===e.modelId&&m.publicationId===e.publicationId))errors.push(e.id+': wrong model publication');
  if(e.evidenceId&&!kb.evidence.some(x=>x.id===e.evidenceId&&x.publicationId===e.publicationId))errors.push(e.id+': wrong evidence publication');
  if(!e.derivedFromIds.length||!e.ruleId)errors.push(e.id+': missing derivation record');
 }
 return errors;
}
