import data from '../../data/knowledge-base.json';
import { KnowledgeSchema } from '../../schemas/knowledge';

// Browser-safe entry point: only the allowlisted normalized KB is a runtime input.
export const knowledge = KnowledgeSchema.parse(data);
export { KnowledgeSchema };
