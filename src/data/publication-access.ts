// Access metadata is separate from the accepted scientific registry. No papers are bundled.
export type PublicationAccess={url:string;kind:'author-pdf'|'publisher-full-text'|'publisher-pdf';status:string;role:string;annotation:string;pdf?:{pages:number;sha256:string;matchesExtractionVersion:true};support?:{label:string;url:string};checked:string};
const access:Record<string,PublicationAccess>={
 P01:{url:'https://lennonlab.github.io/assets/publications/Dzialowski_etal_2007.pdf',kind:'author-pdf',status:'External author-hosted PDF · anonymous access verified',role:'Zooplankton mesocosms test establishment after native community manipulation.',annotation:'Historical expert annotation for the selected workbook record; additional candidate annotations, with AI assistance.',pdf:{pages:11,sha256:'232d7d78d118cca3de7a990d1e80f3d0411b76e4f6aabc1712feea3c4eb34360',matchesExtractionVersion:true},checked:'2026-12-19'},
 P02:{url:'https://besjournals.onlinelibrary.wiley.com/doi/full/10.1111/1365-2745.14439',kind:'publisher-full-text',status:'Publisher-hosted full text · access may require a subscription',role:'Aquatic-plant field survey contrasts native richness, performance, invasion outcomes and environmental interactions.',annotation:'Candidate annotation, with AI assistance.',support:{label:'Research dataset · Dryad',url:'https://doi.org/10.5061/dryad.3j9kd51tz'},checked:'2026-12-19'},
 P03:{url:'https://onlinelibrary.wiley.com/doi/pdf/10.1111/gcb.70905',kind:'publisher-pdf',status:'Publisher-hosted PDF · access may require a subscription',role:'Global freshwater-fish analysis contrasts richness and niche differentiation across river basins.',annotation:'Candidate annotation, with AI assistance.',support:{label:'Research data and code · Figshare',url:'https://doi.org/10.6084/m9.figshare.30000667'},checked:'2026-12-19'},
};
export function publicationAccess(id:string|null|undefined){return id?access[id]:undefined;}
export function publicationPdfPage(id:string|null|undefined,page:number|null|undefined){
 const a=publicationAccess(id);return a?.pdf?.matchesExtractionVersion&&Number.isInteger(page)&&page!>=1&&page!<=a.pdf.pages?`${a.url}#page=${page}`:null;
}
