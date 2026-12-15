import { readdirSync,readFileSync,writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
const files=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(d=>d.isDirectory()?files(join(dir,d.name)):[join(dir,d.name).replaceAll('\\','/')]);
const paths=files('dist'),issues=[];
for(const path of paths){
 if(!/\.(html|js|css)$/.test(path))issues.push('Unexpected file type: '+path);
 const text=readFileSync(path,'utf8');
 for(const [label,pattern] of [['Windows private user path',/[A-Za-z]:[\\/]Users[\\/]/i],['Unix private user path',/\/(?:Users|home)\/[a-z][a-z0-9._-]*\//i],['Private research path',/Research[\\/]private[\\/]/i],['File URL',/file:\/\//i],['Source map',/sourceMappingURL=/]])if(pattern.test(text))issues.push(label+' in '+path);
}
const html=readFileSync('dist/index.html','utf8'),assetReferences=[...html.matchAll(/(?:src|href)="([^\"]+\.(?:js|css))"/g)].map(m=>m[1]);
if(!assetReferences.length||assetReferences.some(p=>!p.startsWith('./assets/')))issues.push('Non-relative or absent production asset reference.');
const report={passed:issues.length===0,issues,files:paths.map(path=>({path,bytes:readFileSync(path).length,sha256:createHash('sha256').update(readFileSync(path)).digest('hex')})),assetReferences,scientificDataAllowlist:JSON.parse(readFileSync('data/public-data-allowlist.json','utf8')),externalPublicationPerformed:false,interpretation:'Inspected local static output. Original source assets and private filesystem paths are excluded. Metadata references do not redistribute author source code.'};
writeFileSync('audit/phase4/static-build-boundary.json',JSON.stringify(report,null,2));console.log(JSON.stringify({passed:report.passed,issues,files:report.files.map(f=>({path:f.path,bytes:f.bytes}))},null,2));if(issues.length)process.exitCode=1;

