import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import data from '../data/knowledge-base.json';
import crosswalk from '../data/extraction-crosswalk.json';
import { KnowledgeSchema } from '../schemas/knowledge';
import { validateKnowledge } from '../src/domain/validate';

const result=validateKnowledge(data,crosswalk);
mkdirSync('schemas',{recursive:true});mkdirSync('audit/phase4',{recursive:true});
writeFileSync('schemas/knowledge.schema.json',JSON.stringify(z.toJSONSchema(KnowledgeSchema,{target:'draft-2020-12'}),null,2)+'\n');
writeFileSync('audit/phase4/validation-results.json',JSON.stringify({valid:result.valid,knowledgeSha256:createHash('sha256').update(readFileSync('data/knowledge-base.json')).digest('hex'),issueCount:result.issues.length,issues:result.issues},null,2)+'\n');
console.log(JSON.stringify({valid:result.valid,issues:result.issues.slice(0,20),issueCount:result.issues.length},null,2));
if(!result.valid)process.exitCode=1;

