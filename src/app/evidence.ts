import { knowledge as kb } from '../data/knowledge';
import type { AppState } from './state';
export function contextSelection(id:string):Partial<AppState>{const e=kb.evidence.find(e=>e.id===id),p=kb.propositions.find(p=>p.id===e?.propositionId),c=kb.contexts.find(c=>c.id===p?.contextId);const interaction=kb.evidence.find(x=>x.publicationId==='P02'&&x.coefficientRole==='interaction'&&(x.id===id||x.relatedEvidenceIds.includes(id)));return {route:'context',contextView:'lab',publication:e?.publicationId??'P02',evidence:e?.id??null,relationship:null,...(interaction?{interaction:interaction.id,z:0}:{}),...(e?.publicationId==='P03'?{fishRealm:c?.realm.value??'global',fishOutcome:kb.measurements.find(m=>m.id===p?.responseMeasurementId)?.conceptId==='C-historical-occurrence'?'occurrence':'richness'}:{})};}
export const words=(s:string)=>s.replaceAll('_',' ');
// Presentation labels only: stored classifications and source audit text stay unchanged.
export const annotationLabel=(s:string)=>s==='candidate_ai_assisted'?'Candidate annotation, with AI assistance':s==='expert'?'Original expert annotation':words(s);
export const verificationLabel=(s:string)=>s==='verified'?'Checked against the original publication':words(s);
const stanceLabels:Record<string,string>={supports:'Evidence consistent with the tested prediction',contradicts:'Evidence runs against the tested prediction',neutral:'Evidence does not resolve the tested prediction',not_applicable:'Prediction assessment not applicable'};
export const stanceLabel=(s:string)=>stanceLabels[s]??words(s);
export const sourceReviewLabel=(s:string)=>s==='Accepted Phase 0 source transcription/figure review; not statistical replication.'?'Checked against the original publication: reported text or figure reviewed; the authors’ statistical models were not reproduced.':s==='Targeted author-code text inspection in Phase 0; no execution.'?'Checked against author-code text; the code was not executed.':s;
export const citation=(id:string)=>{const p=kb.publications.find(x=>x.id===id);return p?`${p.authors[0]!.split(' ').at(-1)} et al. (${p.year})`:id;};
export function evidenceView(id:string) {
 const evidence=kb.evidence.find(x=>x.id===id);if(!evidence)return null;
 const proposition=kb.propositions.find(x=>x.id===evidence.propositionId)!,publication=kb.publications.find(x=>x.id===evidence.publicationId)!;
 const predictor=kb.measurements.find(x=>x.id===proposition.predictorMeasurementId)!,response=kb.measurements.find(x=>x.id===proposition.responseMeasurementId)!;
 const context=kb.contexts.find(x=>x.id===proposition.contextId)!,model=kb.models.find(x=>x.id===proposition.modelId)!,formulation=kb.formulations.find(x=>x.id===proposition.formulationId)!;
 return {evidence,proposition,publication,predictor,response,context,model,formulation,estimate:kb.numericFacts.find(x=>x.id===evidence.estimate.value),pValue:kb.numericFacts.find(x=>x.id===evidence.pValue.value)};
}
export function estimateLabel(id:string) {
 const f=evidenceView(id)?.estimate;if(f?.value===null||f?.value===undefined)return 'Not reported';
 const original=f.originalRepresentation??String(f.value);return f.value>0?(original.startsWith('+')?original:'+'+original):original.replace('-','−');
}
export function pValueLabel(f:{operator:string|null;originalRepresentation:string|null;value:number|null}|undefined) {
 if(!f||f.value===null)return null;
 const representation=f.originalRepresentation??String(f.value);
 return 'p '+(/^[<>=]/.test(representation)?representation:(f.operator??'=')+' '+representation);
}
export function recordLabel(id:string) {
 const v=evidenceView(id);return v?`${v.predictor.originalTerminology} → ${v.response.originalTerminology} · ${v.model.label}`:kb.observations.find(x=>x.id===id)?.text??id;
}
