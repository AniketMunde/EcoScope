import { ReadingGuide } from '../../components/ReadingGuide';
import { lazy,Suspense } from 'react';
import { knowledge as kb } from '../../data/knowledge';
import { citation,evidenceView,words } from '../../app/evidence';
import { displayKnown } from '../../domain/display';
import { SourceButton } from '../../components/SourceInspector';
import type { ExplorationProps } from '../../app/exploration';
const Experimental=lazy(()=>import('./Experimental').then(m=>({default:m.Experimental})));
const Environment=lazy(()=>import('./Environment').then(m=>({default:m.Environment})));
const Regional=lazy(()=>import('./Regional').then(m=>({default:m.Regional})));
const Inference=lazy(()=>import('./Inference').then(m=>({default:m.Inference})));
const Across=lazy(()=>import('./Across').then(m=>({default:m.Across})));
export function Context(props:ExplorationProps){const {state,navigate,onSource}=props,v=state.evidence?evidenceView(state.evidence):null;
 return <><div className="page-heading"><div><p className="eyebrow">03 / Context & scientific inference</p><h1>A finding belongs <br/><em>to its conditions.</em></h1></div><p className="heading-note workspace-note">Explore what experimental treatments, environmental interactions and regional settings allow a finding to mean.</p></div><nav className="view-navigation" aria-label="Context exploration">{([['lab','Study laboratory'],['inference','Inference navigator'],['across','Across-study context']] as const).map(([id,label])=><button key={id} aria-pressed={state.contextView===id} onClick={()=>navigate({contextView:id})}>{label}</button>)}</nav><ReadingGuide view="context"/>
 {v&&v.publication.id===state.publication&&<section className="linked-context" aria-label="Selected evidence context"><p className="eyebrow">Retained finding / {v.model.label}</p><p><strong>{v.predictor.originalTerminology} → {v.response.originalTerminology}</strong>. {words(v.evidence.inferentialBasis)}.</p><div className="button-row"><SourceButton id={v.evidence.sourceIds[0]!} onOpen={onSource}/><button className="text-button" onClick={()=>navigate({route:'compare',compareView:'pair'})}>Return to retained comparison</button></div><details><summary>Population, observation structure & fitted sample</summary><p>{v.context.label}. {v.context.populationDescription}. {v.context.observationStructure}. Fitted n: {displayKnown(v.model.fittedN).text}</p></details></section>}
 {state.contextView!=='across'&&<div className="study-tabs" aria-label="Context study">{kb.publications.map(p=><button key={p.id} aria-pressed={p.id===state.publication} onClick={()=>navigate({publication:p.id,relationship:null,inferenceModel:'all',inferenceFocus:'edge',evidence:null})}>{citation(p.id)}</button>)}</div>}
 <Suspense fallback={<p role="status">Opening scientific laboratory…</p>}>{state.contextView==='across'?<Across {...props}/>:state.contextView==='inference'?<Inference {...props}/>:state.publication==='P01'?<Experimental {...props}/>:state.publication==='P02'?<Environment {...props}/>:<Regional {...props}/>}</Suspense><p className="caption">Published observations, candidate-derived algebra and scientific relationship representations retain distinct inferential limits.</p></>;
}
