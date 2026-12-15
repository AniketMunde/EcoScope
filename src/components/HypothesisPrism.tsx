import { knowledge as kb } from '../data/knowledge';
import { citation } from '../app/evidence';
export function HypothesisPrism({selected,onSelect}:{selected:string;onSelect:(id:string)=>void}) {
 const index=kb.publications.findIndex(p=>p.id===selected);
 return <div className="prism">
  <div className="mobile-prism" role="img" aria-label="The hypothesis prism"><span className="eyebrow">Official parent</span><strong>Biotic Resistance</strong><span>One parent, three study pathways. Select a publication below to inspect its multiple variables, formulations and evidence.</span><span className="mobile-prism-stem" aria-hidden="true"/></div>
  <svg viewBox="0 0 760 220" role="img" aria-labelledby="prism-title prism-description">
   <title id="prism-title">The hypothesis prism</title><desc id="prism-description">One Biotic Resistance hypothesis branches into three study pathways. Community structure, plant performance and niche differentiation are illustrative entry points. Each study measures multiple variables. Use the study buttons below to select a pathway.</desc>
   <defs><pattern id="prism-grid" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".65" fill="currentColor" opacity=".15"/></pattern></defs>
   <rect width="760" height="220" fill="url(#prism-grid)"/>
   <path d="M30 110H180" className="prism-input"/><text x="30" y="94" className="diagram-tiny">OFFICIAL PARENT</text><text x="30" y="138" className="diagram-label">Biotic Resistance</text>
   <path d="M210 37L300 184H120Z M210 37L210 152M120 184L210 152L300 184" className="prism-crystal"/>
   {kb.publications.map((p,i)=><g key={p.id} className={index===i?'pathway selected':'pathway'}><path d={`M250 ${85+i*28} C345 ${85+i*28},375 ${44+i*66},478 ${44+i*66} H710`} className={'study-path path-'+i}/><circle cx="478" cy={44+i*66} r="5"/><text x="498" y={34+i*66} className="diagram-label">{citation(p.id)}</text><text x="498" y={61+i*66} className="diagram-tiny">{['COMMUNITY STRUCTURE','PLANT PERFORMANCE','NICHE DIFFERENTIATION'][i]}</text></g>)}
  </svg>
  <div className="prism-controls" aria-label="Select a study pathway">{kb.publications.map((p,i)=><button key={p.id} onClick={()=>onSelect(p.id)} aria-pressed={p.id===selected}><span className={'study-dot dot-'+i}/><span>{citation(p.id)}<small>{['Zooplankton · experiment','Aquatic plants · survey','Freshwater fishes · macroecology'][i]}</small></span><span aria-hidden="true">↗</span></button>)}</div>
  <p className="caption">Conceptual pathways, not a simulation. Each study includes multiple explanatory variables and outcomes.</p>
 </div>;
}
