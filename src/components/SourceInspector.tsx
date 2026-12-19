import { useEffect, useRef } from 'react';
import { knowledge as kb } from '../data/knowledge';
import { annotationLabel,citation,sourceReviewLabel,verificationLabel,words } from '../app/evidence';
import { PublicationLinks } from './PublicationLinks';
export function SourceButton({id,onOpen,label='Inspect source'}:{id:string;onOpen:(id:string)=>void;label?:string}) {
 return <button className="source-action" onClick={()=>onOpen(id)}>{label} <span aria-hidden="true">↗</span></button>;
}
export function SourceInspector({id,onClose,onSelectEvidence}:{id:string|null;onClose:()=>void;onSelectEvidence?:(id:string)=>void}) {
 const dialog=useRef<HTMLDialogElement>(null),close=useRef<HTMLButtonElement>(null);
 const source=kb.sourceLocations.find(x=>x.id===id);
 useEffect(()=>{
  if(!id)return;const previous=document.activeElement as HTMLElement|null;
  dialog.current?.showModal();close.current?.focus();
  return ()=>{dialog.current?.close();if(previous?.isConnected)previous.focus();};
 },[id]);
 if(!source)return null;
 const artifact=kb.sourceArtifacts.find(x=>x.id===source.artifactId)!;
 const publication=kb.publications.find(x=>x.id===source.publicationId);
 const issues=kb.discrepancies.filter(d=>[...d.sourceA.sourceIds,...d.sourceB.sourceIds].includes(source.id));
 const records=kb.evidence.filter(e=>e.sourceIds.includes(source.id));
 return <dialog ref={dialog} className="source-drawer" aria-labelledby="source-title" onCancel={e=>{e.preventDefault();onClose();}}>
  <header className="drawer-head"><span className="eyebrow">Source notebook</span><button ref={close} className="icon-button" onClick={onClose} aria-label="Close source inspector">×</button></header>
  <h2 id="source-title">{publication?citation(publication.id):artifact.label}</h2>
  <p className="source-reference">{publication?.title??artifact.label}</p>
  {publication&&<p>{publication.journal} {publication.volume}, {publication.pagesOrArticle}<br/><a href={'https://doi.org/'+publication.doi} target="_blank" rel="noreferrer">DOI: {publication.doi} ↗</a></p>}
  {publication&&<PublicationLinks publicationId={publication.id} pdfPage={source.pdfPage}/>}
  {!publication&&artifact.publicUrl.value&&<a href={artifact.publicUrl.value} target="_blank" rel="noreferrer">Open public reference ↗</a>}
  {!publication&&!artifact.publicUrl.value&&['historical_workbook','official_screenshot'].includes(artifact.kind)&&<p><a href="https://www.hi-knowledge.org/" target="_blank" rel="noopener noreferrer">Hi Knowledge project reference ↗</a><br/><span className="small muted">Historical snapshot: an exact public URL for this workbook or image version is not established.</span></p>}
  <p className="small muted">Public reference link; unrestricted full-text access is not guaranteed.</p>
  <dl className="source-locator">{[['Printed page',source.printedPage],['PDF page (1-based)',source.pdfPage],['Section',source.section],['Figure',source.figure],['Panel',source.panel],['Table',source.table],['Row',source.row],['Column',source.column],['Code lines',source.codeLines]].filter(([,v])=>v!==null).map(([k,v])=><div key={String(k)}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
  <section><h3>Source-linked statement</h3><p className="paraphrase">{source.paraphrase}</p><p className="small">Original terminology: {source.originalTerminology.value??source.originalTerminology.missingReason}</p></section>
  <section><h3>Source checks & annotation</h3><p>{sourceReviewLabel(source.verificationMethod)}</p><p className="small">{annotationLabel(source.extractionOrigin)}.</p><p className="small">Linked evidence: {records.length?[...new Set(records.map(e=>verificationLabel(e.verification)))].join('; '):'No empirical claim status attached to this source locator'}.</p></section>
  {issues.length>0&&<section><h3>Related source issues</h3>{issues.map(d=><div className="issue" key={d.id}><strong>{d.id} · {words(d.category)}</strong><p>{d.applicationImpact}</p><p className="small">{words(d.resolutionStatus)}. No author-approved error asserted.</p></div>)}</section>}
  <details><summary>Technical source identifier & original check record</summary><code>{source.id}</code><p className="small">Artifact: {source.artifactId}. No private source asset is embedded.</p><p>Recorded verification method: {source.verificationMethod}</p><p>Recorded annotation origin: {source.extractionOrigin}. Linked evidence status: {[...new Set(records.map(e=>e.verification))].join('; ')||'Not applicable'}.</p></details>
  {records.length>0&&onSelectEvidence&&<section><h3>Follow the linked finding</h3>{records.map(e=><button key={e.id} className="text-button" onClick={()=>onSelectEvidence(e.id)}>{e.summary} · Open in Atlas</button>)}</section>}
 </dialog>;
}
