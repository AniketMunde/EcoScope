import { useLayoutEffect,useRef,useState } from 'react';
import type { PathNode,PathEdge } from '../domain/explore';
import { citation } from '../app/evidence';
export function ScientificPathway({nodes,edges,selected,onSelect}:{nodes:PathNode[];edges:PathEdge[];selected:string|undefined;onSelect:(id:string)=>void}) {
 const root=useRef<HTMLOListElement>(null),[lines,setLines]=useState<Array<{path:string;label:string}>>([]),[height,setHeight]=useState(0);
 useLayoutEffect(()=>{
  const update=()=>{
   const list=root.current;if(!list)return;const rect=list.getBoundingClientRect();setHeight(rect.height);
   const elements=new Map([...list.querySelectorAll<HTMLElement>('[data-node]')].map(el=>[el.dataset.node!,el.getBoundingClientRect()]));
   const next=edges.flatMap(edge=>{const a=elements.get(edge.from),b=elements.get(edge.to);if(!a||!b)return [];
    const sameRow=Math.abs(a.top-b.top)<5;
    const x1=(sameRow?a.right:a.left+a.width/2)-rect.left,y1=(sameRow?a.top+a.height/2:a.bottom)-rect.top;
    const x2=(sameRow?b.left:b.left+b.width/2)-rect.left,y2=(sameRow?b.top+b.height/2:b.top)-rect.top;
    const mid=(y1+y2)/2;
    return [{path:sameRow?`M${x1} ${y1} L${x2} ${y2}`:`M${x1} ${y1} L${x1} ${mid} L${x2} ${mid} L${x2} ${y2}`,label:edge.relation}];
   });setLines(previous=>JSON.stringify(previous)===JSON.stringify(next)?previous:next);
  };
  update();const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(update):null;if(root.current)observer?.observe(root.current);window.addEventListener('resize',update);
  return ()=>{observer?.disconnect();window.removeEventListener('resize',update);};
 },[nodes,edges]);
 return <div className="path-visual"><svg className="path-connectors" aria-hidden="true" width="100%" height={height}>{lines.map((l,i)=><path key={i} d={l.path} fill="none"><title>{l.label.replaceAll('_',' ')} · representation or provenance, not causality</title></path>)}</svg><ol ref={root} className="scientific-path" aria-label="Typed scientific pathway">{nodes.map(n=><li key={n.id} data-kind={n.kind} data-node={n.id}><button aria-pressed={selected===n.id} onClick={()=>onSelect(n.id)}><span className="node-kind">{n.kind==='outcome'?'Invasion outcome':n.kind==='concept'?'Explanatory concept':n.kind}</span><strong>{n.kind==='publication'?citation(n.id):n.label}</strong><span className="node-description">{n.kind==='formulation'?n.description:n.kind==='hypothesis'?'Official parent':n.kind==='publication'?'Publication reference':n.kind==='measurement'?'Study-specific operationalization':''}</span></button></li>)}</ol></div>;
}
