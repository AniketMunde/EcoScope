export function ReadingGuide({view}:{view:'observe'|'compare'|'context'|'sources'}) {
 const terms={
  observe:[['Semantic alignment','Checking whether two records refer to the same scientific idea, before comparing their measurements.']],
  compare:[['Coefficient','A model-specific estimate of an association. Its units and interpretation depend on the response and model.'],['Estimand','The quantity a model or design aims to estimate.'],['Statistical significance','A model-based statistical assessment; it is not ecological importance or proof that two effects differ.']],
  context:[['GLMM','A generalized linear mixed model: a statistical association model with an outcome distribution and grouped variation.'],['SEM','A structural equation model: reported directed statistical paths do not independently establish intervention effects.'],['Covariance','A nondirectional association between variables; it is not a directed causal pathway.']],
  sources:[['Provenance','Where a claim came from, how it was extracted and which source location supports it.']]
 };
 return <details className="workspace-reading-guide"><summary>Reading the terms in this workspace</summary><dl>{terms[view].map(([term,text])=><div key={term}><dt>{term}</dt><dd>{text}</dd></div>)}</dl></details>;
}
