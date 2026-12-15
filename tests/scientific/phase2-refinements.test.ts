import { test } from 'node:test';
import assert from 'node:assert/strict';
import { knowledge as kb } from '../../src/data/knowledge';
import { compare } from '../../src/domain/compare';
import { presentComparison } from '../../src/domain/presentation';
import { MeasurementAssessment } from '../../schemas/knowledge';
import { scenarios } from '../../scripts/scenario-specs';
test('B and F use distinct constructs, not different operationalizations of one concept',()=>{
 for(const name of ['B','F']){const s=scenarios.find(s=>s.id===name)!;const r=compare(kb,s.left,s.right);assert.equal(r.dimensions.measurementEquivalence.explanatory,'distinct_constructs');assert(MeasurementAssessment.safeParse(r.dimensions.measurementEquivalence.explanatory).success);}
 assert(!MeasurementAssessment.safeParse('same units').success);
});
test('A shares a study setting without claiming shared model scope or analytical samples',()=>{
 const s=scenarios[0]!,r=compare(kb,s.left,s.right),c=r.dimensions.ecologicalContext;
 assert.equal(c.studyLevel,'same_study');assert.equal(c.status,'conditional');assert.equal(c.modelSpecific.sameModel,false);assert.equal(c.modelSpecific.analyticalSample,'not_established');
 assert.equal(c.modelSpecific.leftFittedN,null);assert.equal(c.modelSpecific.rightFittedN,null);assert.notEqual(c.modelSpecific.leftResponseScope,c.modelSpecific.rightResponseScope);
});
test('Methodological D06/D07 issues remain discoverable without inventing a coefficient dispute',()=>{
 const s=scenarios[0]!,r=compare(kb,s.left,s.right);assert(r.relevantMethodologicalIssueIds.includes('D06'));assert(r.relevantMethodologicalIssueIds.includes('D07'));assert(r.relevantDiscrepancyIds.includes('D07'));assert.equal(r.hasRelevantDisputedSourceValue,false);assert.deepEqual(r.relevantNumericalDisputeIds,[]);
 assert(!r.relevantDiscrepancyIds.includes('D03'));assert(!r.relevantDiscrepancyIds.includes('D08'));
});
test('A sample qualification does not indiscriminately attach transformation or other-publication issues',()=>{
 const r=compare(kb,'EV-P02-M1-native-richness','EV-P02-M1-native-richness');assert(r.relevantMethodologicalIssueIds.includes('D06'));assert(!r.relevantMethodologicalIssueIds.includes('D07'));
 const fish=compare(kb,'EV-P03-native-richness','EV-P03-native-richness');assert(!fish.relevantDiscrepancyIds.includes('D07'));
});
test('Presentation leads with a specific insight and keeps the complete trace available',()=>{
 for(const s of scenarios){const r=compare(kb,s.left,s.right),p=presentComparison(kb,r);assert.deepEqual(p.trace,r.explanations);assert(!/pooling|significant versus/i.test(p.primary));assert(p.classification.endsWith('comparable')||p.classification==='Conceptually related');}
 const s=scenarios[0]!,p=presentComparison(kb,compare(kb,s.left,s.right));assert.equal(p.primary,'Same predictor. Different invasion outcome.');assert(p.reasons.some(x=>x.includes('do not establish')));assert(p.issues.some(x=>x.id==='D07'&&x.kind==='Methodological qualification'));
});
test('Refined context and issue classifications remain symmetric for the complete real corpus',()=>{
 for(const a of kb.evidence)for(const b of kb.evidence){const x=compare(kb,a.id,b.id),y=compare(kb,b.id,a.id);assert.equal(x.dimensions.ecologicalContext.status,y.dimensions.ecologicalContext.status);assert.deepEqual(x.relevantMethodologicalIssueIds,y.relevantMethodologicalIssueIds);assert.deepEqual(x.relevantNumericalDisputeIds,y.relevantNumericalDisputeIds);}
});
