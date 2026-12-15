import type { AppState } from './state';
import type { ExplorationFilters } from '../domain/explore';
export const filtersFromState=(s:AppState):ExplorationFilters=>({publication:s.scope,predictor:s.predictor,outcome:s.outcome,design:s.design,stance:s.stance,assessment:s.filter});
export const resetFilterState={scope:'all',predictor:'all',outcome:'all',design:'all',stance:'all',filter:'all'} as const;
export type ExplorationProps={state:AppState;navigate:(patch:Partial<AppState>)=>void;onSource:(id:string)=>void};
