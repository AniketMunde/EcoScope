import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { knowledge as kb } from '../../src/data/knowledge';
import { conditionalSlope, establishmentContract, tianContextContract } from '../../src/domain/context';
import { checkPublicPackage } from '../../scripts/public-data';
import { validateKnowledge } from '../../src/domain/validate';

test('Dzialowski contract exposes observed counts and the experimental cross, never tank-level pseudo-data',()=>{
  const c=establishmentContract(kb);assert.equal(c.kind,'observed_aggregates');assert.deepEqual(c.treatments.map(t=>[t.treatment,t.successes.value,t.total.value]),[['LZ',4,8],['AZ',0,8],['IP',0,8]]);
  assert.equal(c.totalTanks.value,24);assert.equal(c.replicatesPerCombination.value,4);assert.equal(c.nutrientLevels.value,2);assert.equal(c.individualTankObservations,null);
  assert(c.constraints.some(s=>s.includes('Joint richness/biomass')));assert(c.definition.definition.includes('initial stocking density'));
});
test('Fan conditional algebra derives its value from source-linked inputs',()=>{
  for(const z of [-1,0,1]){const r=conditionalSlope(kb,'DEMO-P02-M4',z);assert(Math.abs(r.value-(-0.09+0.20*z))<1e-12);assert.equal(r.kind,'candidate_derived');
    assert.equal(r.formula,'beta_main + beta_interaction * standardized_environment');assert.equal(r.inputNumericFactIds.length,2);assert.equal(r.hypotheticalInput.role,'hypothetical_standardized_environment');assert(r.assumptions.length>=3);assert(r.sourceLocationIds.length);}
});
test('Conditional algebra never manufactures confidence bands or intervention forecasts',()=>{
  const r=conditionalSlope(kb,'DEMO-P02-M4',1);assert.equal(r.confidenceBand,null);assert.equal(r.interventionForecast,null);assert.equal(r.validatedPredictionSurface,false);
  assert.throws(()=>conditionalSlope(kb,'DEMO-P02-M4',1,{confidenceBand:true} as never),/covariance/);
  assert.throws(()=>conditionalSlope(kb,'DEMO-P02-M4',1,{purpose:'intervention_forecast'} as never),/intervention forecasts/);
});
test('Unknown demo, nonfinite inputs and mismatched coefficients are rejected',()=>{
  assert.throws(()=>conditionalSlope(kb,'missing-demo',0),/No verified/);assert.throws(()=>conditionalSlope(kb,'DEMO-P02-M4',NaN),/finite/);
  const d=structuredClone(kb);d.evidence.find(e=>e.id==='EV-P02-M4-interaction')!.relatedEvidenceIds=[];assert.throws(()=>conditionalSlope(d,'DEMO-P02-M4',0),/same model/);
});
test('Tian contract retains global/regional adjustments, exact labels and distinct edge semantics',()=>{
  const c=tianContextContract(kb);assert.equal(c.globalModels.length,2);assert.equal(c.regionalModels.length,12);assert.equal(c.regionalLabels.length,12);assert.equal(c.basinValues,null);
  assert.equal(c.causalEdges.filter(e=>e.semantics==='reported_SEM_path').length,2);assert.equal(c.causalEdges.filter(e=>e.semantics==='reported_covariance'&&!e.directed).length,4);
  const near=kb.numericFacts.find(n=>n.id==='NUM-P03-Nearctic-richness-MNFD')!;assert.equal(near.value,46);assert(near.disputedBy.includes('D03'));
});
test('Every reported regional importance label has an actual figure location',()=>{
  const nums=kb.numericFacts.filter(n=>n.field.startsWith('relative coefficient importance '));assert.equal(nums.length,36);
  for(const n of nums)assert(n.sourceIds.some(id=>kb.sourceLocations.some(s=>s.id===id&&s.pdfPage===7&&s.figure==='4')));
});
test('Reviewed public package contains exactly one normalized JSON asset',()=>{
  assert.deepEqual(checkPublicPackage([{path:'data/knowledge-base.json',content:readFileSync('data/knowledge-base.json','utf8')}]),[]);
});
test('Original PDFs, workbook, screenshots, code, raw data, private logs and traversal paths are rejected',()=>{
  for(const path of ['Research/publications/paper.pdf','workbook.xlsx','screenshot.png','Bioresistence.R','raw.csv','Research/private/log.json','../knowledge-base.json','C:/Users/example/data.json','data\\knowledge-base.json'])
    assert(checkPublicPackage([{path,content:'{}'}]).length,path);
  assert(checkPublicPackage([]).length);
});
test('Private paths, local usernames in filesystem paths and embedded asset payloads cannot enter public data',()=>{
  for(const injected of ['C:\\Users\\local-person\\private.pdf','/Users/local-person/secret','file:///private.pdf','Research/private/raw.txt','data:image/png;base64,abc']){
    const d=structuredClone(kb);d.scientificScope=injected;assert(validateKnowledge(d).issues.some(i=>i.code==='private_boundary'),injected);
    assert(checkPublicPackage([{path:'data/knowledge-base.json',content:JSON.stringify(d)}]).length);
  }
});
test('Public DOI and source URLs remain valid references, not private path matches',()=>assert(validateKnowledge(kb).valid));
test('Application data entry point imports neither audit crosswalk nor private files or assets',()=>{
  const entry=readFileSync('src/data/knowledge.ts','utf8');assert(!entry.includes('crosswalk'));assert(!entry.includes('audit/'));assert(!entry.includes('Research/'));
  assert(!entry.includes('node:fs'));assert(entry.includes('data/knowledge-base.json'));
});
test('Scientific core has no UI, LLM or network runtime dependencies',()=>{
  const packageJson=JSON.parse(readFileSync('package.json','utf8'));assert(packageJson.dependencies.zod);assert(!packageJson.dependencies.openai);
  for(const file of readdirSync('src/domain')){const text=readFileSync('src/domain/'+file,'utf8');assert(!/\bfetch\(|https?:\/\/|from ['"]react|openai|embedding/i.test(text),file);}
  // Phase 2 authorizes React presentation; scientific modules remain independent.

});
