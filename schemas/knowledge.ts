import { z } from 'zod';

// Authoritative structural contract. TS types and JSON Schema are derived from it.
export const Id = z.string().regex(/^[A-Za-z][A-Za-z0-9._-]*$/);
export const Verification = z.enum(['verified', 'partially_verified', 'unresolved', 'corrected', 'unsupported', 'not_applicable']);
export const Origin = z.enum(['candidate_ai_assisted', 'original_expert_annotation', 'official_source_transcription']);
export const Stance = z.enum(['supports', 'contradicts', 'neutral', 'not_applicable']);
export const Direction = z.enum(['positive', 'negative', 'treatment_difference', 'lower_establishment_with_intact_community', 'positive_interaction', 'unknown', 'not_applicable']);
export const Significance = z.enum(['reported_significant', 'reported_non_significant', 'not_separately_quantified', 'not_applicable', 'unknown']);
export const Basis = z.enum(['manipulated_experiment', 'adjusted_observational_association', 'adjusted_observational_interaction', 'within_treatment_association', 'reported_SEM_path']);
export const Relation = z.enum(['same_concept', 'different_operationalization', 'component_of', 'related_concept', 'proxy_for', 'distinct_concept', 'unknown']);
// Comparison output vocabulary; distinct constructs are not alternative measures of one concept.
export const MeasurementAssessment = z.enum(['equivalent', 'different_operationalization', 'distinct_constructs', 'unknown']);
const text = z.string().min(1);
export const KnownText = z.union([
  z.strictObject({ value: text, missingReason: z.null() }),
  z.strictObject({ value: z.null(), missingReason: text }),
]);
export const KnownNumber = z.union([
  z.strictObject({ value: z.number(), missingReason: z.null() }),
  z.strictObject({ value: z.null(), missingReason: text }),
]);
const refs = z.array(Id);
const sources = refs.min(1);
const provenance = { sourceIds: sources, limitationIds: refs, verification: Verification, origin: Origin };

const Artifact = z.strictObject({ id: Id, label: text, kind: z.enum(['publication', 'historical_workbook', 'official_screenshot', 'public_web_metadata', 'author_code_metadata']),
  publicationId: Id.nullable(), publicUrl: KnownText, sha256: z.string().regex(/^[a-f0-9]{64}$/).nullable(),
  pdfPages: z.number().int().positive().nullable(), redistribution: z.literal('reference_only_no_asset_in_dataset') });
const SourceLocation = z.strictObject({ id: Id, artifactId: Id, publicationId: Id.nullable(),
  pdfPage: z.number().int().positive().nullable(), pdfIndexConvention: z.enum(['one_based']).nullable(), printedPage: z.string().nullable(),
  section: z.string().nullable(), figure: z.string().nullable(), panel: z.string().nullable(), table: z.string().nullable(),
  row: z.string().nullable(), column: z.string().nullable(), codeLines: z.string().nullable(),
  originalTerminology: KnownText, paraphrase: text, verificationMethod: text, extractionOrigin: Origin });
const Concept = z.strictObject({ id: Id, label: text, definition: text, scope: text, ...provenance });
const Hypothesis = z.strictObject({ id: Id, label: text, definitionParaphrase: text, sourceIds: sources, origin: z.literal('candidate_ai_assisted') });
const HierarchyCategory = z.strictObject({ id: Id, parentId: Id, labelVerbatim: text, sourceIds: sources,
  reportedPublications: z.number().int().nonnegative(), counts: z.strictObject({ Supported: z.number().int().nonnegative(), Questioned: z.number().int().nonnegative(), Undecided: z.number().int().nonnegative() }),
  unit: z.literal('historical_displayed_publications_nonexclusive'), origin: z.literal('official_source_transcription') });
const Formulation = z.strictObject({ id: Id, parentId: Id, publicationId: Id, text: text,
  status: z.enum(['author_formulation_paraphrase', 'candidate_operational_formulation']), officialHierarchyMember: z.literal(false), ...provenance });
const Hoce = z.strictObject({ formulationIds: refs.min(1), measurementIds: refs.min(1), contextIds: refs.min(1), evidenceIds: refs.min(1) });
const Publication = z.strictObject({ id: Id, title: text, authors: z.array(text).min(1), year: z.number().int(), onlineDate: text,
  doi: z.string().regex(/^10\.\d{4,9}\/.+/), journal: text, volume: text, pagesOrArticle: text, artifactId: Id, hoce: Hoce });
