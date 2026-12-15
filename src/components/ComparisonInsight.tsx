import type { ComparisonResult } from '../domain/compare';
import { presentComparison, measurementLabels } from '../domain/presentation';
import { knowledge as kb } from '../data/knowledge';
import { SourceButton } from './SourceInspector';
import { words } from '../app/evidence';
export function ComparisonInsight({result,onSource,compact=false,summaryOnly=false,detailsOnly=false}:{result:ComparisonResult;onSource:(id:string)=>void;compact?:boolean;summaryOnly?:boolean;detailsOnly?:boolean}) {
 const p=presentComparison(kb,result),d=result.dimensions;
 return <section className="comparison-insight" aria-label={detailsOnly?'Scientific comparison details':undefined} aria-labelledby={detailsOnly?undefined:compact?'preview-insight':'comparison-insight'}>
  {!detailsOnly&&<>
  <div className="insight-label"><span className="eyebrow">Scientific reading</span><span className="status">{p.classification}</span></div>
  <h2 id={compact?'preview-insight':'comparison-insight'}>{p.primary}</h2>
  <ul className="insight-reasons">{p.reasons.slice(0,compact?2:undefined).map(text=><li key={text}>{text}</li>)}</ul>
  </>}
  {!compact&&!summaryOnly&&<>
   <div className="assessment-strip"><div><span>Concepts</span><strong>{words(d.explanatoryConcepts.relationship)}</strong></div><div><span>Numerical comparison</span><strong>{words(d.statisticalEstimand.status)}</strong></div><div><span>Analytical samples</span><strong>{words(d.ecologicalContext.modelSpecific.analyticalSample)}</strong></div></div>
   <details className="scientific-details"><summary>Why these findings compare this way</summary><dl className="dimension-list"><div><dt>Explanatory measures</dt><dd>{measurementLabels[d.measurementEquivalence.explanatory]}</dd></div><div><dt>Response measures</dt><dd>{measurementLabels[d.measurementEquivalence.response]}</dd></div><div><dt>Study setting</dt><dd>{words(d.ecologicalContext.studyLevel)}</dd></div><div><dt>Models</dt><dd>{d.ecologicalContext.modelSpecific.sameModel?'Shared model specification':'Different model specifications'}; identical samples {d.ecologicalContext.modelSpecific.analyticalSample==='same_record'?'refer to the same selected record':'not established'}.</dd></div>{result.relevantDifferences.map(x=><div key={x.field}><dt>{words(x.field.replace('context.',''))}</dt><dd>{x.left} → {x.right}</dd></div>)}</dl></details>
   <details className="scientific-details"><summary>Statistical & causal qualifications{p.issues.length?` · ${p.issues.length} source issues`:''}</summary>{p.qualifications.map(q=><p key={q}>{q}</p>)}{p.issues.map(i=><div className="issue" key={i.id}><strong>{i.id} · {i.kind}</strong><p>{i.text}</p><SourceButton id={kb.discrepancies.find(d=>d.id===i.id)!.sourceA.sourceIds[0]!} onOpen={onSource}/></div>)}<details><summary>Missing information ({result.missingInformation.length})</summary><ul>{result.missingInformation.map(x=><li key={x}>{x}</li>)}</ul></details></details>
   <details className="scientific-details"><summary>Full reasoning trace & precise sources</summary><p className="small">Complete deterministic rules, including significance and pooling safeguards. Neither automatic pooling nor independent replication is established.</p>{p.trace.map(t=><div key={t.ruleId} className="trace-row"><code>{t.ruleId}</code><p>{t.text}</p></div>)}<h3>Source locations</h3><ul className="source-list">{result.sourceLocationIds.map(id=><li key={id}><SourceButton id={id} onOpen={onSource} label={id}/></li>)}</ul></details>
  </>}
 </section>;
}
