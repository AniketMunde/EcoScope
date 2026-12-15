import { KnowledgeSchema } from '../schemas/knowledge';
import { validateKnowledge } from '../src/domain/validate';
import allowlist from '../data/public-data-allowlist.json';

/** Reviewable local packaging boundary. This does not publish or deploy. */
export function checkPublicPackage(entries:ReadonlyArray<{path:string;content:string}>):string[] {
  const issues:string[]=[];
  const allowed=new Set(allowlist.allowedFiles);
  for(const entry of entries) {
    if(!allowed.has(entry.path)||entry.path.includes('..')||entry.path.includes('\\')||entry.path.startsWith('/')||/^[A-Za-z]:/.test(entry.path)) {
      issues.push('Unapproved public file: '+entry.path);continue;
    }
    try {
      const input:unknown=JSON.parse(entry.content);
      const parsed=KnowledgeSchema.safeParse(input);
      if(!parsed.success)issues.push('Public dataset schema failure.');
      else if(!validateKnowledge(parsed.data).valid)issues.push('Public dataset scientific/private-boundary validation failure.');
    }catch{issues.push('Invalid public JSON file.');}
  }
  if(entries.length!==allowed.size||new Set(entries.map(e=>e.path)).size!==entries.length)issues.push('The public package must contain exactly the reviewed allowlist, once per file.');
  return issues;
}