const Measurement = z.strictObject({ id: Id, conceptId: Id, publicationId: Id, originalTerminology: text,
  definition: text, mathematicalDefinition: KnownText, method: KnownText, observationUnit: KnownText, organism: KnownText,
  spatialScale: KnownText, temporalScope: KnownText, units: KnownText, transformation: KnownText, standardization: KnownText,
  aggregation: KnownText, statisticalRole: z.enum(['explanatory', 'response', 'moderator', 'treatment', 'context']),
  comparability: z.strictObject({ definitionKey: Id, protocolKey: Id.nullable(), unitKey: Id.nullable(), transformationKey: Id.nullable(), standardizationKey: Id.nullable(), aggregationKey: Id.nullable() }),
  componentIds: refs, ...provenance });
const Context = z.strictObject({ id: Id, publicationId: Id, label: text, ecosystem: text, organism: KnownText,
  spatialScale: KnownText, temporalScope: KnownText, design: z.enum(['manipulated_experiment', 'observational_survey', 'historical_observational']),
  realm: KnownText, observationStructure: text, populationDescription: text, ...provenance });
const Model = z.strictObject({ id: Id, publicationId: Id, label: text, family: KnownText, link: KnownText,
  responseMeasurementId: Id.nullable(), predictorMeasurementIds: refs, moderatorMeasurementIds: refs, covariateConceptIds: refs,
  randomEffects: KnownText, transformation: KnownText, standardization: KnownText, selection: KnownText,
  fittedN: KnownNumber, estimand: text, ...provenance });
const Limitation = z.strictObject({ id: Id, text: text, scope: text, sourceIds: sources, origin: z.literal('candidate_ai_assisted') });
const Proposition = z.strictObject({ id: Id, publicationId: Id, formulationId: Id, predictorMeasurementId: Id,
  responseMeasurementId: Id, moderatorMeasurementId: Id.nullable(), contextId: Id, modelId: Id,
  expectedDirection: z.enum(['negative', 'positive', 'context_modification', 'unknown']), text: text,
  hoce: Hoce, ...provenance });
const NumericFact = z.strictObject({ id: Id, field: text, value: z.number().nullable(), operator: z.enum(['=', '<', '>', '<=', '>=']).nullable(),
  originalRepresentation: z.string().nullable(), missingReason: z.string().nullable(), units: KnownText,
  kind: z.enum(['published_numeric', 'figure_label', 'candidate_derived', 'code_annotation', 'hypothetical', 'disputed']),
  sourceIds: sources, phase0Ids: refs, derivation: z.strictObject({ formula: text, inputIds: refs.min(1), assumptions: z.array(text).min(1) }).nullable(),
  disputedBy: refs, verification: Verification });
const Evidence = z.strictObject({ id: Id, propositionId: Id, publicationId: Id, phase0Ids: refs.min(1),
  reportedDirection: Direction, significance: Significance, hypothesisStance: Stance, phase0Stance: Stance,
  stanceScope: text, inferentialBasis: Basis, coefficientRole: z.enum(['main', 'interaction', 'aggregate_contrast', 'SEM_path', 'within_treatment', 'qualitative_comparison']),
  numericFactIds: refs, estimate: KnownText, standardError: KnownText, pValue: KnownText,
  independenceGroup: text, relatedEvidenceIds: refs, summary: text, ...provenance });
const Observation = z.strictObject({ id: Id, publicationId: Id.nullable(), phase0Ids: refs,
  kind: z.enum(['scientific_context', 'methodological_information', 'scientific_limitation', 'source_account']),
  conceptIds: refs, numericFactIds: refs, text: text, discrepancyId: Id.nullable(), evidenceStance: z.literal('not_applicable'), ...provenance });
const Expert = z.strictObject({ id: Id, publicationId: Id, originalVocabulary: z.enum(['Supported', 'Questioned', 'Undecided']),
  fieldsVerbatim: z.strictObject({ focalConcept: text, nativeMeasure: text, resistanceMeasure: text, habitat: text, quantitativeCategory: text, design: text, setting: text }),
  sourceIds: sources, origin: z.literal('original_expert_annotation'), translationToCandidateStance: z.null(),
  note: text });
