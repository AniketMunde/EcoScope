import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve,extname,sep } from 'node:path';
// Test a production build at a repository-style prefix, not the drive root.
const root=resolve('dist');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.json':'application/json'};
export const server=createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://127.0.0.1'),pathname=decodeURIComponent(url.pathname);
  if(!pathname.startsWith('/ecoscope/')){res.writeHead(404);res.end('Not found');return;}
  const relative=pathname.slice('/ecoscope/'.length)||'index.html',file=resolve(root,relative);
  if(!file.startsWith(root+sep)){res.writeHead(403);res.end('Forbidden');return;}
  const data=await readFile(file);res.writeHead(200,{'Content-Type':types[extname(file)]??'application/octet-stream','Cache-Control':'no-store'});res.end(data);
 }catch{res.writeHead(404);res.end('Not found');}
});
server.listen(4173,'127.0.0.1',()=>console.log('EcoScope production preview: http://127.0.0.1:4173/ecoscope/'));
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(()=>process.exit(0)));
