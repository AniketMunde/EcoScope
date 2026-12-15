import { KnowledgeSchema, CrosswalkSchema, type KnowledgeBase } from '../../schemas/knowledge';

export type ValidationIssue = { code: string; entityId: string; message: string };
export function validateKnowledge(input: unknown, crosswalkInput?: unknown): { valid: boolean; issues: ValidationIssue[]; data?: KnowledgeBase } {
  const parsed = KnowledgeSchema.safeParse(input);
  if (!parsed.success) return { valid: false, issues: parsed.error.issues.map(i => ({ code: 'schema', entityId: i.path.join('.'), message: i.message })) };
  const kb = parsed.data;
  const issues: ValidationIssue[] = [];
  const issue = (code: string, entityId: string, message: string) => issues.push({ code, entityId, message });
  const all = (Object.values(kb).filter(Array.isArray) as Array<Array<{ id: string }>>).flat();
  const ids = new Set<string>();
  for (const entity of all) { if (ids.has(entity.id)) issue('duplicate_id', entity.id, 'IDs must be globally unique.'); ids.add(entity.id); }
  const sets = Object.fromEntries(Object.entries(kb).filter(([,v]) => Array.isArray(v)).map(([key,v]) => [key, new Set((v as Array<{id:string}>).map(x => x.id))]));
  const ref = (owner: string, value: string | null, collection?: string) => {
    if (value !== null && !(collection ? sets[collection]?.has(value) : ids.has(value))) issue('unresolved_reference',owner,`${value} does not resolve in ${collection ?? 'knowledge base'}.`);
  };
  const visit = (value: unknown, owner: string, key = ''): void => {
    if (Array.isArray(value)) {
      if (key.endsWith('Ids') && key !== 'phase0Ids') for (const x of value) if (typeof x === 'string') ref(owner,x);
      else { /* Non-reference arrays are traversed below. */ }
      for (const x of value) visit(x, owner);
    } else if (value && typeof value === 'object') {
      for (const [k,v] of Object.entries(value)) {
        if (k.endsWith('Id') && typeof v === 'string') ref(owner,v);
        if (['estimate','standardError','pValue'].includes(k) && v && typeof v==='object' && 'value' in v) ref(owner,(v as {value:string|null}).value,'numericFacts');
        visit(v,owner,k);
      }
    }
  };
  for (const entity of all) visit(entity,entity.id);
  const pub = new Map(kb.publications.map(p=>[p.id,p]));
  const measurements=new Map(kb.measurements.map(x=>[x.id,x]));
  const models=new Map(kb.models.map(x=>[x.id,x]));
  const contexts=new Map(kb.contexts.map(x=>[x.id,x]));
  const propositions=new Map(kb.propositions.map(x=>[x.id,x]));
  const facts=new Map(kb.numericFacts.map(x=>[x.id,x]));
  const artifacts=new Map(kb.sourceArtifacts.map(x=>[x.id,x]));
  const locations=new Map(kb.sourceLocations.map(x=>[x.id,x]));
  for (const e of all) {
    const row=e as {id:string;sourceIds?:string[];limitationIds?:string[]};
    for (const id of row.sourceIds??[]) ref(e.id,id,'sourceLocations');
    for (const id of row.limitationIds??[]) ref(e.id,id,'limitations');
    const data=e as Record<string,unknown>;
    for (const [field,collection] of Object.entries({publicationId:'publications',artifactId:'sourceArtifacts',conceptId:'concepts',fromConceptId:'concepts',toConceptId:'concepts',modelId:'models',evidenceId:'evidence',estimateId:'numericFacts',discrepancyId:'discrepancies'}))
      if(typeof data[field]==='string') ref(e.id,data[field] as string,collection);
  }
  for (const s of kb.sourceLocations) {
    const artifact=artifacts.get(s.artifactId);
    ref(s.id,s.artifactId,'sourceArtifacts');
    if (s.pdfPage!==null && (artifact?.pdfPages===null || !artifact || s.pdfPage>(artifact.pdfPages??0))) issue('source_page',s.id,'PDF page is outside its identified artifact.');
    if (s.pdfPage!==null && s.pdfIndexConvention!=='one_based') issue('source_index',s.id,'PDF page convention must be explicit.');
    if (s.pdfPage!==null && s.publicationId && ['P01','P02','P03'].includes(s.publicationId)) {
      const printed=s.pdfPage+(s.publicationId==='P01'?256:s.publicationId==='P02'?80:0);
      if (s.printedPage!==String(printed)) issue('printed_page',s.id,'Printed/PDF page mapping disagrees with audited publication.');
    }
    if (![s.pdfPage,s.section,s.figure,s.table,s.row,s.codeLines].some(x=>x!==null)) issue('source_locator',s.id,'A source needs an actual locator beyond artifact identity.');
  }
  for (const p of kb.publications) {
    const expected: Record<string,string>={P01:'10.1007/s10530-006-9030-8',P02:'10.1111/1365-2745.14439',P03:'10.1111/gcb.70905'};
    if (p.doi!==expected[p.id]) issue('publication_identity',p.id,'Selected publication identity must be preserved.');
    if (artifacts.get(p.artifactId)?.publicationId!==p.id) issue('publication_artifact',p.id,'Publication artifact identity differs.');
  }
  for (const m of kb.measurements) {
    ref(m.id,m.conceptId,'concepts'); ref(m.id,m.publicationId,'publications');
    for (const component of m.componentIds) ref(m.id,component,'measurements');
    if (m.conceptId==='C-native-performance' && m.componentIds.length!==2) issue('composite',m.id,'Native performance requires separate biomass and coverage components.');
  }
  for (const p of kb.propositions) {
    for (const id of [p.predictorMeasurementId,p.responseMeasurementId,p.moderatorMeasurementId]) ref(p.id,id,'measurements');
    ref(p.id,p.modelId,'models'); ref(p.id,p.contextId,'contexts'); ref(p.id,p.formulationId,'formulations');
    const own=[measurements.get(p.predictorMeasurementId)?.publicationId,measurements.get(p.responseMeasurementId)?.publicationId,models.get(p.modelId)?.publicationId,contexts.get(p.contextId)?.publicationId];
    if (own.some(x=>x!==p.publicationId)) issue('publication_scope',p.id,'Proposition components must belong to the same publication.');
    if (models.get(p.modelId)?.responseMeasurementId!==p.responseMeasurementId) issue('response_model',p.id,'Proposition outcome differs from model response.');
    if (!p.hoce.measurementIds.includes(p.predictorMeasurementId)||!p.hoce.measurementIds.includes(p.responseMeasurementId)||!p.hoce.contextIds.includes(p.contextId)||!p.hoce.formulationIds.includes(p.formulationId)) issue('hoce',p.id,'Proposition H-O-C-E references must include its defining components.');
  }
  for (const n of kb.numericFacts) {
    if (n.value===null && !n.missingReason) issue('missing_reason',n.id,'Null numerical values require a reason.');
    if (n.value!==null && !n.originalRepresentation) issue('numeric_representation',n.id,'Reported numeric representation must be retained.');
    if (n.operator && n.value!==null && (n.value<0||n.value>1)) issue('p_range',n.id,'P-values must be within [0,1].');
    if (n.operator && n.originalRepresentation) {
      const rep=n.originalRepresentation.replace(/\s/g,'');
      if (n.operator!=='=' && !rep.startsWith(n.operator)) issue('p_operator',n.id,'Original inequality has been lost.');
      if (n.operator==='=' && /^[<>]/.test(rep)) issue('p_operator',n.id,'Equality cannot replace a reported inequality.');
    }
    if (n.kind==='candidate_derived' && !n.derivation) issue('derived_provenance',n.id,'Derived values require formula, inputs and assumptions.');
    if (n.derivation) for (const id of n.derivation.inputIds) ref(n.id,id,'numericFacts');
    if (n.kind==='disputed' && !n.disputedBy.length) issue('dispute_link',n.id,'Disputed values require a discrepancy link.');
  }
  for (const e of kb.evidence) {
    ref(e.id,e.propositionId,'propositions');
    const p=propositions.get(e.propositionId);
    if (p?.publicationId!==e.publicationId) issue('evidence_scope',e.id,'Evidence and proposition publication differ.');
    if (e.origin!=='candidate_ai_assisted') issue('annotation_origin',e.id,'New scientific evidence records must retain candidate origin.');
    if (!p?.hoce.evidenceIds.includes(e.id)) issue('hoce',e.id,'Evidence must occur in proposition H-O-C-E.');
    for (const id of e.numericFactIds) {
      ref(e.id,id,'numericFacts');
      if (facts.get(id)?.kind==='hypothetical') issue('hypothetical_evidence',e.id,'Hypothetical values cannot be empirical evidence.');
      if (['candidate_derived','code_annotation'].includes(facts.get(id)?.kind??'')) issue('nonempirical_numeric',e.id,'Derived examples and code annotations are not published empirical effect estimates.');
    }
    if (e.significance==='reported_non_significant' && ['supports','contradicts'].includes(e.hypothesisStance)) issue('nonsignificant_stance',e.id,'Nonsignificance alone cannot support or contradict an expected directional relationship.');
    if (e.reportedDirection==='not_applicable' && e.significance==='not_applicable' && e.hypothesisStance==='neutral') issue('unmeasured_evidence',e.id,'Unmeasured or inapplicable information cannot become neutral empirical evidence.');
    if (e.coefficientRole==='interaction') {
      if (!p?.moderatorMeasurementId || !e.relatedEvidenceIds.length || e.inferentialBasis!=='adjusted_observational_interaction') issue('interaction_dependency',e.id,'Interaction needs moderator, main-term relation and correct inferential basis.');
      for (const other of e.relatedEvidenceIds) {
        const related=kb.evidence.find(x=>x.id===other); const rp=related&&propositions.get(related.propositionId);
        if (!related||related.coefficientRole!=='main'||rp?.modelId!==p?.modelId) issue('interaction_dependency',e.id,'Main and interaction must be components of the same model.');
      }
    }
    if (e.coefficientRole==='SEM_path' && e.inferentialBasis!=='reported_SEM_path') issue('SEM_semantics',e.id,'SEM path is not a manipulated experiment.');
    if (e.hypothesisStance==='supports' && p?.expectedDirection==='negative' && e.reportedDirection==='positive') issue('direction_stance',e.id,'A positive association cannot support this negative directional proposition.');
    if (e.inferentialBasis==='manipulated_experiment' && contexts.get(p?.contextId??'')?.design!=='manipulated_experiment') issue('design_basis',e.id,'Observational context cannot become experimental evidence.');
  }
  const expert=kb.originalExpertAnnotations[0];
  if (kb.originalExpertAnnotations.length!==1||expert?.publicationId!=='P01'||expert.originalVocabulary!=='Supported'||expert.fieldsVerbatim.focalConcept!=='Supported'||expert.translationToCandidateStance!==null) issue('expert_immutability','EXPERT-P01-row56','Preserve original Supported classification separately; no automatic translation.');
  const expectedExpert={focalConcept:'Supported',nativeMeasure:'Number of native species',resistanceMeasure:'Establishment success',habitat:'Freshwater',quantitativeCategory:'QuantitativeS',design:'Experimental',setting:'Lab'};
  if(expert&&Object.entries(expectedExpert).some(([key,value])=>expert.fieldsVerbatim[key as keyof typeof expert.fieldsVerbatim]!==value))issue('expert_immutability',expert.id,'Original historical field labels must remain verbatim.');
  for (const f of kb.formulations) if (f.officialHierarchyMember!==false || f.origin!=='candidate_ai_assisted') issue('formulation_origin',f.id,'Study-specific formulations are not official hierarchy additions.');
  const expectedDiscrepancies=Array.from({length:13},(_,i)=>'D'+String(i+1).padStart(2,'0'));
  if (expectedDiscrepancies.some(id=>!kb.discrepancies.some(d=>d.id===id))) issue('discrepancy_coverage','knowledge','D01-D13 must all remain present.');
  for (const edge of kb.causalEdges) {
    if (edge.semantics==='reported_covariance' && (edge.directed||edge.estimateId!==null)) issue('covariance_direction',edge.id,'This audited covariance is nondirectional and has no verified exact estimate.');
    if (edge.semantics==='proposed_mechanism' && (edge.evidenceId||edge.estimateId)) issue('mechanism_evidence',edge.id,'A proposed mechanism is not measured empirical path evidence.');
  }
  for (const d of kb.discrepancies) for (const account of [d.sourceA,d.sourceB]) {
    for (const id of account.sourceIds) ref(d.id,id,'sourceLocations');
    for (const id of account.numericFactIds) ref(d.id,id,'numericFacts');
  }
  if (crosswalkInput!==undefined) {
    const cross=CrosswalkSchema.safeParse(crosswalkInput);
    if (!cross.success) issue('crosswalk_schema','crosswalk',cross.error.message);
    else {
      const seen=new Set<string>();
      if (cross.data.recordCount!==83||cross.data.records.length!==83) issue('crosswalk_count','crosswalk','All 83 Phase 0 records need one disposition.');
      for (const row of cross.data.records) {
        if (seen.has(row.oldId)) issue('crosswalk_duplicate',row.oldId,'Record disposition appears more than once.'); seen.add(row.oldId);
        if (row.disposition!=='excluded'&&!row.targetIds.length) issue('crosswalk_target',row.oldId,'Included records need resolvable targets.');
        for (const id of row.targetIds) ref(row.oldId,id);
      }
      for (const row of kb.evidence) for (const id of row.phase0Ids) if (!seen.has(id)) issue('phase0_provenance',row.id,'Unknown Phase 0 origin '+id);
    }
  }
  // Public dataset is data only: no private path or full-source asset fields.
  const serialized=JSON.stringify(kb);
  if (/(?:(?<![A-Za-z])[A-Za-z]:[\\/]|file:\/\/|\/Users\/|\\\\|Research[\\/]|\.codex[\\/]|data:(?:image|application)|(?:privatePath|localPath|rawText|imageData|base64)"\s*:)/i.test(serialized)) issue('private_boundary','knowledge','Private filesystem/asset material is forbidden in application data.');
  return { valid: issues.length===0, issues, data: kb };
}
