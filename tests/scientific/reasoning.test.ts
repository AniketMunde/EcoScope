import { test } from 'node:test';
import assert from 'node:assert/strict';
import { knowledge as kb } from '../../src/data/knowledge';
import { compare, semanticRelationship, poolEstimates } from '../../src/domain/compare';
import { scenarios, assessScenario } from '../../scripts/scenario-specs';
import type { KnowledgeBase } from '../../schemas/knowledge';

for(const s of scenarios)test('Scenario '+s.id+': '+s.label,()=>{
  const result=compare(kb,s.left,s.right);const assessed=assessScenario(s,result);
  assert(assessed.passed,JSON.stringify(assessed.checks)+' '+result.explanation);
});
test('Scenario H also retains the distinct Nearctic ranking conflict',()=>{
  const r=compare(kb,'ACCOUNT-D03-A','ACCOUNT-D03-B');assert.equal(r.inputKind,'source_accounts');assert(r.explanation.includes('Nearctic'));assert.deepEqual(r.relevantDiscrepancyIds,['D03']);
});
test('Selecting the same reporting account twice is identity, not a new conflict',()=>{
  const r=compare(kb,'ACCOUNT-D02-A','ACCOUNT-D02-A');assert.equal(r.conceptual,'direct');assert(r.appliedRuleIds.includes('R-identity'));assert(!r.appliedRuleIds.includes('R-source-conflict'));assert(r.hasRelevantDisputedSourceValue);
});
test('Every real evidence pair has symmetric scientific classifications and rule sets',()=>{
  for(const a of kb.evidence)for(const b of kb.evidence){const x=compare(kb,a.id,b.id),y=compare(kb,b.id,a.id);
    assert.equal(x.conceptual,y.conceptual,a.id+' / '+b.id);assert.equal(x.dimensions.statisticalEstimand.status,y.dimensions.statisticalEstimand.status);
    assert.deepEqual(x.appliedRuleIds,y.appliedRuleIds);assert.deepEqual(x.sourceLocationIds,y.sourceLocationIds);}
});
test('component_of and proxy_for preserve direction under order inversion',()=>{
  for(const [a,b] of [['C-native-biomass','C-native-performance'],['C-HFI','C-propagule-pressure']]){
    const forward=semanticRelationship(kb,a!,b!),reverse=semanticRelationship(kb,b!,a!);
    assert.equal(forward.relationship,reverse.relationship);assert.equal(forward.appliesFrom,'left');assert.equal(reverse.appliesFrom,'right');
    assert.equal(forward.fromConceptId,reverse.fromConceptId);assert.equal(forward.toConceptId,reverse.toConceptId);
  }
});
test('Unknown concept pairs remain unknown without label matching or transitive guesses',()=>{
  assert.equal(semanticRelationship(kb,'C-native-richness','C-HFI').relationship,'unknown');
  assert.equal(semanticRelationship(kb,'native richness','native-richness').relationship,'unknown');
});
test('Shared broad richness does not imply measurement equivalence',()=>{
  const r=compare(kb,'EV-P02-M1-native-richness','EV-P03-native-richness');
  assert.equal(r.dimensions.explanatoryConcepts.relationship,'same_concept');assert.equal(r.dimensions.responseConcepts.relationship,'same_concept');
  assert.equal(r.dimensions.measurementEquivalence.explanatory,'different_operationalization');assert.equal(r.conceptual,'conditional');
});
test('Opposite signs do not create an automatic ecological contradiction',()=>{
  const r=compare(kb,'EV-P02-M3-native-richness','EV-P02-M5-native-richness');assert.equal(r.dimensions.directionAndUncertainty.ecologicalContradictionEstablished,false);
  assert(r.explanation.includes('Opposite coefficient signs alone'));assert(r.explanation.toLowerCase().includes('different response constructs'));
});
test('Significance differences never establish a direct test of differences',()=>{
  const r=compare(kb,'EV-P02-M1-native-richness','EV-P03-native-richness');
  assert(r.explanation.includes('Significant versus non-significant does not establish a statistically significant difference'));
  assert(!r.explanation.includes('Experimental treatment contrasts')); // Both are observational, despite different sampling designs.
});
test('Identity is not independent replication, including when coefficients are unknown',()=>{
  for(const id of ['EV-P03-niche-richness','EV-P03-SEM-niche-richness']){const r=compare(kb,id,id);assert.equal(r.conceptual,'direct');assert(r.appliedRuleIds.includes('R-identity'));assert.equal(r.dimensions.directionAndUncertainty.independentReplicationEstablished,false);}
});
test('Unknown links and coefficients constrain numerical conclusions only',()=>{
  const r=compare(kb,'EV-P03-niche-richness','EV-P03-niche-richness');assert.equal(r.dimensions.statisticalEstimand.status,'unknown');assert.equal(r.conceptual,'direct');assert(r.missingInformation.some(s=>s.includes('Exact coefficient')));
});
test('A missing context field is not silently treated as matching context',()=>{
  const d=structuredClone(kb);d.contexts.find(c=>c.id==='CTX-P03-global')!.organism={value:null,missingReason:'Synthetic test fixture: organism missing.'};
  const r=compare(d,'EV-P03-native-richness','EV-P03-niche-richness');assert.equal(r.dimensions.ecologicalContext.status,'unknown');assert(r.missingInformation.some(s=>s.includes('organism')));
  assert.equal(compare(d,'EV-P03-SEM-niche-richness','EV-P03-SEM-niche-richness').dimensions.statisticalEstimand.status,'unknown');
});
test('Disputed importance does not invalidate verified qualitative niche evidence',()=>{
  const r=compare(kb,'EV-P03-niche-occurrence','EV-P03-niche-occurrence');assert.equal(r.hasRelevantDisputedSourceValue,false);assert.equal(r.conceptual,'direct');
  const d=compare(kb,'ACCOUNT-D02-A','ACCOUNT-D02-B');assert.equal(d.hasRelevantDisputedSourceValue,true);assert.equal(d.dimensions.directionAndUncertainty.ecologicalContradictionEstablished,false);
});
test('Directly disputed numeric facts constrain the numerical field without discarding qualitative identity',()=>{
  const d=structuredClone(kb);d.numericFacts.find(n=>n.id==='NUM-P03-SEM-niche-richness-value')!.disputedBy=['D02'];
  const r=compare(d,'EV-P03-SEM-niche-richness','EV-P03-SEM-niche-richness');assert.equal(r.conceptual,'direct');assert.equal(r.dimensions.statisticalEstimand.status,'unknown');assert(r.hasRelevantDisputedSourceValue);
});
test('A metadata-only importance dispute does not invalidate an undisputed SEM coefficient scale',()=>{
  const d=structuredClone(kb);d.evidence.find(e=>e.id==='EV-P03-SEM-niche-richness')!.numericFactIds.push('NUM-D02-A-0');
  const r=compare(d,'EV-P03-SEM-niche-richness','EV-P03-SEM-niche-richness');assert(r.hasRelevantDisputedSourceValue);assert.equal(r.conceptual,'direct');assert.equal(r.dimensions.statisticalEstimand.status,'compatible');
});
test('Causal assessments distinguish treatment, association, SEM, covariance and mechanism',()=>{
  const mixed=compare(kb,'EV-P01-establishment','EV-P02-M2-native-performance');assert.equal(mixed.dimensions.causalInterpretation.leftClass,'manipulated_experiment');assert.equal(mixed.dimensions.causalInterpretation.rightClass,'adjusted_observational_association');
  const sem=compare(kb,'EV-P03-SEM-niche-richness','EV-P03-niche-richness');assert.equal(sem.dimensions.causalInterpretation.leftClass,'reported_SEM_path');assert(sem.explanation.includes('not independently established causal effects'));
  const non=compare(kb,'EDGE-covariance-latitude-richness','EDGE-proposed-competition');assert.equal(non.inputKind,'non_empirical');assert.equal(non.dimensions.causalInterpretation.leftClass,'reported_covariance');assert.equal(non.dimensions.causalInterpretation.rightClass,'proposed_mechanism');assert.equal(non.supported,false);
});
test('Contextual observations and unknown IDs are rejected as empirical comparisons',()=>{
  assert.equal(compare(kb,'OBS-P01-volume','EV-P01-establishment').supported,false);
  const r=compare(kb,'fabricated-record','EV-P01-establishment');assert.equal(r.supported,false);assert.equal(r.conceptual,'insufficient');assert(r.appliedRuleIds.includes('R-unsupported'));
});
test('Even numerically compatible records do not authorize pooling',()=>{
  const r=compare(kb,'EV-P03-SEM-niche-richness','EV-P03-SEM-niche-richness');assert.equal(r.dimensions.statisticalEstimand.status,'compatible');assert.equal(r.pooling.allowed,false);
  assert.throws(()=>poolEstimates(kb,r.selectedRecordIds),/Unsupported numerical pooling/);
  assert.throws(()=>poolEstimates(kb,['EV-P02-M3-native-richness','EV-P02-M5-native-richness']),/Unsupported numerical pooling/);
});
test('An explicit linear unit transform is required and restricted to compatible untransformed quantities',()=>{
  // Synthetic units-only fixture exercises the general rule; never serialized as empirical data.
  const d:KnowledgeBase=structuredClone(kb);const original=d.evidence.find(e=>e.id==='EV-P03-SEM-niche-richness')!;
  const second=structuredClone(original);second.id='TEST-second-evidence';second.propositionId='TEST-second-proposition';d.evidence.push(second);
  const p=d.propositions.find(p=>p.id===original.propositionId)!;const p2=structuredClone(p);p2.id=second.propositionId;p2.responseMeasurementId='TEST-second-response';p2.modelId='TEST-second-model';d.propositions.push(p2);
  const y=d.measurements.find(m=>m.id===p.responseMeasurementId)!;const y2=structuredClone(y);y2.id=p2.responseMeasurementId;
  y.conceptId=y2.conceptId='C-non-native-biomass';y.definition=y2.definition='Synthetic test fixture: untransformed biomass measurement.';
  y.units={value:'g/m2',missingReason:null};y2.units={value:'mg/m2',missingReason:null};
  y.comparability.unitKey='grams';y2.comparability.unitKey='milligrams';y.comparability.standardizationKey=y2.comparability.standardizationKey='none';d.measurements.push(y2);
  const model=d.models.find(m=>m.id===p.modelId)!;model.link={value:'identity',missingReason:null};const m2=structuredClone(model);m2.id=p2.modelId;m2.responseMeasurementId=y2.id;d.models.push(m2);
  d.numericalTransforms.push({id:'TRANSFORM-test-grams-milligrams',fromUnitKey:'grams',toUnitKey:'milligrams',multiplier:1000,formula:'target = source * multiplier',sourceIds:original.sourceIds});
  const r=compare(d,original.id,second.id);assert.equal(r.dimensions.statisticalEstimand.status,'compatible_after_defined_transform');assert.equal(r.pooling.allowed,false);
  const reverse=compare(d,second.id,original.id);assert.equal(reverse.dimensions.statisticalEstimand.status,r.dimensions.statisticalEstimand.status);
  d.numericalTransforms=[];assert.equal(compare(d,original.id,second.id).dimensions.statisticalEstimand.status,'incompatible');
});
test('Comparison explanations cite resolvable sources and registered rules',()=>{
  for(const s of scenarios){const r=compare(kb,s.left,s.right);for(const explanation of r.explanations){assert(kb.comparisonRules.some(rule=>rule.id===explanation.ruleId));assert(explanation.text.length>20);assert(explanation.sourceLocationIds.every(id=>kb.sourceLocations.some(loc=>loc.id===id)));}}
});
test('Comparison is pure and does not mutate the supplied knowledge',()=>{
  const before=JSON.stringify(kb);for(const s of scenarios)compare(kb,s.left,s.right);assert.equal(JSON.stringify(kb),before);
});
