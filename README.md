# EcoScope

**[Explore EcoScope](https://aniketmunde.github.io/EcoScope/)** · [One-page methodology](docs/methodology.pdf) · [Screening compliance](docs/screening-compliance.md)

EcoScope is a static, interactive scientific evidence explorer for the EcoAIRE screening task (Ref. 44/2026). It compares how three freshwater publications interpret, measure and investigate the **Biotic Resistance Hypothesis**.

The live application is the accepted Phase 5 release. The Publication Library and access improvements in this local revision await explicit approval and deployment.

## Research question and motivation

**Does biodiversity protect freshwater ecosystems from biological invasion?** Under biotic resistance, increasing biodiversity is expected to lower susceptibility to non-native invasion (candidate paraphrase after [Hi Knowledge](https://www.hi-knowledge.org/), 2020).

Similar terminology can conceal different ecological questions. Species counts, biomass and niche differentiation are distinct concepts; establishment, non-native richness and biomass are distinct outcomes. Understanding these differences helps assess which conclusions the evidence supports before treating different findings as scientific disagreement.

## Why these three publications?

Selection was purposive: contrasting organisms, designs, concepts, outcomes and scales make semantic comparisons informative. These three studies are not a systematic review or interchangeable experiments.

| Publication | Organism / design | Explanatory concepts | Invasion outcomes | Main insight | Principal limitation |
| --- | --- | --- | --- | --- | --- |
| Dzialowski et al. (2007) | Zooplankton / controlled mesocosms | Native community structure, richness and biomass | Experimental establishment | Establishment differed between community treatments | Richness and biomass changed jointly; their individual effects are not isolated |
| Fan et al. (2025) | Aquatic plants / observational survey | Native richness, biomass/coverage performance, environmental interactions | Exotic richness and biomass of specified life forms | Different outcomes and explanatory concepts yield different associations | Associations are observational; coefficients from different models are not a common effect scale |
| Tian et al. (2026) | Freshwater fish / global river-basin analysis | Richness; environmental, functional and phylogenetic differentiation | Non-native richness and occurrence | Richness and niche differentiation represent distinct explanatory ideas | Regional/model scope matters; unverified exact estimates remain unavailable |

The selected Dzialowski study has an original expert-workbook annotation. Additional source-linked annotations are candidate work with AI assistance; historical expert classifications do not validate every candidate interpretation.

## H–O–C–E and contribution

**H** links the hypothesis formulation; **O** records how concepts become measurements; **C** preserves ecological context and research design; **E** records the reported evidence and its qualifications.

EcoScope transforms heterogeneous findings into a structured, provenance-aware representation. Its deterministic comparison engine distinguishes scientific concepts, operational measurements, contexts and inferential designs before interpreting evidential alignment. The candidate project curated the records, designed the comparison rules and built the interface, with AI assistance. Publication authors supply the ecological findings; EcoScope makes their meanings and source references inspectable.

## Main findings

- Dzialowski reports establishment in 4/8 reduced-community tanks versus 0/16 across two ambient-community groups. Native richness and biomass changed together.
- Fan reports native-richness associations of +0.24 with exotic richness and −0.15 with emergent/free-floating exotic biomass: different outcomes and models, not directly contradictory effects.
- Native species richness and community performance are distinct concepts. Tian reports positive native-richness and negative environmental niche-differentiation associations with non-native occurrence; unknown coefficients remain unknown.
- Nutrient context modifies Fan's reported native-richness/submerged-exotic-biomass association. The qualitative schematic and advanced algebra illustration are not ecological forecasts or intervention effects.

## Explore

- **Overview:** research question, study selection, findings, synthesis and candidate contribution.
- **Observe:** hypothesis prism, Evidence Atlas, concept coverage and study pathways.
- **Compare:** pairwise H–O–C–E reasoning and three-publication comparisons.
- **Context:** experimental, environmental and regional evidence, with typed inference safeguards.
- **Sources:** Publication Library, original-paper access, precise source locations, reporting discrepancies and expert/candidate provenance.

Source Notebook links retain page, figure/table and row/column references. Hash URLs preserve selections and deep links. Publication links open externally on demand; no paper is downloaded when Overview starts.

## Interface screenshots

Actual production-preview captures; publication-access views are prepared locally, not yet deployed. [Validation scope](docs/public-validation.md) distinguishes new checks from historical results.

![Scientific Overview](docs/screenshots/phase5/overview-desktop.png)
![Source-linked findings](docs/screenshots/phase5/findings.png)
![Detailed scientific comparison](docs/screenshots/phase5/comparison.png)
![How EcoScope works](docs/screenshots/phase5/method.png)
![Publication Library](docs/screenshots/publication-access/library-desktop.png)
![Source Notebook with original-publication access](docs/screenshots/publication-access/source-notebook.png)
![Mobile publication access](docs/screenshots/publication-access/library-mobile.png)

## Architecture and scientific materials

React, TypeScript and Vite produce a static application. Zod validates the normalized scientific registry; framework-independent domain modules implement deterministic reasoning. There is no backend, account, API credential, runtime LLM or private research dependency.

- `src/`: application, scientific domain modules and publication-access metadata.
- `data/knowledge-base.json`: 41 evidence records, numerical facts, provenance and scientific limitations.
- `data/extraction-crosswalk.json`: disposition of the 83 earlier extraction identifiers.
- `schemas/`: typed contract and generated JSON Schema.
- `tests/`: portable scientific, component and production-browser tests.

Publication-access metadata is separate from empirical evidence. See [architecture](docs/public-architecture.md), [redistribution](docs/redistribution.md), [third-party notices](THIRD_PARTY_NOTICES.md) and [deployment/submission instructions](docs/github-pages.md).

## Install and reproduce

Use **Node.js 24** and npm:

```sh
npm ci --ignore-scripts
npm run dev
```

For a production preview:

```sh
npm run build
npm run audit:build
node scripts/serve-preview.mjs
```

Open `http://127.0.0.1:4173/ecoscope/#/overview`. Relative assets support the deployed `/EcoScope/` path; the lowercase local prefix is a test fixture.

```sh
npm run check
npm run test:browser
```

`check` runs portable scientific/component tests, registry validation, type checking, build and static audit. Individual commands are `npm test` and `npm run test:components`. Browser tests additionally require installed Google Chrome and a production build. No original PDFs, workbook or author datasets are required.

## Validation

The historical accepted development baseline is 244 tests; it was not rerun here. Phase 5 passed 112 portable scientific tests, then 20 component and 20 targeted browser cases. This publication-access revision passed 116 scientific and 22 component tests, plus six focused desktop/mobile browser cases. Existing dependencies were reused; a fresh installation was not repeated. The earlier clean lockfile install and Pages build remain recorded in [validation notes](docs/public-validation.md). Automated checks are not independent human usability studies or accessibility certification.

## Publications and original access

1. Dzialowski, A. R., Lennon, J. T. & Smith, V. H. (2007). *Food web structure provides biotic resistance against plankton invasion attempts.* Biological Invasions **9**, 257–267. [DOI](https://doi.org/10.1007/s10530-006-9030-8) · [External author-hosted PDF](https://lennonlab.github.io/assets/publications/Dzialowski_etal_2007.pdf). Anonymous PDF access verified; rehosting permission unverified.
2. Fan, S. et al. (2025). *Interplay between native plant performance and environment shapes resistance to aquatic plant invasion.* Journal of Ecology **113**, 81–93. [DOI](https://doi.org/10.1111/1365-2745.14439) · [Publisher full text](https://besjournals.onlinelibrary.wiley.com/doi/full/10.1111/1365-2745.14439) · [Dryad dataset](https://doi.org/10.5061/dryad.3j9kd51tz).
3. Tian, C. et al. (2026). *Niche Differentiation of Native Species Promotes Biotic Resistance to Invasion in Freshwater Fishes Worldwide.* Global Change Biology **32**, e70905. [DOI](https://doi.org/10.1111/gcb.70905) · [Publisher PDF](https://onlinelibrary.wiley.com/doi/pdf/10.1111/gcb.70905) · [Figshare data/code](https://doi.org/10.6084/m9.figshare.30000667).

Wiley access may require a subscription or platform access checks; anonymous full-text requests returned 403 during verification. DOI resolution or a dataset record does not establish free article access or rehosting rights. Supporting materials are linked, not redistributed. The first two publication years are issue years; online publication began in 2006 and 2024 respectively.

## Methodology and limitations

Read the approved [one-page methodology](docs/methodology.pdf) ([text](docs/methodology.md)), unchanged by the publication-access work.

Three purposively selected studies are not a meta-analysis. Evidence records may share samples and models. Association and SEM paths do not independently establish intervention effects; covariance is not a directed causal path. Nonsignificance does not establish no effect. Source verification does not reproduce authors' statistical models or establish independent expert consensus. Unknown sample sizes, estimates and discrepancies remain explicit; educational calculations are not new empirical results.

## AI assistance and redistribution

**ChatGPT and Codex assisted** extraction, semantic normalization, source checking, software, tests, documentation and release preparation. Candidate/AI-assisted interpretations remain distinct from historical expert annotations. The candidate is responsible for interpretation and submission review; the application calls no AI service at runtime.

No original research PDF is rehosted: no explicit licence for the supplied publisher versions was established. The task PDF, original workbook, author code/data, source captures, private notes/logs and credentials remain excluded. Public scientific materials are attributed candidate paraphrases, reported facts, precise references and the approved limited historical factual projection. [Rights decisions and exact PDF hashes](docs/redistribution.md) distinguish access from redistribution; no blanket licence covers third-party publications.
