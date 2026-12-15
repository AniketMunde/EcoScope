import type { KnowledgeBase, EvidenceRecord, MeasurementRecord, SemanticRelation, MeasurementAssessment } from '../../schemas/knowledge';
import type { z } from 'zod';

export type Comparability = 'direct'|'conditional'|'conceptual'|'insufficient';
export type NumericalCompatibility = 'compatible'|'compatible_after_defined_transform'|'incompatible'|'unknown';
type SemanticAssessment = { relationship: SemanticRelation; fromConceptId: string|null; toConceptId: string|null; appliesFrom: 'left'|'right'|'both'|'unknown'; registryId: string|null; constraint: string|null };
type Difference = { field: string; left: string|null; right: string|null };
export type ComparisonResult = {
  selectedRecordIds: [string,string]; supported: boolean; inputKind: 'empirical_pair'|'source_accounts'|'non_empirical'|'unsupported';
  conceptual: Comparability;
  dimensions: {
    explanatoryConcepts: SemanticAssessment; responseConcepts: SemanticAssessment;
    measurementEquivalence: { explanatory: z.infer<typeof MeasurementAssessment>; response: z.infer<typeof MeasurementAssessment> };
    ecologicalContext: { status: 'same'|'conditional'|'unknown'; differences: Difference[];
      studyLevel: 'same_study'|'different_studies'|'unknown';
      modelSpecific: { sameModel: boolean; analyticalSample: 'same_record'|'not_established'; leftFittedN: number|null; rightFittedN: number|null; leftResponseScope: string|null; rightResponseScope: string|null };
    };
    researchDesign: { status: 'same'|'different'|'unknown'; left: string|null; right: string|null };
    statisticalEstimand: { status: NumericalCompatibility; definedTransformId: string|null; reason: string };
    directionAndUncertainty: { leftDirection: string|null; rightDirection: string|null; leftSignificance: string|null; rightSignificance: string|null; ecologicalContradictionEstablished: false; independentReplicationEstablished: false };
    causalInterpretation: { leftClass: string|null; rightClass: string|null; interventionEffectIdentified: false; limitations: string[] };
  };
  relevantDifferences: Difference[]; appliedRuleIds: string[];
  explanations: Array<{ruleId:string;text:string;sourceLocationIds:string[]}>;
  explanation: string; statisticalLimitations: string[]; causalLimitations: string[]; sourceLocationIds: string[];
  missingInformation: string[]; relevantDiscrepancyIds: string[]; relevantMethodologicalIssueIds: string[]; relevantNumericalDisputeIds: string[]; hasRelevantDisputedSourceValue: boolean;
  pooling: { allowed: false; reason: string };
};
const unique = (xs: string[]) => [...new Set(xs)].sort();
const unknownSemantic = (): SemanticAssessment => ({relationship:'unknown',fromConceptId:null,toConceptId:null,appliesFrom:'unknown',registryId:null,constraint:null});

