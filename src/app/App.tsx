import { useEffect,useRef,useState,lazy,Suspense } from 'react';
import { routes,parseHash,hashFor,type AppState } from './state';
import { Observe } from '../features/observe/Observe';
import { Overview } from '../features/overview/Overview';
const Compare=lazy(()=>import('../features/compare/Compare').then(m=>({default:m.Compare})));
const Context=lazy(()=>import('../features/context/Context').then(m=>({default:m.Context})));
const Sources=lazy(()=>import('../features/sources/Sources').then(m=>({default:m.Sources})));
import { SourceInspector } from '../components/SourceInspector';
import { researchSelections } from './scenarios';
import { trailSteps } from './trail';
import { knowledge as kb } from '../data/knowledge';

export function App() {
 const [state,setState]=useState(()=>parseHash(window.location.hash));
 const [theme,setTheme]=useState(()=>{try{return localStorage.getItem('ecoscope-theme')==='dark'?'dark':'light';}catch{return 'light';}});
 const main=useRef<HTMLElement>(null),lastRoute=useRef(state.route),lastTrail=useRef(1);
 useEffect(()=>{if(state.trailStep!==null)lastTrail.current=state.trailStep;},[state.trailStep]);
 useEffect(()=>{const update=()=>setState(parseHash(window.location.hash));window.addEventListener('hashchange',update);return ()=>window.removeEventListener('hashchange',update);},[]);
 useEffect(()=>{document.documentElement.dataset.theme=theme;try{localStorage.setItem('ecoscope-theme',theme);}catch{}},[theme]);
 useEffect(()=>{document.title=state.route[0]!.toUpperCase()+state.route.slice(1)+' · EcoScope';if(lastRoute.current!==state.route){main.current?.focus();window.scrollTo(0,0);lastRoute.current=state.route;}},[state.route]);
 const navigate=(patch:Partial<AppState>)=>{const next=hashFor(parseHash(window.location.hash),{...patch,recovered:false});window.location.hash=next;setState(parseHash(next));};
 const onSource=(source:string)=>navigate({source});
 const props={state,navigate,onSource};
 return <><a className="skip-link" href="#workspace" onClick={e=>{e.preventDefault();main.current?.focus();}}>Skip to research workspace</a><header className="app-header"><a className="brand" href={hashFor(state,{route:'overview',source:null})}><svg width="31" height="34" viewBox="0 0 31 34" aria-hidden="true"><path d="M15 2L29 29H2Z M15 2V24L29 29M2 29L15 24" fill="none" stroke="currentColor" strokeWidth="1.5"/></svg><span>EcoScope<small>SCIENTIFIC EVIDENCE INTELLIGENCE</small></span></a><nav aria-label="Primary navigation">{routes.map((r,i)=><a key={r} href={hashFor(state,{route:r,source:null})} aria-current={state.route===r?'page':undefined}><span className="nav-index">0{i+1}</span>{r[0]!.toUpperCase()+r.slice(1)}</a>)}</nav><div className="header-tools"><button className="tour-button" onClick={()=>state.trailStep!==null?navigate({trailStep:null}):navigate({...trailSteps[lastTrail.current-1]!.target,trailStep:lastTrail.current})} aria-expanded={state.trailStep!==null}><span className="tour-desktop">Research trail</span><span className="tour-mobile">Trail</span></button><button className="theme-toggle" aria-label={theme==='light'?'Switch to dark theme':'Switch to light theme'} onClick={()=>setTheme(theme==='light'?'dark':'light')}><span aria-hidden="true">{theme==='light'?'◐':'☀'}</span></button></div></header>
 {state.trailStep!==null&&<aside className="research-trail" aria-label="Optional research narrative"><p className="eyebrow">Optional research trail · step {state.trailStep} of {trailSteps.length}</p><h2>{trailSteps[state.trailStep-1]!.title}</h2><p>{trailSteps[state.trailStep-1]!.description}</p><p className="small">Two-to-three-minute design target; human completion time has not been measured.</p><ol>{trailSteps.map((step,i)=><li key={step.title}><button aria-current={state.trailStep===i+1?'step':undefined} onClick={()=>navigate({...step.target,trailStep:i+1})}>{step.title}</button></li>)}</ol><div className="story-actions">{state.trailStep<trailSteps.length&&<button className="primary-button" onClick={()=>navigate({...trailSteps[state.trailStep!]!.target,trailStep:state.trailStep!+1})}>Continue the research trail</button>}<button className="text-button" onClick={()=>navigate({trailStep:null})}>Exit research trail</button><button className="text-button" onClick={()=>navigate({route:'overview',trailStep:null})}>Return to Overview</button></div></aside>}
 <main id="workspace" ref={main} tabIndex={-1}>{state.recovered&&<p role="status" className="recovery-message">That link contained an unknown destination or record. A valid research view has been restored.</p>}<Suspense fallback={<p role="status">Opening research workspace…</p>}>{state.route==='overview'?<Overview {...props}/>:state.route==='observe'?<Observe {...props}/>:state.route==='compare'?<Compare {...props}/>:state.route==='context'?<Context {...props}/>:<Sources {...props}/>}</Suspense></main>
 <footer className="app-footer"><a href={hashFor(state,{route:'overview',source:null})}>Return to Overview</a><span><b>EcoScope</b> / A freshwater evidence laboratory</span><span>Source-linked · Deterministic · AI-assisted curation</span><a href={hashFor(state,{route:'sources',source:null})}>Inspect provenance ↗</a></footer>
 <SourceInspector id={state.source} onClose={()=>navigate({source:null})} onSelectEvidence={id=>navigate({source:null,route:'observe',observeView:'atlas',evidence:id,publication:kb.evidence.find(e=>e.id===id)!.publicationId,formulation:null,node:null})}/></>;
}



