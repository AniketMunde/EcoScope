import { knowledge as kb } from '../data/knowledge';
import { researchSelections } from './scenarios';
import { inferenceRelationships,relationshipGrammar } from '../domain/inference';
export type AdvancedState={contextView:'lab'|'inference'|'across';expMode:'evidence'|'design';nutrient:'overall'|'low'|'high';interaction:string;z:number;fishRealm:string;fishOutcome:'richness'|'occurrence';inferenceType:string;inferenceModel:string;relationship:string|null;inferenceFocus:'edge'|'from'|'to';issue:string;sourceView:'publications'|'integrity'|'locations'|'claims'|'annotation'};
export const advancedDefaults:AdvancedState={contextView:'lab',expMode:'evidence',nutrient:'overall',interaction:'EV-P02-M4-interaction',z:0,fishRealm:'global',fishOutcome:'richness',inferenceType:'all',inferenceModel:'all',relationship:null,inferenceFocus:'edge',issue:'D02',sourceView:'publications'};
const advancedOptions:Record<string,string[]>={contextView:['lab','inference','across'],expMode:['evidence','design'],nutrient:['overall','low','high'],interaction:kb.evidence.filter(e=>e.publicationId==='P02'&&e.coefficientRole==='interaction').map(e=>e.id),fishRealm:['global',...kb.contexts.filter(c=>c.publicationId==='P03'&&c.realm.value).map(c=>c.realm.value!)],fishOutcome:['richness','occurrence'],inferenceType:['all',...Object.keys(relationshipGrammar)],inferenceModel:['all',...kb.models.map(m=>m.id)],inferenceFocus:['edge','from','to'],issue:kb.discrepancies.map(d=>d.id),sourceView:['publications','integrity','locations','claims','annotation']};
export const routes=['overview','observe','compare','context','sources'] as const;
export type Route=typeof routes[number];
export type AppState=AdvancedState&{route:Route;publication:string;left:string;right:string;source:string|null;filter:string;formulation:string|null;recovered:boolean;
 observeView:'overview'|'atlas'|'matrix'|'history';compareView:'pair'|'three';evidence:string|null;concept:string;matrixPublication:string;node:string|null;
 scope:string;predictor:string;outcome:string;design:string;stance:string;trailStep:number|null};
