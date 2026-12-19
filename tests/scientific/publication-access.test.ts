import {test} from 'node:test';
import assert from 'node:assert/strict';
import {knowledge as kb} from '../../src/data/knowledge';
import {publicationAccess,publicationPdfPage} from '../../src/data/publication-access';
import {parseHash,hashFor} from '../../src/app/state';
test('Publication access resolves the three actual registry identities without changing empirical evidence',()=>{
 assert.deepEqual(kb.publications.map(p=>p.id),['P01','P02','P03']);
 for(const p of kb.publications){const a=publicationAccess(p.id)!;assert(a);assert(a.url.startsWith('https://'));if(a.kind!=='author-pdf')assert(a.url.includes(p.doi));assert.equal(a.checked,'2026-12-19');}
 assert.equal(kb.evidence.length,41);assert.equal(publicationAccess('P02')!.support!.url,'https://doi.org/10.5061/dryad.3j9kd51tz');assert.equal(publicationAccess('P03')!.support!.url,'https://doi.org/10.6084/m9.figshare.30000667');
});
test('Page links use the verified one-based PDF index, not the printed journal page',()=>{
 const s=kb.sourceLocations.find(s=>s.publicationId==='P01'&&s.pdfPage===5)!;assert.equal(s.printedPage,'261');
 assert.equal(publicationPdfPage(s.publicationId,s.pdfPage),publicationAccess('P01')!.url+'#page=5');
 for(const invalid of [0,-1,1.5,12,null,undefined])assert.equal(publicationPdfPage('P01',invalid),null);
 assert.equal(publicationPdfPage('P01',11),publicationAccess('P01')!.url+'#page=11');
});
test('Unmatched publisher versions and historical sources cannot receive an invented PDF page link',()=>{
 for(const id of ['P02','P03',null,undefined,'Hi-Knowledge'])assert.equal(publicationPdfPage(id,6),null);
 for(const s of kb.sourceLocations.filter(s=>!s.publicationId))assert.equal(publicationAccess(s.publicationId),undefined);
});
test('Publication Library and existing source tabs preserve valid hash deep links',()=>{
 assert.equal(parseHash('#/sources').sourceView,'publications');
 for(const sourceView of ['publications','integrity','locations','claims','annotation'] as const){const s=parseHash(hashFor(parseHash(''),{route:'sources',sourceView}));assert.equal(s.sourceView,sourceView);assert.equal(s.recovered,false);}
});