const Discrepancy = z.strictObject({ id: Id, affectedIds: refs.min(1), category: text,
  sourceA: z.strictObject({ sourceIds: sources, originalRepresentation: text, numericFactIds: refs }),
  sourceB: z.strictObject({ sourceIds: sources, originalRepresentation: text, numericFactIds: refs }),
  explanation: text, scientificImportance: text, resolutionStatus: z.enum(['unresolved', 'distinction_documented_no_erratum_asserted']),
  affectedFields: z.array(text).min(1), applicationImpact: text, limitationIds: refs.min(1), origin: z.literal('candidate_ai_assisted') });
const SemanticRelationship = z.strictObject({ id: Id, fromConceptId: Id, toConceptId: Id, relation: Relation,
  directional: z.boolean(), constraint: z.enum(['no_endpoint_conversion', 'shared_broad_concept_only', 'conceptual_only']).nullable(), explanation: text, ...provenance });
const Rule = z.strictObject({ id: Id, label: text, dimension: text, explanationTemplate: text, sourceIds: sources });
const Edge = z.strictObject({ id: Id, publicationId: Id, fromConceptId: Id, toConceptId: Id, modelId: Id.nullable(),
  semantics: z.enum(['reported_SEM_path', 'reported_covariance', 'proposed_mechanism']), directed: z.boolean(),
  estimateId: Id.nullable(), evidenceId: Id.nullable(), explanation: text, ...provenance });
const Demonstration = z.strictObject({ id: Id, publicationId: Id, kind: z.enum(['observed_aggregates', 'conditional_algebra', 'regional_labels', 'SEM_selection']),
  evidenceIds: refs, observationIds: refs, numericFactIds: refs, sourceIds: sources, constraints: z.array(text).min(1),
  formula: KnownText, mainEvidenceId: Id.nullable(), interactionEvidenceId: Id.nullable(), metadata: z.record(z.string(), z.string()) });

export const KnowledgeSchema = z.strictObject({ schemaVersion: z.literal('1.0.0'), stage: z.literal('phase1_candidate_review'),
  scientificScope: text, hypotheses: z.array(Hypothesis).min(1), hierarchyCategories: z.array(HierarchyCategory),
  formulations: z.array(Formulation).min(1),
  publications: z.array(Publication).length(3), concepts: z.array(Concept).min(1), measurements: z.array(Measurement).min(1),
  contexts: z.array(Context).min(1), models: z.array(Model).min(1), propositions: z.array(Proposition).min(1),
  evidence: z.array(Evidence).min(1), observations: z.array(Observation), sourceArtifacts: z.array(Artifact).min(1),
  sourceLocations: z.array(SourceLocation).min(1), limitations: z.array(Limitation), originalExpertAnnotations: z.array(Expert),
  discrepancies: z.array(Discrepancy).length(13), semanticRelationships: z.array(SemanticRelationship),
  comparisonRules: z.array(Rule).min(1), numericFacts: z.array(NumericFact), causalEdges: z.array(Edge), demonstrations: z.array(Demonstration),
  numericalTransforms: z.array(z.strictObject({ id: Id, fromUnitKey: Id, toUnitKey: Id, multiplier: z.number().positive(), formula: z.literal('target = source * multiplier'), sourceIds: sources })) });
export type KnowledgeBase = z.infer<typeof KnowledgeSchema>;
export type EvidenceRecord = z.infer<typeof Evidence>;
export type PropositionRecord = z.infer<typeof Proposition>;
export type MeasurementRecord = z.infer<typeof Measurement>;
export type NumericRecord = z.infer<typeof NumericFact>;
export type SemanticRelation = z.infer<typeof Relation>;
export const CrosswalkSchema = z.strictObject({ extractionSha256: text, recordCount: z.number().int(),
  records: z.array(z.strictObject({ oldId: Id, disposition: z.enum(['included_empirical_evidence','included_scientific_context','included_methodological_information','included_scientific_limitation','included_discrepancy','merged','excluded']),
    targetIds: refs, reason: text, refinements: z.array(text) })) });
export type Crosswalk = z.infer<typeof CrosswalkSchema>;