const validEvidence=(id:string|null)=>!!id&&(kb.evidence.some(x=>x.id===id)||kb.observations.some(x=>x.id===id&&x.kind==='source_account'));
export function parseHash(hash:string):AppState {
 const [path,query]=hash.replace(/^#\/?/,'').split('?');const p=new URLSearchParams(query);
 const knownRoute=routes.includes(path as Route),route=knownRoute?path as Route:'overview';
 const selection=researchSelections.find(s=>s.id===p.get('scenario'))??researchSelections[0];
 const left=p.get('left'),right=p.get('right'),source=p.get('source'),publication=p.get('study'),filter=p.get('filter'),formulation=p.get('formulation');
 const evidence=p.get('evidence'),concept=p.get('concept'),node=p.get('node'),view=p.get('view'),mode=p.get('mode');
 const valid=(key:string,ids:string[],fallback='all')=>ids.includes(p.get(key)??'')?p.get(key)!:fallback;
 const allowedFilters:Record<string,string[]>={scope:kb.publications.map(p=>p.id),predictor:kb.concepts.map(c=>c.id),outcome:kb.concepts.map(c=>c.id),design:['manipulated_experiment','observational_survey','historical_observational'],stance:['supports','contradicts','neutral','not_applicable']};
 const invalidFilter=Object.entries(allowedFilters).some(([key,ids])=>!!p.get(key)&&p.get(key)!=='all'&&!ids.includes(p.get(key)!));
 const advanced={...advancedDefaults};let invalidAdvanced=false;
 for(const [key,values] of Object.entries(advancedOptions)){const value=p.get(key);if(value){if(values.includes(value))(advanced as unknown as Record<string,unknown>)[key]=value;else invalidAdvanced=true;}}
 if(p.has('z')){const z=Number(p.get('z'));if(Number.isFinite(z)&&Math.abs(z)<=1)advanced.z=z;else invalidAdvanced=true;}
 const edge=p.get('relationship');if(edge){if(inferenceRelationships(kb,publication??'P02',evidence).some(e=>e.id===edge))advanced.relationship=edge;else invalidAdvanced=true;}
 if(advanced.inferenceModel!=='all'&&!inferenceRelationships(kb,publication??'P02',evidence).some(e=>e.modelId===advanced.inferenceModel&&(advanced.inferenceType==='all'||e.kind===advanced.inferenceType))){advanced.inferenceModel='all';invalidAdvanced=true;}
 return {...advanced,route,publication:kb.publications.some(x=>x.id===publication)?publication!:'P02',left:validEvidence(left)?left!:selection.left,right:validEvidence(right)?right!:selection.right,
 source:kb.sourceLocations.some(x=>x.id===source)?source:null,filter:['all','significant','non-significant','not_separately_quantified','unknown'].includes(filter??'')?filter!:'all',formulation:kb.formulations.some(x=>x.id===formulation)?formulation:null,
 observeView:['overview','atlas','matrix','history'].includes(view??'')?view as AppState['observeView']:'overview',compareView:mode==='three'?'three':'pair',
 evidence:kb.evidence.some(e=>e.id===evidence)?evidence:null,concept:kb.concepts.some(c=>c.id===concept)?concept!:'C-native-richness',matrixPublication:valid('cell',kb.publications.map(p=>p.id),'P02'),
 node:node&&Object.values(kb).filter(Array.isArray).some(rows=>(rows as Array<{id:string}>).some(r=>r.id===node))?node:null,
 scope:valid('scope',kb.publications.map(p=>p.id)),predictor:valid('predictor',kb.concepts.map(c=>c.id)),outcome:valid('outcome',kb.concepts.map(c=>c.id)),design:valid('design',['manipulated_experiment','observational_survey','historical_observational']),stance:valid('stance',['supports','contradicts','neutral','not_applicable']),
 trailStep:/^[1-7]$/.test(p.get('trail')??'')?Number(p.get('trail')):null,
 recovered:invalidAdvanced||invalidFilter||!!path&&!knownRoute||!!left&&!validEvidence(left)||!!right&&!validEvidence(right)||!!source&&!kb.sourceLocations.some(x=>x.id===source)||!!evidence&&!kb.evidence.some(e=>e.id===evidence)||!!concept&&!kb.concepts.some(c=>c.id===concept)||!!view&&!['overview','atlas','matrix','history'].includes(view)||!!mode&&!['pair','three'].includes(mode)};
}
export function hashFor(state:AppState,patch:Partial<AppState>={}) {
 const s={...state,...patch},p=new URLSearchParams({study:s.publication,left:s.left,right:s.right});
 if(s.publication!==state.publication){if(patch.relationship===undefined)s.relationship=null;if(patch.inferenceModel===undefined)s.inferenceModel='all';}
 if(s.source)p.set('source',s.source);if(s.filter!=='all')p.set('filter',s.filter);if(s.formulation)p.set('formulation',s.formulation);
 if(s.observeView!=='overview')p.set('view',s.observeView);if(s.compareView!=='pair')p.set('mode',s.compareView);if(s.evidence)p.set('evidence',s.evidence);
 if(s.concept!=='C-native-richness')p.set('concept',s.concept);if(s.matrixPublication!=='P02')p.set('cell',s.matrixPublication);if(s.node)p.set('node',s.node);
 for(const key of ['scope','predictor','outcome','design','stance'] as const)if(s[key]!=='all')p.set(key,s[key]);if(s.trailStep!==null)p.set('trail',String(s.trailStep));
 for(const key of Object.keys(advancedDefaults) as Array<keyof AdvancedState>)if(s[key]!==null&&s[key]!==advancedDefaults[key])p.set(key,String(s[key]));
 return '#/'+s.route+'?'+p.toString();
}
