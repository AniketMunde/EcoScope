import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
import { spawn } from 'node:child_process';
import { server } from './serve-preview.mjs';
import { readdirSync,readFileSync,writeFileSync,mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const walk=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(d=>d.isDirectory()?walk(dir+'/'+d.name):[dir+'/'+d.name]);
const snapshot=()=>walk('dist').map(path=>({path,sha256:createHash('sha256').update(readFileSync(path)).digest('hex')}));
const before=snapshot();mkdirSync('audit/phase5',{recursive:true});
// Own the server lifecycle directly: no orphan preview process on Windows.
await new Promise(resolve=>server.listening?resolve():server.once('listening',resolve));
const child=spawn(process.execPath,[require.resolve('@playwright/test/cli'),'test',...process.argv.slice(2)],{stdio:'inherit',env:{...process.env,ECOSCOPE_PREVIEW_READY:'1'}});
const status=await new Promise(resolve=>{child.on('exit',code=>resolve(code??1));child.on('error',()=>resolve(1));});
writeFileSync('audit/phase5/browser-run-manifest.json',JSON.stringify({exitCode:status,builtFiles:before,unchangedDuringTests:JSON.stringify(before)===JSON.stringify(snapshot()),productionPrefix:'/ecoscope/',channel:'chrome',headless:true},null,2));
server.closeAllConnections();await new Promise(resolve=>server.close(resolve));process.exitCode=status;

