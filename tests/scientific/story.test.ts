import { test } from 'node:test';
import assert from 'node:assert/strict';
import { knowledge as kb } from '../../src/data/knowledge';
import { featuredEvidenceIds,storyExperiment,storySource,storyDestinations,synthesisClaims } from '../../src/features/overview/story';
import { estimateLabel } from '../../src/app/evidence';
import { compare } from '../../src/domain/compare';
import { parseHash,hashFor } from '../../src/app/state';

test('Overview treatment counts reconcile the actual three groups without inventing tank observations',()=>{
 const experiment=storyExperiment();assert.deepEqual(experiment.rows.map(r=>[r.treatment,r.successes,r.total]),[['LZ',4,8],['AZ',0,8],['IP',0,8]]);assert.equal(experiment.individualTankObservations,null);
 for(const r of experiment.rows)assert(r.numericFactIds.every(id=>kb.numericFacts.some(n=>n.id===id&&n.sourceIds.length)));
});
test('Featured coefficients and unavailable Tian estimates retain accepted source-backed representations',()=>{
 assert.deepEqual(['EV-P02-M3-native-richness','EV-P02-M5-native-richness','EV-P02-M3-native-performance','EV-P02-M4-native-richness','EV-P02-M4-interaction'].map(estimateLabel),['+0.24','−0.15','−0.58','−0.09','+0.20']);
 for(const id of ['EV-P03-native-occurrence','EV-P03-niche-occurrence']){const e=kb.evidence.find(e=>e.id===id)!;assert.equal(kb.numericFacts.find(n=>n.id===e.estimate.value)!.value,null);}
});
test('Every featured result and synthesis claim resolves to its own publication and precise source',()=>{
 for(const id of [...featuredEvidenceIds,...synthesisClaims.flatMap(c=>c.ids)]){const e=kb.evidence.find(e=>e.id===id)!;const s=kb.sourceLocations.find(s=>s.id===storySource(id))!;assert.equal(s.publicationId,e.publicationId);assert(s.pdfPage);assert(s.section||s.table||s.figure);}
});
test('Narrative comparisons retain the accepted scientific classifications and no-pooling boundary',()=>{
 for(const key of ['outcomes','performance','niche']){const p=storyDestinations[key]!;const r=compare(kb,p.left!,p.right!);assert.equal(r.pooling.allowed,false);assert.equal(r.dimensions.directionAndUncertainty.ecologicalContradictionEstablished,false);}
 assert.equal(storyDestinations.environment!.z,0);assert.equal(storyDestinations.environment!.interaction,'EV-P02-M4-interaction');
});
test('Overview is the default while all workspace selections and source deep links round trip',()=>{
 assert.equal(parseHash('').route,'overview');assert.equal(parseHash('#/overview').recovered,false);
 for(const target of Object.values(storyDestinations)){const s=parseHash(hashFor(parseHash(''),target));assert.equal(s.route,target.route);if(target.left)assert.equal(s.left,target.left);if(target.evidence)assert.equal(s.evidence,target.evidence);}
 const source=storySource('EV-P02-M3-native-richness');const s=parseHash(hashFor(parseHash(''),{source}));assert.equal(s.route,'overview');assert.equal(s.source,source);
});
