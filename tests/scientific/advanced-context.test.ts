import { test } from 'node:test';
import assert from 'node:assert/strict';
import { knowledge as kb } from '../../src/data/knowledge';
import { experimentalSelection,interactionPairs,illustrativeSlope,fishRegions,regionalEvidence,crossStudyContext } from '../../src/domain/advanced-context';
import { conditionalSlope } from '../../src/domain/context';
import { inferenceRelationships,validateInferenceRelationships,relationshipGrammar } from '../../src/domain/inference';
import { integrityIssue } from '../../src/domain/integrity';
import { parseHash,hashFor } from '../../src/app/state';
import { contextSelection } from '../../src/app/evidence';

test('Experimental nutrient selections reconcile reported aggregates without inventing tank records',()=>{
 for(const selection of ['overall','low','high'] as const){const r=experimentalSelection(kb,selection);assert.equal(r.individualTankObservations,null);assert.deepEqual(r.rows.map(x=>[x.successes,x.total]),selection==='overall'?[[4,8],[0,8],[0,8]]:[[2,4],[0,4],[0,4]]);for(const row of r.rows){assert(row.sourceIds.every(id=>kb.sourceLocations.some(s=>s.id===id)));assert(row.numericFactIds.every(id=>kb.numericFacts.some(n=>n.id===id)));}if(selection!=='overall')assert.equal(r.rows[1]!.rule,'zero_total_exhaustive_partition');}
});
test('Missing partitions, inconsistent design and nonzero unpartitioned totals fail closed',()=>{
 for(const mutate of [(d:typeof kb)=>{d.numericFacts=d.numericFacts.filter(n=>!n.id.endsWith('LZ_success_by_nutrients.low'));},(d:typeof kb)=>{d.numericFacts.find(n=>n.id==='NUM-P01-establishment-AZ.success')!.value=1;},(d:typeof kb)=>{d.numericFacts.find(n=>n.id==='NUM-P01-design-replicates_per_combination')!.value=5;}]){const d=structuredClone(kb);mutate(d);assert.throws(()=>experimentalSelection(d,'low'));}
 assert.throws(()=>experimentalSelection(kb,'missing' as never));
});
test('All three Fan interactions use aligned source coefficients and agree with the accepted M4 contract',()=>{
 const pairs=interactionPairs(kb);assert.equal(pairs.length,3);const expected=[[-.58,.25],[-.09,.20],[-.20,.07]];
 pairs.forEach((p,i)=>{assert.deepEqual([p.beta.value,p.gamma.value],expected[i]);for(const z of [-1,0,1]){const r=illustrativeSlope(kb,p.id,z);assert(Math.abs(r.value-(expected[i]![0]!+expected[i]![1]!*z))<1e-12);assert.equal(r.kind,'candidate_derived');if(p.model.label==='M4')assert.equal(r.value,conditionalSlope(kb,'DEMO-P02-M4',z).value);}});
});
test('Conditional algebra rejects mismatched outcomes, disputed inputs and invalid coordinates',()=>{
 for(const z of [NaN,Infinity,-Infinity,2])assert.throws(()=>illustrativeSlope(kb,'EV-P02-M3-interaction',z));assert.throws(()=>illustrativeSlope(kb,'EV-P03-niche-richness',0));
 const d=structuredClone(kb);d.propositions.find(p=>p.id==='PROP-P02-M3-interaction')!.responseMeasurementId='ME-P01-establishment';assert.throws(()=>interactionPairs(d),/alignment/);
 const q=structuredClone(kb);q.numericFacts.find(n=>n.id==='NUM-P02-M3-interaction-estimate')!.disputedBy=['D07'];assert.throws(()=>interactionPairs(q),/Disputed/);
});
test('Educational slopes cannot expose unsupported predictions, uncertainty, real moderator values or significance',()=>{
 for(const p of interactionPairs(kb)){const r=illustrativeSlope(kb,p.id,1);for(const field of ['observedRange','intercept','fittedOutcome','confidenceBand','conditionalSignificance','interventionForecast'] as const)assert.equal(r[field],null);assert.equal(r.originalModeratorCoding,'unresolved');assert(r.explanation.includes('not a real TLI'));assert.equal(r.inputNumericFactIds.length,2);}
});
test('All fourteen fish scopes retain model-specific adjustments, label provenance and missing quantitative results',()=>{
 assert.equal(fishRegions(kb).length,7);let labels=0;
 for(const realm of fishRegions(kb))for(const outcome of ['richness','occurrence'] as const){const r=regionalEvidence(kb,realm,outcome);assert.equal(r.exactCoefficients,null);assert.equal(r.confidenceEndpoints,null);assert.equal(r.basinObservations,null);if(realm==='global'){assert.equal(r.records.length,5);assert(r.adjustments.some(c=>c.id==='C-latitude'));assert(r.predictors.some(m=>m.id==='ME-P03-HFI'));}else{assert.equal(r.records.length,1);assert.equal(r.importance.length,3);labels+=r.importance.length;assert.equal(r.adjustments.length,0);assert(!r.predictors.some(m=>m.conceptId==='C-HFI'));for(const n of r.importance)assert(n.sourceIds.some(id=>kb.sourceLocations.find(s=>s.id===id)?.figure==='4'));}}
 assert.equal(labels,36);assert.throws(()=>regionalEvidence(kb,'invented','richness'));
});
test('Nearctic ranking and occurrence-importance source accounts remain unresolved rather than silently corrected',()=>{
 const near=regionalEvidence(kb,'Nearctic','richness');assert.equal(near.importance.find(n=>n.field.endsWith('MNFD'))!.value,46);assert(near.importance.find(n=>n.field.endsWith('MNFD'))!.disputedBy.includes('D03'));
 const d=integrityIssue(kb,'D02').issue;assert.notEqual(d.sourceA.originalRepresentation,d.sourceB.originalRepresentation);assert.equal(d.resolutionStatus,'unresolved');assert(d.applicationImpact.includes('qualitative'));
});
test('Every empirical selection yields source-valid inference relationships without changing registered semantics',()=>{
 const before=JSON.stringify(kb);
 for(const evidence of kb.evidence){const edges=inferenceRelationships(kb,evidence.publicationId,evidence.id);assert.deepEqual(validateInferenceRelationships(kb,edges),[]);for(const e of edges){assert.equal(e.directed,relationshipGrammar[e.kind].directed);if(e.kind==='reported_covariance'||e.kind==='adjusted_association')assert.equal(e.directed,false);if(e.kind==='reported_SEM_path')assert(kb.causalEdges.some(x=>x.id===e.id&&x.estimateId===e.estimateId));if(e.kind==='conceptual_provenance')assert(e.explanation.includes('causal=false'));}}
 assert.equal(JSON.stringify(kb),before);
});
test('Inference validation rejects directed covariance, broken provenance and wrong models; unverified edges are omitted',()=>{
 const edges=inferenceRelationships(kb,'P03'),cov=edges.find(e=>e.kind==='reported_covariance')!;assert(validateInferenceRelationships(kb,[{...cov,directed:true}]).length);assert(validateInferenceRelationships(kb,[{...cov,sourceIds:['missing']}]).length);assert(validateInferenceRelationships(kb,[{...cov,modelId:'MOD-P02-M3'}]).length);
 const d=structuredClone(kb);d.causalEdges.find(e=>e.id===cov.id)!.verification='unresolved';assert(!inferenceRelationships(d,'P03').some(e=>e.id===cov.id));
 const joint=inferenceRelationships(kb,'P01').find(e=>e.kind==='candidate_interpretation')!;assert.equal(joint.estimateId,null);assert.equal(joint.evidenceId,null);assert(joint.explanation.includes('unresolved'));
});
test('Cross-study context distinguishes manipulated phosphorus, observational TLI and adjusted human pressure',()=>{
 const row=(p:string,label:string)=>crossStudyContext(kb,p).rows.find(r=>r.label===label)!;
 assert.equal(row('P01','Nutrient conditions').role,'Experimentally manipulated');assert.equal(row('P02','Nutrient conditions').role,'Environmental moderator');assert.notEqual(row('P01','Nutrient conditions').value,row('P02','Nutrient conditions').value);assert.equal(row('P03','Human pressure').role,'Adjusted covariate');assert.equal(row('P01','Water depth').role,'Unresolved context');assert.equal(row('P03','Competition mechanism').role,'Unmeasured mechanism');assert(row('P03','Temporal scope').value.includes('1960-2014'));
});
test('All thirteen integrity projections preserve original accounts, categories, resolution and exact locators',()=>{
 for(const d of kb.discrepancies){const r=integrityIssue(kb,d.id);assert.deepEqual(r.issue,d);assert.equal(r.accounts[0]!.originalRepresentation,d.sourceA.originalRepresentation);assert.equal(r.accounts[1]!.originalRepresentation,d.sourceB.originalRepresentation);assert(r.accounts.every(a=>a.locations.length&&a.locations.every(l=>l.artifact&&l.location)));}
 assert.throws(()=>integrityIssue(kb,'D99'));
});
test('Advanced deep links preserve scientific state, reject invalid inputs and choose the matching context',()=>{
 const s=parseHash('#/context?study=P03&contextView=inference&inferenceType=reported_covariance&relationship=EDGE-covariance-latitude-richness&fishRealm=Nearctic&fishOutcome=occurrence&issue=D10&z=0.5');const next=parseHash(hashFor(s,{route:'sources',sourceView:'integrity'}));assert.equal(next.relationship,s.relationship);assert.equal(next.fishRealm,'Nearctic');assert.equal(next.z,.5);assert.equal(next.issue,'D10');assert.equal(next.sourceView,'integrity');assert.equal(next.left,s.left);
 const invalid=parseHash('#/context?contextView=bogus&fishRealm=Atlantis&z=NaN&relationship=causal-made-up&issue=D99');assert(invalid.recovered);assert.equal(invalid.z,0);assert.equal(invalid.relationship,null);
 const wrongModel=parseHash('#/context?study=P01&contextView=inference&inferenceModel=MOD-P03-SEM-MNND-richness');assert(wrongModel.recovered);assert.equal(wrongModel.inferenceModel,'all');const switched=parseHash(hashFor(s,{publication:'P02'}));assert.equal(switched.relationship,null);assert.equal(switched.inferenceModel,'all');
 assert.equal(contextSelection('EV-P02-M3-native-performance').interaction,'EV-P02-M3-interaction');assert.equal(contextSelection('EV-P03-Nearctic-niche-occurrence').fishRealm,'Nearctic');assert.equal(contextSelection('EV-P03-Nearctic-niche-occurrence').fishOutcome,'occurrence');
});