export function semanticRelationship(kb: KnowledgeBase, left: string, right: string): SemanticAssessment {
  if (!kb.concepts.some(c=>c.id===left)||!kb.concepts.some(c=>c.id===right)) return unknownSemantic();
  if (left===right) return {relationship:'same_concept',fromConceptId:left,toConceptId:right,appliesFrom:'both',registryId:null,constraint:null};
  const relation=kb.semanticRelationships.find(r=>(r.fromConceptId===left&&r.toConceptId===right)||(r.toConceptId===left&&r.fromConceptId===right));
  if (!relation) return {...unknownSemantic(),fromConceptId:left,toConceptId:right};
  return {relationship:relation.relation,fromConceptId:relation.fromConceptId,toConceptId:relation.toConceptId,
    appliesFrom:relation.directional ? relation.fromConceptId===left?'left':'right' : 'both',registryId:relation.id,constraint:relation.constraint};
}
function equivalence(a: MeasurementRecord,b: MeasurementRecord): z.infer<typeof MeasurementAssessment> {
  if(a.conceptId!==b.conceptId) return 'distinct_constructs';
  const keys=['definitionKey','protocolKey','transformationKey','standardizationKey','aggregationKey','unitKey'] as const;
  if (keys.some(key=>a.comparability[key]===null||b.comparability[key]===null)) return 'unknown';
  return keys.every(key=>a.comparability[key]===b.comparability[key])?'equivalent':'different_operationalization';
}
function base(left:string,right:string): ComparisonResult {
  return {selectedRecordIds:[left,right],supported:false,inputKind:'unsupported',conceptual:'insufficient',
    dimensions:{explanatoryConcepts:unknownSemantic(),responseConcepts:unknownSemantic(),measurementEquivalence:{explanatory:'unknown',response:'unknown'},
      ecologicalContext:{status:'unknown',differences:[],studyLevel:'unknown',modelSpecific:{sameModel:false,analyticalSample:'not_established',leftFittedN:null,rightFittedN:null,leftResponseScope:null,rightResponseScope:null}},researchDesign:{status:'unknown',left:null,right:null},
      statisticalEstimand:{status:'unknown',definedTransformId:null,reason:'Insufficient supported empirical inputs.'},
      directionAndUncertainty:{leftDirection:null,rightDirection:null,leftSignificance:null,rightSignificance:null,ecologicalContradictionEstablished:false,independentReplicationEstablished:false},
      causalInterpretation:{leftClass:null,rightClass:null,interventionEffectIdentified:false,limitations:[]}},
    relevantDifferences:[],appliedRuleIds:[],explanations:[],explanation:'',statisticalLimitations:[],causalLimitations:[],sourceLocationIds:[],missingInformation:[],
    relevantDiscrepancyIds:[],relevantMethodologicalIssueIds:[],relevantNumericalDisputeIds:[],hasRelevantDisputedSourceValue:false,pooling:{allowed:false,reason:'No automatic pooling; compatibility is not authorization to combine estimates.'}};
}

