import { test,afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
const { JSDOM }=require('jsdom');
const dom=new JSDOM('<!doctype html><html><body></body></html>',{url:'http://localhost/'});
Object.assign(globalThis,{window:dom.window,document:dom.window.document,HTMLElement:dom.window.HTMLElement,IS_REACT_ACT_ENVIRONMENT:true});
Object.defineProperty(globalThis,'navigator',{value:dom.window.navigator,configurable:true});
const {render,cleanup,fireEvent,within}=require('@testing-library/react');
const {HypothesisPrism}=require('../../src/components/HypothesisPrism');
const {ComparisonInsight}=require('../../src/components/ComparisonInsight');
const {EvidenceLane}=require('../../src/features/compare/Compare');
const {SourceButton}=require('../../src/components/SourceInspector');
import { knowledge as kb } from '../../src/data/knowledge';
import { compare } from '../../src/domain/compare';
import { estimateLabel,pValueLabel } from '../../src/app/evidence';
import { parseHash,hashFor } from '../../src/app/state';
import { useState } from 'react';
import { ScientificFilters } from '../../src/components/ScientificFilters';
import { SourceAccountComparison } from '../../src/components/SourceAccountComparison';
import { Historical } from '../../src/features/observe/Historical';
afterEach(()=>cleanup());

const {Publications}=require('../../src/features/sources/Publications');
const {PublicationLinks}=require('../../src/components/PublicationLinks');
test('Publication Library shows all three titles, access distinctions, DOI fallbacks and safe external actions',()=>{
 const v=render(h(Publications));assert.equal(v.getAllByRole('article').length,3);
 for(const p of kb.publications){assert(v.getByRole('heading',{name:p.title,exact:true}));assert.equal(v.getByRole('link',{name:'DOI: '+p.doi+' ↗'}).getAttribute('href'),'https://doi.org/'+p.doi);}
 assert.equal(v.getAllByRole('link',{name:/Read original paper/}).length,3);
 for(const a of v.container.querySelectorAll('a')){assert.equal(a.target,'_blank');assert(a.rel.includes('noopener'));assert(a.rel.includes('noreferrer'));}
 assert(v.container.textContent.includes('External author-hosted PDF'));assert(v.container.textContent.includes('access may require a subscription'));assert.equal(v.container.querySelectorAll('iframe,embed,object,img').length,0);
});
test('Publication actions expose a page fragment only for the matching extraction version',()=>{
 const v=render(h(PublicationLinks,{publicationId:'P01',pdfPage:5}));assert(v.getByRole('link',{name:/Open PDF at referenced page/}).href.endsWith('#page=5'));
 cleanup();const other=render(h(PublicationLinks,{publicationId:'P03',pdfPage:6}));assert.equal(other.queryByRole('link',{name:/Open PDF at referenced page/}),null);
 cleanup();const historical=render(h(PublicationLinks,{publicationId:'Hi-Knowledge',pdfPage:1}));assert.equal(historical.container.textContent,'');
});

const {Experimental}=require('../../src/features/context/Experimental');
const {Environment}=require('../../src/features/context/Environment');
const {Inference}=require('../../src/features/context/Inference');
const {Sources}=require('../../src/features/sources/Sources');
const {ThreeStudy}=require('../../src/features/compare/ThreeStudy');
function advancedHarness(Component:any,hash:string){return function Harness(){const [state,setState]=useState(()=>parseHash(hash));return h(Component,{state,navigate:(patch:any)=>setState(s=>({...s,...patch})),onSource:()=>{}});};}

test('Experimental controls expose source-linked nutrient aggregates and the actual crossed design',()=>{
 const v=render(h(advancedHarness(Experimental,'#/context?study=P01')));fireEvent.change(v.getByLabelText('Phosphorus supply selection'),{target:{value:'high'}});assert(v.getByRole('img',{name:/LZ: 2 establishments in 4 tanks/}));fireEvent.click(v.getByRole('button',{name:'Treatment design',exact:true}));assert(v.getByRole('img',{name:/24 tanks: 3 food webs crossed with 2 phosphorus levels/}));assert(v.container.textContent.includes('not a particular tank'));
});
test('Environmental selector, numeric alternative and reset use the chosen scientific pair',()=>{
 const v=render(h(advancedHarness(Environment,'#/context?study=P02')));fireEvent.change(v.getByLabelText('Reported interaction relationship'),{target:{value:'EV-P02-M5-interaction'}});fireEvent.change(v.getByLabelText('Numeric hypothetical coordinate z'),{target:{value:'1'}});assert(v.getByRole('status',{name:'Illustrative slope result'}).textContent.includes('-0.130'));fireEvent.click(v.getByRole('button',{name:'Reset illustration'}));assert(v.getByRole('status',{name:'Illustrative slope result'}).textContent.includes('-0.200'));assert(v.container.textContent.includes('not a real TLI'));
});
test('Covariance inspection retains a nondirectional visual and source semantics',()=>{
 const v=render(h(advancedHarness(Inference,'#/context?study=P03&contextView=inference&inferenceType=reported_covariance')));assert(v.getByText('Nondirectional / no arrow'));assert.equal(v.container.querySelector('.typed-connection path[marker-end]'),null);fireEvent.click(v.getByRole('button',{name:/Source node/}));assert(v.getByRole('complementary',{name:'Relationship inspection'}).textContent.includes('Phylogenetic'));
});
test('Integrity selection exposes preserved source accounts, scientific fields and resolution state',()=>{
 const v=render(h(advancedHarness(Sources,'#/sources?sourceView=integrity')));fireEvent.click(v.getByRole('button',{name:'D07',exact:true}));const panel=v.getByRole('region',{name:'Selected source integrity issue'});assert(panel.textContent.includes('Main text log(x+1)'));assert(panel.textContent.includes('Application impact'));assert(panel.textContent.includes('Verification:'));assert(v.getByRole('button',{name:'Compare D07 reporting accounts'}));
});
test('Three-study findings are available before expanding scientific methods and populations',()=>{
 const v=render(h(advancedHarness(ThreeStudy,'#/compare?mode=three')));assert.equal(v.getAllByRole('button',{name:'Investigate pairwise'}).length,3);const details=v.container.querySelector('details.study-methods');assert(details&&!details.open);fireEvent.click(v.getByText('Compare scientific definitions, contexts & methods'));assert(details.open);assert(v.getByText('24 tanks; three food webs x two phosphorus levels x four replicates'));
});
test('Prism has an equivalent three-study button navigation and describes conceptual paths',()=>{
 let selected='';const v=render(h(HypothesisPrism,{selected:'P02',onSelect:(id:string)=>selected=id}));assert.equal(v.getAllByRole('button').length,3);assert.equal(v.getByRole('button',{name:/Fan/}).getAttribute('aria-pressed'),'true');fireEvent.click(v.getByRole('button',{name:/Tian/}));assert.equal(selected,'P03');assert(v.getAllByRole('img').some((img:HTMLElement)=>img.textContent?.includes('multiple variables')));
});
test('Default insight is scientific and technical safeguards are collapsed',()=>{
 const r=compare(kb,'EV-P02-M3-native-richness','EV-P02-M5-native-richness');const v=render(h(ComparisonInsight,{result:r,onSource:()=>{}}));assert(v.getByRole('heading',{name:'Same predictor. Different invasion outcome.'}));const details=v.container.querySelectorAll('details');assert(details.length>=3);assert([...details].every((d:any)=>!d.open));assert(v.getByText('R-no-pooling'));
});
test('Evidence lane renders exact signed coefficient, inequality and precise source action',()=>{
 let source='';const v=render(h(EvidenceLane,{id:'EV-P02-M3-native-richness',side:'A',onSource:(id:string)=>source=id}));assert(v.getByText('+0.24'));assert(v.getByText('p <0.001'));fireEvent.click(v.getByRole('button',{name:/Source A/}));assert.equal(source,'SL-P02-M3-native-richness-primary');assert(!v.container.textContent.includes('++0.24'));
});
test('Unavailable numerical estimate is explicit and never rendered as zero',()=>{
 const v=render(h(EvidenceLane,{id:'EV-P03-niche-richness',side:'A',onSource:()=>{}}));assert(v.getByText('Not reported'));assert(v.getByText('Exact estimate unavailable'));
});
test('Source action passes the stable identifier without embedding an asset',()=>{
 let id='';const v=render(h(SourceButton,{id:'SL-BR-definition',onOpen:(s:string)=>id=s}));fireEvent.click(v.getByRole('button'));assert.equal(id,'SL-BR-definition');assert.equal(v.container.querySelectorAll('iframe,embed,img').length,0);
});
test('Hash state preserves pair, study, filters, formulation and precise source across destinations',()=>{
 const s=parseHash('#/compare?scenario=E&study=P03&filter=significant&source=SL-BR-definition');assert.equal(s.left,'EV-P02-M1-native-richness');const next=parseHash(hashFor(s,{route:'sources'}));assert.equal(next.route,'sources');assert.equal(next.source,'SL-BR-definition');assert.equal(next.left,s.left);assert.equal(next.filter,'significant');assert.equal(next.publication,'P03');
});
test('Malformed routes and unavailable scientific records recover to valid selections',()=>{
 const s=parseHash('#/admin?left=made-up&right=unknown&source=private.pdf');assert(s.recovered);assert.equal(s.route,'overview');assert.equal(s.source,null);assert.equal(s.left,'EV-P02-M3-native-richness');assert.equal(s.right,'EV-P02-M5-native-richness');
});
test('Numerical display preserves a single sign and p-value inequality',()=>{
 assert.equal(estimateLabel('EV-P02-M3-native-richness'),'+0.24');assert.equal(estimateLabel('EV-P02-M5-native-richness'),'−0.15');assert.equal(pValueLabel({value:.001,operator:'<',originalRepresentation:'<0.001'}),'p <0.001');assert.equal(pValueLabel({value:1,operator:'=',originalRepresentation:'1.0'}),'p = 1.0');assert.equal(pValueLabel({value:null,operator:null,originalRepresentation:null}),null);
});
test('Scientific filters change the actual eligible records and reset coherently',()=>{
 function Harness(){const [state,setState]=useState(()=>parseHash(''));return h(ScientificFilters,{state,navigate:patch=>setState(s=>({...s,...patch}))});}
 const v=render(h(Harness));assert(v.getByRole('status').textContent.includes('41 of 41'));fireEvent.change(v.getByLabelText('Publication',{exact:true}),{target:{value:'P02'}});assert(v.getByRole('status').textContent.includes('13 of 41'));fireEvent.change(v.getByLabelText('Predictor concept',{exact:true}),{target:{value:'C-native-performance'}});assert(v.getByRole('status').textContent.includes('7 of 41'));fireEvent.click(v.getByRole('button',{name:'Reset filters'}));assert(v.getByRole('status').textContent.includes('41 of 41'));
});
test('Reporting accounts have a provenance comparison rather than H–O–C–E ecological lanes',()=>{
 const v=render(h(SourceAccountComparison,{left:'ACCOUNT-D02-A',right:'ACCOUNT-D02-B',onSource:()=>{}}));assert(v.getByRole('heading',{name:'Inspect the reporting accounts'}));assert(v.container.textContent.includes('not empirical contradiction'));assert.equal(v.container.querySelectorAll('.hoce').length,0);assert.equal(v.getAllByRole('button').length,2);
});
test('Historical hierarchy preserves separate source accounts, branch units and original vocabulary',()=>{
 const v=render(h(Historical,{state:parseHash(''),navigate:()=>{},onSource:()=>{}}));assert(v.getByRole('heading',{name:'Historical hierarchy & expert annotation'}));assert(v.container.textContent.includes('155'));assert(v.container.textContent.includes('154'));assert.equal(v.container.querySelectorAll('.hierarchy-branches article').length,9);assert(v.container.textContent.includes('Supported'));assert(v.container.textContent.includes('non-exclusive branch'));
});


const { Overview }=require('../../src/features/overview/Overview');
test('Overview exposes the ecological question, candidate contribution and preserved hypothesis paraphrase',()=>{
 const v=render(h(Overview,{state:parseHash(''),navigate:()=>{},onSource:()=>{}}));
 assert(v.getByRole('heading',{name:/Does biodiversity protect freshwater ecosystems/}));
 assert(v.getByRole('heading',{name:'How EcoScope works',exact:true}));
 assert(v.container.textContent.includes(kb.hypotheses[0]!.definitionParaphrase));
 assert.equal(v.getByText(kb.hypotheses[0]!.definitionParaphrase,{exact:true}).closest('details'),null);
 for(const name of ['Native community structure matters for establishment.','Different invasion measurements produce different findings.','Species richness and community performance are distinct concepts.','Nutrient context modifies the reported relationship.'])assert(v.getByRole('heading',{name,exact:true}));
 assert(v.container.textContent.includes('Qualitative schematic of the reported direction change'));
 assert(v.container.textContent.includes('No fitted predictions, observed nutrient values, effect magnitudes or intervention forecast.'));
 assert(v.container.textContent.includes('ChatGPT and Codex'));assert(v.container.textContent.includes('No LLM runs in the application'));
});
test('Overview actions enter the actual scientific comparison and environmental record',()=>{
 const patches:any[]=[];const v=render(h(Overview,{state:parseHash(''),navigate:(p:any)=>patches.push(p),onSource:()=>{}}));
 fireEvent.click(v.getByRole('button',{name:'Compare these outcomes',exact:true}));assert.equal(patches.at(-1).left,'EV-P02-M3-native-richness');assert.equal(patches.at(-1).right,'EV-P02-M5-native-richness');
 fireEvent.click(v.getByRole('button',{name:'Open Environmental Context Lens',exact:true}));assert.equal(patches.at(-1).interaction,'EV-P02-M4-interaction');assert.equal(patches.at(-1).z,0);
});
test('Overview exact source actions resolve the actual primary locator',()=>{
 const opened:string[]=[];const v=render(h(Overview,{state:parseHash(''),navigate:()=>{},onSource:(id:string)=>opened.push(id)}));
 fireEvent.click(v.getByRole('button',{name:/Inspect richness source/}));const source=kb.sourceLocations.find(s=>s.id===opened[0])!;
 assert.equal(source.pdfPage,6);assert.equal(source.printedPage,'86');assert.equal(source.table,'2');assert.equal(source.row,'R_native_quadrat');
 fireEvent.click(v.getByRole('button',{name:/Inspect Figure 4b source/}));const figure=kb.sourceLocations.find(s=>s.id===opened[1])!;assert.equal(figure.figure,'4');assert.equal(figure.panel,'b');assert.equal(figure.pdfPage,9);
});

test('Comparison labels explain source checks and prediction stance while preserving recorded codes',()=>{
 const v=render(h(EvidenceLane,{id:'EV-P02-M3-native-richness',side:'A',onSource:()=>{}}));
 assert(v.container.textContent.includes('Evidence runs against the tested prediction'));
 assert(v.container.textContent.includes('Exact model sample size unavailable'));
 fireEvent.click(v.getByText('Measurement & model details',{exact:true}));
 assert(v.container.textContent.includes('Candidate annotation, with AI assistance'));
 assert(v.container.textContent.includes('Checked against the original publication'));
 assert(v.getByText(/Stance: contradicts\. Verification: verified\. Annotation: candidate_ai_assisted/).closest('details'));
 cleanup();const supported=render(h(EvidenceLane,{id:'EV-P02-M5-native-richness',side:'B',onSource:()=>{}}));assert(supported.container.textContent.includes('Evidence consistent with the tested prediction'));
});
