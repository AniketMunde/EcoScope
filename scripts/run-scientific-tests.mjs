import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, readdirSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const directory='.phase1-build/tests/scientific';
const files=readdirSync(directory).filter(name=>name.endsWith('.test.js')).sort().map(name=>directory+'/'+name);
const result=spawnSync(process.execPath,['--test','--test-reporter=tap',...files],{encoding:'utf8'});
const output=(result.stdout??'')+(result.stderr??'');
const count=name=>Number(output.match(new RegExp('^# '+name+' (\\d+)','m'))?.[1]??0);
const report={command:'node --test --test-reporter=tap (compiled scientific tests)',nodeVersion:process.version,
  knowledgeSha256:createHash('sha256').update(readFileSync('data/knowledge-base.json')).digest('hex'),
  tests:count('tests'),passed:count('pass'),failed:count('fail'),skipped:count('skipped'),cancelled:count('cancelled'),
  exitCode:result.status,success:result.status===0&&count('tests')>0,output,
  notExecuted:['browser/UI tests','application performance benchmarks','accessibility scoring','ecological model reproduction']};
mkdirSync('audit/phase4',{recursive:true});
writeFileSync('audit/phase4/scientific-test-results.json',JSON.stringify(report,null,2)+'\n');
console.log(output);
process.exitCode=report.success?0:1;

