import { spawnSync } from 'node:child_process';
import { readdirSync,writeFileSync,mkdirSync } from 'node:fs';
const files=readdirSync('.phase1-build/tests/components').filter(n=>n.endsWith('.test.js')).map(n=>'.phase1-build/tests/components/'+n);
const r=spawnSync(process.execPath,['--test','--test-reporter=tap',...files],{encoding:'utf8'}),output=(r.stdout??'')+(r.stderr??'');
const count=name=>Number(output.match(new RegExp('^# '+name+' (\\d+)','m'))?.[1]??0);
const report={command:'Node test runner + React Testing Library + jsdom',tests:count('tests'),passed:count('pass'),failed:count('fail'),skipped:count('skipped'),exitCode:r.status,success:r.status===0&&count('tests')>0,output};
mkdirSync('audit/phase4',{recursive:true});writeFileSync('audit/phase4/component-test-results.json',JSON.stringify(report,null,2));console.log(output);process.exitCode=report.success?0:1;

