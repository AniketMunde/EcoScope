import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { knowledge as kb } from '../../src/data/knowledge';
import { KnowledgeSchema, CrosswalkSchema, type KnowledgeBase } from '../../schemas/knowledge';
import { validateKnowledge } from '../../src/domain/validate';
import crosswalk from '../../data/extraction-crosswalk.json';

const load=(path:string):any=>JSON.parse(readFileSync(path,'utf8'));
const clone=()=>structuredClone(kb);
function rejects(mutate:(draft:KnowledgeBase)=>void,code:string){const draft=clone();mutate(draft);const r=validateKnowledge(draft,crosswalk);assert.equal(r.valid,false);assert(r.issues.some(i=>i.code===code),JSON.stringify(r.issues));}
const evidence=(draft:KnowledgeBase,id:string)=>draft.evidence.find(e=>e.id===id)!;
test('Authoritative schema and complete knowledge base validate',()=>{assert(KnowledgeSchema.safeParse(kb).success);assert.deepEqual(validateKnowledge(kb,crosswalk).issues,[]);});
test('Unknown structural fields are rejected',()=>assert(!KnowledgeSchema.safeParse({...kb,hiddenScientificConfidence:98}).success));
test('Duplicate identifiers are rejected across entity categories',()=>rejects(d=>{d.concepts[0]!.id='P01';},'duplicate_id'));
test('References must resolve in the correct scientific category',()=>rejects(d=>{d.measurements[0]!.conceptId='MOD-P01-contingency';},'unresolved_reference'));
test('Missing source references are rejected',()=>rejects(d=>{d.evidence[0]!.sourceIds=['SL-absent'];},'unresolved_reference'));
test('Source references cannot be empty',()=>rejects(d=>{d.evidence[0]!.sourceIds=[];},'schema'));
test('Source PDF pages are bounded and indexing is explicit',()=>rejects(d=>{d.sourceLocations.find(s=>s.publicationId==='P01')!.pdfPage=99;},'source_page'));
test('Printed journal pages retain their publication-specific mapping',()=>rejects(d=>{d.sourceLocations.find(s=>s.publicationId==='P02')!.printedPage='5';},'printed_page'));
test('Selected publication DOI identity cannot change',()=>rejects(d=>{d.publications[0]!.doi='10.1000/unrelated';},'publication_identity'));
test('Proposition components cannot be silently borrowed from another publication',()=>rejects(d=>{d.propositions[0]!.predictorMeasurementId='ME-P02-site-performance';},'publication_scope'));
test('Proposition outcome must match the statistical model',()=>rejects(d=>{d.propositions.find(p=>p.id==='PROP-P02-M3-native-richness')!.responseMeasurementId='ME-P02-submerged-biomass';},'response_model'));
test('H-O-C-E is linked at publication and proposition levels',()=>{
  for(const p of kb.publications)for(const key of ['formulationIds','measurementIds','contextIds','evidenceIds'] as const)assert(p.hoce[key].length);
  for(const p of kb.propositions)assert(p.hoce.evidenceIds.length&&p.hoce.contextIds.includes(p.contextId));
});
test('Expert classification mutation is rejected',()=>rejects(d=>{d.originalExpertAnnotations[0]!.originalVocabulary='Questioned';},'expert_immutability'));
test('Expert measurement-label mutation is rejected',()=>rejects(d=>{d.originalExpertAnnotations[0]!.fieldsVerbatim.nativeMeasure='Native biomass';},'expert_immutability'));
test('Candidate evidence cannot masquerade as original expert annotation',()=>rejects(d=>{d.evidence[0]!.origin='original_expert_annotation';},'annotation_origin'));
test('Candidate formulations are never official hierarchy categories',()=>{
  assert(kb.formulations.every(f=>!f.officialHierarchyMember&&f.origin==='candidate_ai_assisted'));
  assert(kb.hierarchyCategories.every(h=>h.origin==='official_source_transcription'));
});
test('BR paraphrase preserves the hypothesis with candidate attribution',()=>{assert.equal(kb.hypotheses[0]!.definitionParaphrase,'Under biotic resistance, increasing biodiversity is expected to lower susceptibility to non-native invasion.');assert.equal(kb.hypotheses[0]!.origin,'candidate_ai_assisted');assert(kb.hypotheses[0]!.sourceIds.includes('SL-BR-definition'));});
test('Missing and duplicate crosswalk dispositions fail validation',()=>{
  const missing=structuredClone(crosswalk);missing.records.pop();assert(!validateKnowledge(kb,missing).valid);
  const duplicate=structuredClone(crosswalk);duplicate.records[0]=duplicate.records[1]!;assert(validateKnowledge(kb,duplicate).issues.some(i=>i.code==='crosswalk_duplicate'));
});
test('P-value inequalities and original precision survive normalization',()=>{
  const p=kb.numericFacts.find(n=>n.id==='NUM-P02-M3-native-richness-p')!;assert.equal(p.originalRepresentation,'<0.001');assert.equal(p.operator,'<');
  assert.equal(kb.numericFacts.find(n=>n.id==='NUM-P01-nutrient-test-p')!.originalRepresentation,'1.0');
  assert.equal(kb.numericFacts.find(n=>n.id==='NUM-P03-SEM-niche-occurrence-value')!.originalRepresentation,'-0.20');
  assert.equal(kb.numericFacts.find(n=>n.id==='NUM-P01-within-LZ-established_reported_plusminus')!.originalRepresentation,'0.50');
});
test('Replacing an inequality by equality is rejected',()=>rejects(d=>{d.numericFacts.find(n=>n.id==='NUM-P02-M3-native-richness-p')!.operator='=';},'p_operator'));
test('Invalid p-value ranges are rejected',()=>rejects(d=>{d.numericFacts.find(n=>n.id==='NUM-P01-nutrient-test-p')!.value=2;},'p_range'));
test('Null numerical values require explicit reasons',()=>rejects(d=>{d.numericFacts.find(n=>n.value===null)!.missingReason=null;},'missing_reason'));
test('Unknown fitted n and link/base fields are not inferred',()=>{
  assert(kb.models.filter(m=>m.publicationId==='P02').every(m=>m.fittedN.value===null&&m.fittedN.missingReason));
  assert.equal(kb.models.find(m=>m.id==='MOD-P02-M1')!.link.value,null);
  assert.equal(kb.models.find(m=>m.id==='MOD-P02-M2')!.transformation.value,null);
  assert.equal(kb.numericFacts.find(n=>n.id==='NUM-P03-niche-richness-estimate')!.value,null);
});
test('Nonsignificance is neutral rather than proof of a directional effect',()=>{
  const e=evidence(kb,'EV-P02-M4-native-richness');assert.equal(e.reportedDirection,'negative');assert.equal(e.significance,'reported_non_significant');assert.equal(e.hypothesisStance,'neutral');
  rejects(d=>{evidence(d,e.id).hypothesisStance='supports';},'nonsignificant_stance');
});
test('Reported sign cannot support the opposite directional proposition',()=>rejects(d=>{evidence(d,'EV-P02-M3-native-richness').hypothesisStance='supports';},'direction_stance'));
test('Unmeasured competition and propagule pressure do not create neutral empirical tests',()=>{
  assert(!kb.measurements.some(m=>['C-competition','C-propagule-pressure'].includes(m.conceptId)));
  assert(kb.observations.every(o=>o.evidenceStance==='not_applicable'));
});
test('Measured P01 richness is not represented as an independently manipulated richness effect',()=>{
  assert(kb.measurements.some(m=>m.id==='ME-P01-richness'));
  assert(!kb.propositions.some(p=>p.predictorMeasurementId==='ME-P01-richness'));
  assert.equal(kb.propositions.find(p=>p.id==='PROP-P01-establishment')!.predictorMeasurementId,'ME-P01-community');
});
test('Observational context cannot be promoted to experimental evidence',()=>rejects(d=>{evidence(d,'EV-P02-M3-native-richness').inferentialBasis='manipulated_experiment';},'design_basis'));
test('Interactions require their moderator and same-model main term',()=>rejects(d=>{d.propositions.find(p=>p.id==='PROP-P02-M4-interaction')!.moderatorMeasurementId=null;},'interaction_dependency'));
test('SEM model families and path coefficients remain separate from global GLMM',()=>{
  assert.equal(kb.models.find(m=>m.id==='MOD-P03-global-richness')!.family.value,'negative binomial');
  assert.equal(kb.models.find(m=>m.id==='MOD-P03-SEM-MNND-richness')!.family.value,'Poisson component');
  assert.equal(evidence(kb,'EV-P03-SEM-niche-richness').inferentialBasis,'reported_SEM_path');
});
test('A covariance cannot become a directed path',()=>rejects(d=>{d.causalEdges.find(e=>e.semantics==='reported_covariance')!.directed=true;},'covariance_direction'));
test('A proposed mechanism cannot carry a measured empirical coefficient',()=>rejects(d=>{d.causalEdges.find(e=>e.semantics==='proposed_mechanism')!.estimateId='NUM-P03-SEM-niche-richness-value';},'mechanism_evidence'));
test('All D01-D13 source issues retain separate account references and impacts',()=>{
  assert.deepEqual(kb.discrepancies.map(d=>d.id),Array.from({length:13},(_,i)=>'D'+String(i+1).padStart(2,'0')));
  for(const d of kb.discrepancies)assert(d.sourceA.sourceIds.length&&d.sourceB.sourceIds.length&&d.affectedFields.length&&d.applicationImpact);
});
test('Disputed D05 numeric accounts do not extract the figure number as biomass',()=>{
  const d=kb.discrepancies.find(d=>d.id==='D05')!;assert.deepEqual(d.sourceB.numericFactIds.map(id=>kb.numericFacts.find(n=>n.id===id)!.value),[25]);
});
test('Results prose and actual figure locations are separated',()=>{
  const e=evidence(kb,'EV-P01-establishment');const locs=e.sourceIds.map(id=>kb.sourceLocations.find(s=>s.id===id)!);
  assert(locs.some(s=>s.pdfPage===5&&s.figure===null));assert(locs.some(s=>s.pdfPage===8&&s.figure==='4'));
  assert(!locs.some(s=>s.pdfPage===5&&s.figure==='4'));
});
test('Hypothetical and derived numerics cannot be empirical effect records',()=>{
  rejects(d=>{d.numericFacts.find(n=>n.id===d.evidence[0]!.numericFactIds[0])!.kind='hypothetical';},'hypothetical_evidence');
  rejects(d=>{d.numericFacts[0]!.kind='candidate_derived';},'derived_provenance');
});