/** Pure, deterministic and frontend-independent. Registry IDs, never label similarity. */
export function compare(kb: KnowledgeBase,leftId:string,rightId:string): ComparisonResult {
  const result=base(leftId,rightId);
  const applied=new Set<string>(); const custom: Record<string,string>={};
  const add=(id:string,message?:string) => {applied.add(id);if(message)custom[id]=message;};
  const finish=(): ComparisonResult => {
    add('R-no-pooling');
    result.appliedRuleIds=[...applied].sort(); result.sourceLocationIds=unique(result.sourceLocationIds);
    result.missingInformation=unique(result.missingInformation);
    result.relevantNumericalDisputeIds=unique(result.relevantNumericalDisputeIds);
    result.relevantMethodologicalIssueIds=unique(result.relevantMethodologicalIssueIds);
    result.relevantDiscrepancyIds=unique([...result.relevantDiscrepancyIds,...result.relevantNumericalDisputeIds,...result.relevantMethodologicalIssueIds]);
    result.sourceLocationIds=unique([...result.sourceLocationIds,...result.relevantDiscrepancyIds.flatMap(id=>{
      const d=kb.discrepancies.find(d=>d.id===id);return d?[...d.sourceA.sourceIds,...d.sourceB.sourceIds]:[];
    })]);
    result.hasRelevantDisputedSourceValue=result.relevantNumericalDisputeIds.length>0;
    result.statisticalLimitations=unique(result.statisticalLimitations); result.causalLimitations=unique(result.causalLimitations);
    result.dimensions.causalInterpretation.limitations=result.causalLimitations;
    result.explanations=result.appliedRuleIds.map(id=>({ruleId:id,text:custom[id]??kb.comparisonRules.find(r=>r.id===id)?.explanationTemplate??'Unregistered rule.',sourceLocationIds:result.sourceLocationIds}));
    result.explanation=result.explanations.map(x=>x.text).join(' ');
    return result;
  };
  const a=kb.evidence.find(e=>e.id===leftId),b=kb.evidence.find(e=>e.id===rightId);
  const oa=kb.observations.find(o=>o.id===leftId),ob=kb.observations.find(o=>o.id===rightId);
  if (oa?.kind==='source_account'&&ob?.kind==='source_account'&&oa.discrepancyId===ob.discrepancyId&&oa.discrepancyId) {
    const d=kb.discrepancies.find(d=>d.id===oa.discrepancyId)!;
    result.supported=true;result.inputKind='source_accounts';result.relevantDiscrepancyIds=[d.id];result.sourceLocationIds=[...oa.sourceIds,...ob.sourceIds];
    if(d.sourceA.numericFactIds.length||d.sourceB.numericFactIds.length)result.relevantNumericalDisputeIds.push(d.id);
    else result.relevantMethodologicalIssueIds.push(d.id);
    result.dimensions.statisticalEstimand={status:'incompatible',definedTransformId:null,reason:'Disputed reporting accounts are not independent ecological estimates.'};
    result.dimensions.causalInterpretation={leftClass:'source_reporting',rightClass:'source_reporting',interventionEffectIdentified:false,limitations:[]};
    if(leftId===rightId) {
      result.conceptual='direct';result.dimensions.statisticalEstimand.status='unknown';
      result.dimensions.statisticalEstimand.reason='The same account is selected twice; intended disputed value is not resolved.';
      add('R-identity','The same source account is selected twice; this is not an independent reporting comparison or replication.');
      add('R-field-dispute');return finish();
    }
    add('R-source-conflict',`${d.id}: source reporting conflict rather than empirical ecological contradiction. ${d.applicationImpact}`);
    add('R-field-dispute');return finish();
  }
  if (!a||!b) {
    const ea=kb.causalEdges.find(e=>e.id===leftId),eb=kb.causalEdges.find(e=>e.id===rightId);
    result.inputKind=ea||eb?'non_empirical':'unsupported';
    result.sourceLocationIds=[...(a?.sourceIds??oa?.sourceIds??ea?.sourceIds??[]),...(b?.sourceIds??ob?.sourceIds??eb?.sourceIds??[])];
    result.dimensions.causalInterpretation={leftClass:a?.inferentialBasis??ea?.semantics??null,rightClass:b?.inferentialBasis??eb?.semantics??null,interventionEffectIdentified:false,limitations:[]};
    if (ea||eb) {add('R-SEM');result.causalLimitations.push('Covariance and proposed mechanisms are not independent empirical treatment effects.');}
    add('R-unsupported');result.missingInformation.push('A supported empirical evidence pair or two accounts of one discrepancy are required.');return finish();
  }
  result.supported=true;result.inputKind='empirical_pair';
  const pa=kb.propositions.find(p=>p.id===a.propositionId),pb=kb.propositions.find(p=>p.id===b.propositionId);
  if (!pa||!pb) {result.supported=false;add('R-unsupported');result.missingInformation.push('Unresolved proposition reference.');return finish();}
  const xa=kb.measurements.find(m=>m.id===pa.predictorMeasurementId),xb=kb.measurements.find(m=>m.id===pb.predictorMeasurementId);
  const ya=kb.measurements.find(m=>m.id===pa.responseMeasurementId),yb=kb.measurements.find(m=>m.id===pb.responseMeasurementId);
  const ca=kb.contexts.find(c=>c.id===pa.contextId),cb=kb.contexts.find(c=>c.id===pb.contextId);
  const ma=kb.models.find(m=>m.id===pa.modelId),mb=kb.models.find(m=>m.id===pb.modelId);
  if (!xa||!xb||!ya||!yb||!ca||!cb||!ma||!mb) {result.supported=false;add('R-unsupported');result.missingInformation.push('Unresolved scientific entity references.');return finish();}
  result.sourceLocationIds=[...a.sourceIds,...b.sourceIds,...pa.sourceIds,...pb.sourceIds,...xa.sourceIds,...xb.sourceIds,...ya.sourceIds,...yb.sourceIds,...ca.sourceIds,...cb.sourceIds,...ma.sourceIds,...mb.sourceIds];
  for (const id of [...a.limitationIds,...b.limitationIds,...xa.limitationIds,...xb.limitationIds,...ya.limitationIds,...yb.limitationIds]) {
    const l=kb.limitations.find(l=>l.id===id);if(l)result.statisticalLimitations.push(l.text);
  }
  const xs=semanticRelationship(kb,xa.conceptId,xb.conceptId),ys=semanticRelationship(kb,ya.conceptId,yb.conceptId);
  result.dimensions.explanatoryConcepts=xs;result.dimensions.responseConcepts=ys;
  const xeq=equivalence(xa,xb),yeq=equivalence(ya,yb);
  result.dimensions.measurementEquivalence={explanatory:xeq,response:yeq};
  const differences:Difference[]=[];
  for (const key of ['organism','spatialScale','temporalScope','realm'] as const) {
    if (ca[key].value===null||cb[key].value===null) {
      if (key!=='realm') result.missingInformation.push(`Ecological context ${key}: ${ca[key].missingReason??cb[key].missingReason}`);
    } else if (ca[key].value!==cb[key].value) differences.push({field:'context.'+key,left:ca[key].value,right:cb[key].value});
  }
  result.dimensions.ecologicalContext={status:result.missingInformation.some(x=>x.startsWith('Ecological context'))?'unknown':differences.length||ma.id!==mb.id?'conditional':'same',differences,
    studyLevel:a.publicationId===b.publicationId?'same_study':'different_studies',
    modelSpecific:{sameModel:ma.id===mb.id,analyticalSample:a.id===b.id?'same_record':'not_established',leftFittedN:ma.fittedN.value,rightFittedN:mb.fittedN.value,leftResponseScope:ya.definition,rightResponseScope:yb.definition}};
  const designSame=ca.design===cb.design;
  result.dimensions.researchDesign={status:designSame?'same':'different',left:ca.design,right:cb.design};
  result.dimensions.causalInterpretation={leftClass:a.inferentialBasis,rightClass:b.inferentialBasis,interventionEffectIdentified:false,limitations:[]};
  result.dimensions.directionAndUncertainty={leftDirection:a.reportedDirection,rightDirection:b.reportedDirection,leftSignificance:a.significance,rightSignificance:b.significance,ecologicalContradictionEstablished:false,independentReplicationEstablished:false};
  result.relevantDifferences=[...differences];
  for (const [field,left,right] of [
    ['explanatoryConcept',xa.conceptId,xb.conceptId],['responseConcept',ya.conceptId,yb.conceptId],['model',ma.id,mb.id],
    ['coefficientRole',a.coefficientRole,b.coefficientRole],['design',ca.design,cb.design],['estimand',ma.estimand,mb.estimand]] as Array<[string,string,string]>)
    if(left!==right)result.relevantDifferences.push({field,left,right});
  const interaction=a.coefficientRole!==b.coefficientRole && (a.relatedEvidenceIds.includes(b.id)||b.relatedEvidenceIds.includes(a.id)) && ma.id===mb.id;
  const unknownConcept=xs.relationship==='unknown'||ys.relationship==='unknown';
  const sameConcepts=xs.relationship==='same_concept'&&ys.relationship==='same_concept';
  const endpointMismatch=ys.constraint==='no_endpoint_conversion';
  result.conceptual=leftId===rightId?'direct':endpointMismatch||unknownConcept?'insufficient':interaction?'conditional':
    sameConcepts?(xeq==='equivalent'&&yeq==='equivalent'&&ca.id===cb.id&&ma.id===mb.id&&result.dimensions.ecologicalContext.status==='same'?'direct':'conditional'):'conceptual';
  if(leftId===rightId)add('R-identity');
  if(xs.relationship==='same_concept'||ys.relationship==='same_concept')add('R-shared-concept');
  if(xs.relationship!=='same_concept'&&xs.relationship!=='unknown')add('R-concept-difference',`Explanatory relationship: ${xs.relationship}. ${kb.semanticRelationships.find(r=>r.id===xs.registryId)?.explanation??''}`);
  if(ys.relationship!=='same_concept'&&ys.relationship!=='unknown')add('R-outcome-difference');
  if(endpointMismatch)add('R-endpoint');
  if(interaction)add('R-interaction');
  if(differences.length||ca.id!==cb.id)add('R-context');
  if(ma.id!==mb.id&&a.publicationId===b.publicationId)add('R-context','Shared study setting does not establish identical model-specific response scopes or analytical samples. Fitted sample sizes remain unresolved where not reported.');
  const experimentalPair=a.inferentialBasis==='manipulated_experiment'&&b.inferentialBasis==='manipulated_experiment';
  const mixedExperimental=(a.inferentialBasis==='manipulated_experiment')!==(b.inferentialBasis==='manipulated_experiment');
  if(!designSame) add('R-design',mixedExperimental?undefined:'Research designs differ in sampling/time structure; both results remain observational and do not identify intervention effects.');
  add('R-significance');
  if((a.reportedDirection==='positive'&&b.reportedDirection==='negative')||(a.reportedDirection==='negative'&&b.reportedDirection==='positive'))add('R-signs');
  if([a,b].some(e=>e.inferentialBasis==='reported_SEM_path'))add('R-SEM');
  result.causalLimitations.push(mixedExperimental?'Experimental treatment contrasts and observational associations cannot identify the same causal estimand.':
    experimentalPair?'Treatment-level experimental evidence does not isolate native richness from jointly changed biomass.':'Adjusted observational associations, including within-experiment measured-variable comparisons, do not identify intervention effects or eliminate reverse causality.');
  if(a.inferentialBasis==='reported_SEM_path'||b.inferentialBasis==='reported_SEM_path')result.causalLimitations.push('A reported directed SEM path is distinct from covariance and a proposed mechanism; model fit is not causal identification.');
  for(const model of [ma,mb])for(const field of ['link','fittedN','transformation'] as const) {
    if(model[field].value===null)result.missingInformation.push(`${model.id}.${field}: ${model[field].missingReason}`);
  }
  for(const meas of [xa,xb,ya,yb])for(const field of ['transformation','standardization','units','organism','spatialScale'] as const)
    if(meas[field].value===null)result.missingInformation.push(`${meas.id}.${field}: ${meas[field].missingReason}`);
  for(const e of [a,b]) {
    for(const field of ['estimate','standardError','pValue'] as const) {
      const pointer=e[field];const numeric=kb.numericFacts.find(n=>n.id===pointer.value);
      if(!pointer.value||numeric?.value===null)result.missingInformation.push(`${e.id}.${field}: ${pointer.missingReason??numeric?.missingReason??'No exact value available.'}`);
    }
    for(const id of e.numericFactIds)result.relevantNumericalDisputeIds.push(...(kb.numericFacts.find(n=>n.id===id)?.disputedBy??[]));
  }
  // Methodological relevance is field-specific, not a blanket publication issue list.
  for(const d of kb.discrepancies) {
    const matchesPublication=[a,b].some(e=>d.affectedIds.includes(e.publicationId));
    const sampleQualification=d.category==='sample_definition'&&[ma,mb].some(m=>d.affectedIds.includes(m.publicationId)&&m.fittedN.value===null);
    const transformQualification=d.category==='transformation_terminology'&&[ma,mb].some(m=>d.affectedIds.includes(m.publicationId)&&/log/i.test(m.transformation.value??m.transformation.missingReason??''));
    const selectedLimitations=[...a.limitationIds,...b.limitationIds,...xa.limitationIds,...xb.limitationIds,...ya.limitationIds,...yb.limitationIds,...ma.limitationIds,...mb.limitationIds];
    const directQualification=d.sourceA.numericFactIds.length===0&&d.sourceB.numericFactIds.length===0&&d.limitationIds.some(id=>selectedLimitations.includes(id));
    if(matchesPublication&&(sampleQualification||transformQualification||directQualification))result.relevantMethodologicalIssueIds.push(d.id);
  }
  if(result.relevantNumericalDisputeIds.length)add('R-field-dispute');
  if(unknownConcept||result.missingInformation.length)add('R-missing');
  const estimates=[a,b].map(e=>kb.numericFacts.find(n=>n.id===e.estimate.value)?.value??null);
  let numeric:NumericalCompatibility='unknown',reason='Exact numerical estimates or required scientific fields remain unavailable.',transformId:string|null=null;
  const incompatible=!sameConcepts||!designSame||a.coefficientRole!==b.coefficientRole||ma.family.value!==mb.family.value||ma.estimand!==mb.estimand;
  if(incompatible){numeric='incompatible';reason='Predictor/response concepts, coefficient roles, designs or statistical estimands differ.';}
  else if(ma.link.value!==null&&mb.link.value!==null&&ma.link.value!==mb.link.value){numeric='incompatible';reason='Model links differ.';}
  else if(ma.link.value===null||mb.link.value===null||ma.transformation.value===null||mb.transformation.value===null||xeq==='unknown'||yeq==='unknown'||result.dimensions.ecologicalContext.status==='unknown') numeric='unknown';
  else if(xeq==='different_operationalization'||yeq==='different_operationalization'||differences.length) {
    const keys=['definitionKey','protocolKey','transformationKey','standardizationKey','aggregationKey'] as const;
    const transform=kb.numericalTransforms.find(t=>(t.fromUnitKey===ya.comparability.unitKey&&t.toUnitKey===yb.comparability.unitKey)||(t.fromUnitKey===yb.comparability.unitKey&&t.toUnitKey===ya.comparability.unitKey));
    if(transform&&xeq==='equivalent'&&!differences.length&&keys.every(k=>ya.comparability[k]===yb.comparability[k])&&ya.comparability.transformationKey==='untransformed'&&yb.comparability.transformationKey==='untransformed'&&ma.link.value==='identity'&&mb.link.value==='identity'&&estimates.every(x=>x!==null)) {
      numeric='compatible_after_defined_transform';transformId=transform.id;reason='Explicit linear unit conversion is defined; no estimates are pooled.';
    } else {numeric='incompatible';reason='Measurement definitions, protocols, aggregation or ecological populations differ; no valid conversion is established.';}
  } else if(estimates.every(x=>x!==null)&&!unknownConcept) {numeric='compatible';reason='Verified coefficient definitions and scales agree; this does not establish independent replication or authorize pooling.';}
  const estimateDisputed=[a,b].some(e=>(kb.numericFacts.find(n=>n.id===e.estimate.value)?.disputedBy.length??0)>0);
  if(estimateDisputed&&numeric==='compatible'){numeric='unknown';reason='A directly used coefficient is disputed; qualitative assessment remains available.';}
  result.dimensions.statisticalEstimand={status:numeric,definedTransformId:transformId,reason};
  add('R-numerical',reason); result.statisticalLimitations.push('Significance differences alone do not test whether effects differ.','Coefficient compatibility does not authorize numerical pooling.');
  return finish();
}

export function poolEstimates(_kb: KnowledgeBase,_evidenceIds: readonly string[]): never {
  throw new Error('Unsupported numerical pooling: no effect-size pooling is implemented, even when scales are compatible.');
}
