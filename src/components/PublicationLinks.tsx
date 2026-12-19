import {publicationAccess,publicationPdfPage} from '../data/publication-access';
export function PublicationLinks({publicationId,pdfPage,label='Read original publication'}:{publicationId:string;pdfPage?:number|null;label?:string}){
 const access=publicationAccess(publicationId);if(!access)return null;
 const page=publicationPdfPage(publicationId,pdfPage);
 return <div className="publication-access"><p className="small muted">{access.status}. Opens on the external host; no publication is stored in EcoScope.</p><div className="publication-actions"><a className="primary-button" href={access.url} target="_blank" rel="noopener noreferrer">{label} <span aria-hidden="true">↗</span></a>{page&&<a href={page} target="_blank" rel="noopener noreferrer">Open PDF at referenced page <span aria-hidden="true">↗</span></a>}</div>{page&&<p className="small muted">Matching extraction version, PDF page {pdfPage} (one-based). Page fragments depend on the browser’s PDF viewer.</p>}</div>;
}
