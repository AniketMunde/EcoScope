import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { knowledge as kb } from '../../src/data/knowledge';
import { conceptCoverage,scientificPath,studyOverview,filterEvidence,jointMeasurementRule,compositionMethodRule } from '../../src/domain/explore';
import { displayKnown } from '../../src/domain/display';
import { parseHash,hashFor } from '../../src/app/state';
import { filtersFromState } from '../../src/app/exploration';

test('All 41 focused Atlas paths resolve actual typed entities and noncausal edges',()=>{
 for(const e of kb.evidence){const path=scientificPath(kb,e.id);assert(path.supported);const ids=new Set(path.nodes.map(n=>n.id));assert.equal(ids.size,path.nodes.length);assert(path.nodes.some(n=>n.kind==='formulation'));assert(path.nodes.some(n=>n.kind==='concept'));assert(path.nodes.some(n=>n.kind==='context'));assert(path.nodes.some(n=>n.kind==='model'));
  for(const n of path.nodes){assert(Object.values(kb).filter(Array.isArray).some(rows=>(rows as Array<{id:string}>).some(r=>r.id===n.id)),n.id);assert(n.sourceIds.length);assert(n.sourceIds.every(id=>kb.sourceLocations.some(s=>s.id===id)));}
  for(const edge of path.edges){assert(ids.has(edge.from));assert(ids.has(edge.to));assert.equal(edge.causal,false);assert.equal(edge.semantics,'representation_or_provenance');}
  const p=kb.propositions.find(p=>p.id===e.propositionId)!;assert(path.edges.some(edge=>edge.from===p.predictorMeasurementId&&edge.to===p.responseMeasurementId&&edge.relation==='paired_with_outcome'));
 }
});
test('Reporting accounts and unknown IDs cannot masquerade as ecological Atlas paths',()=>{
 for(const id of ['ACCOUNT-D02-A','unknown','OBS-P02-survey']){const p=scientificPath(kb,id);assert(!p.supported);assert.equal(p.nodes.length,0);assert(p.reason);}
 const d=structuredClone(kb);d.measurements=d.measurements.filter(m=>m.id!=='ME-P02-quadrat-richness');assert(!scientificPath(d,'EV-P02-M3-native-richness').supported);
});
test('Coverage distinguishes joint experimental properties from independently manipulated richness',()=>{
 const r=conceptCoverage(kb,'C-native-richness','P01');assert.deepEqual(r.kinds,['joint']);assert.equal(r.directEvidenceIds.length,0);assert(r.relatedEvidenceIds.includes('EV-P01-establishment'));assert(r.ruleIds.includes(jointMeasurementRule.id));assert(r.explanation.includes('does not isolate'));
 const b=conceptCoverage(kb,'C-native-biomass','P01');assert(b.kinds.includes('joint'));assert(b.kinds.includes('investigated'));assert(b.directEvidenceIds.includes('EV-P01-within-LZ'));assert(!b.kinds.includes('manipulated'));
 assert.deepEqual(conceptCoverage(kb,'C-foodweb-manipulation','P01').kinds,['manipulated']);
});
test('Native biomass and coverage are composite components, not isolated Fan predictor effects',()=>{
 for(const concept of ['C-native-biomass','C-native-coverage']){const c=conceptCoverage(kb,concept,'P02');assert.deepEqual(c.kinds,['component']);assert.equal(c.directEvidenceIds.length,0);assert(c.relatedEvidenceIds.every(id=>kb.propositions.find(p=>p.id===kb.evidence.find(e=>e.id===id)!.propositionId)!.predictorMeasurementId.includes('performance')));assert(c.composites.length===2);assert.equal(c.empiricalStance,null);}
 assert(conceptCoverage(kb,'C-native-performance','P02').kinds.includes('investigated'));
});
test('Methodological composition coverage is supported by the accepted PCA record',()=>{
 const c=conceptCoverage(kb,'C-community-composition','P01');assert.deepEqual(c.kinds,['contextual']);assert(c.sourceIds.includes('SL-P01-pca-primary'));assert(c.ruleIds.includes(compositionMethodRule.id));assert.equal(c.relatedEvidenceIds.length,0);
});
test('Unmeasured concepts retain absence of measurement, not a neutral empirical stance',()=>{
 for(const id of ['C-competition','C-propagule-pressure'])for(const p of kb.publications){const c=conceptCoverage(kb,id,p.id);assert(c.kinds.includes('not_measured'));assert.equal(c.measurements.length,0);assert.equal(c.directEvidenceIds.length,0);assert.equal(c.empiricalStance,null);}
 assert(conceptCoverage(kb,'C-competition','P03').kinds.includes('contextual'));assert.deepEqual(conceptCoverage(kb,'C-native-biomass','P03').kinds,['not_measured']);
});
test('Coverage fails explicitly when required reviewed joint/method provenance is removed',()=>{
 const d=structuredClone(kb);d.observations=d.observations.filter(o=>![jointMeasurementRule.observationId,compositionMethodRule.observationId].some(id=>id===o.id));
 assert(conceptCoverage(d,'C-native-richness','P01').kinds.includes('unresolved'));assert(conceptCoverage(d,'C-community-composition','P01').kinds.includes('unresolved'));assert.deepEqual(conceptCoverage(kb,'made-up','P02').kinds,['unresolved']);
});
test('Every real matrix cell retains same-publication empirical references and valid locators',()=>{
 for(const c of kb.concepts)for(const p of kb.publications){const cell=conceptCoverage(kb,c.id,p.id);assert(cell.sourceIds.every(id=>kb.sourceLocations.some(s=>s.id===id&&(s.publicationId===p.id||s.publicationId===null&&kb.sourceArtifacts.some(a=>a.id===s.artifactId&&a.kind==='author_code_metadata')))));assert(cell.relatedEvidenceIds.every(id=>kb.evidence.some(e=>e.id===id&&e.publicationId===p.id)));}
});
test('Three-study overview derives exact memberships, source-linked populations and unresolved model n',()=>{
 const all=kb.publications.map(p=>studyOverview(kb,p.id)!);assert.deepEqual(all.map(s=>s.evidence.length),[4,13,24]);for(const s of all){assert.equal(s.universalStance,null);assert.equal(s.pooledEffect,null);assert(s.sourceIds.every(id=>kb.sourceLocations.some(loc=>loc.id===id)));assert(s.fittedSamples.every(m=>m.value!==null||!!m.missingReason));assert(s.formulations.every(f=>f.officialHierarchyMember===false));}
 assert(all[0]!.populations.some(x=>x.includes('24 tanks')));assert(all[1]!.populations.some(x=>x.includes('287 surveyed sites')));assert(all[2]!.populations.some(x=>x.includes('2622')));assert(all[1]!.fittedSamples.every(m=>m.value===null));assert.equal(studyOverview(kb,'invalid'),null);
});
test('Scientific filters use concepts, outcome, design, stance and uncertainty without counting accounts',()=>{
 assert.equal(filterEvidence(kb).length,41);assert.equal(filterEvidence(kb,{publication:'P02'}).length,13);assert.equal(filterEvidence(kb,{design:'manipulated_experiment'}).length,4);
 const performance=filterEvidence(kb,{publication:'P02',predictor:'C-native-performance'});assert.equal(performance.length,7);assert(!performance.some(e=>e.id.includes('native-richness')));
 assert.deepEqual(filterEvidence(kb,{publication:'P01',predictor:'C-niche-differentiation'}),[]);assert(filterEvidence(kb,{assessment:'non-significant'}).every(e=>e.significance==='reported_non_significant'));assert(filterEvidence(kb,{stance:'neutral'}).every(e=>e.hypothesisStance==='neutral'));assert(!filterEvidence(kb,{assessment:'unknown'}).some(e=>e.estimate.value==='0'));
});
test('Filtering does not mutate scientific coverage or turn hidden records into unmeasured concepts',()=>{
 const before=JSON.stringify(kb),coverage=conceptCoverage(kb,'C-native-performance','P02');filterEvidence(kb,{publication:'P01'});assert.deepEqual(conceptCoverage(kb,'C-native-performance','P02'),coverage);assert.equal(JSON.stringify(kb),before);
});
test('Deep-link state preserves pathway, cell, pair, source and shared filters across routes',()=>{
 const s=parseHash('#/observe?view=atlas&study=P02&evidence=EV-P02-M3-native-richness&predictor=C-native-richness&outcome=C-non-native-richness&node=ME-P02-quadrat-richness&concept=C-native-biomass&cell=P01&trail=4');const next=parseHash(hashFor(s,{route:'compare',compareView:'three'}));assert.equal(next.evidence,s.evidence);assert.equal(next.node,s.node);assert.equal(next.concept,s.concept);assert.equal(next.matrixPublication,'P01');assert.equal(next.trailStep,4);assert.deepEqual(filtersFromState(next),filtersFromState(s));assert.equal(next.compareView,'three');
 const bad=parseHash('#/observe?view=atlas&evidence=ACCOUNT-D02-A&predictor=made-up&concept=oops');assert(bad.recovered);assert.equal(bad.evidence,null);assert.equal(bad.predictor,'all');assert.equal(bad.concept,'C-native-richness');
});
test('Display states preserve zero, known none, explicit not-applicable, not-reported and unresolved',()=>{
 assert.equal(displayKnown({value:0,missingReason:null}).text,'0');assert.equal(displayKnown({value:'none',missingReason:null},'transformation').text,'No transformation reported');assert.equal(displayKnown({value:'not_applicable',missingReason:null}).status,'not_applicable');assert.equal(displayKnown({value:null,missingReason:'Not reported in inspected outputs.'}).status,'not_reported');assert.equal(displayKnown({value:null,missingReason:'Not applicable or not specified.'}).status,'unresolved');assert(displayKnown({value:null,missingReason:'Exact fitted count not established.'}).text.startsWith('Unresolved'));
});
