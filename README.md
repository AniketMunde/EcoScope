# EcoScope

EcoScope is an interactive scientific evidence explorer for the EcoAIRE screening task (Ref. 44/2026). It compares how three freshwater studies interpret, measure and test the **Biotic Resistance Hypothesis**: whether native biodiversity limits invasion by non-native species.

## GitHub Pages

**Pending deployment.** The public application URL will be added after deployment and verification. No live URL is claimed.

## Scientific motivation and approach

Similar terminology can conceal different ecological questions. Native richness, biomass and niche differentiation are distinct constructs; establishment, non-native richness and biomass are distinct outcomes. EcoScope makes those differences inspectable rather than pooling incompatible results.

The **H–O–C–E** framework links hypothesis formulation, operationalization, ecological context and evidence. Expert annotations remain separate from candidate annotations. Deterministic rules compare constructs, measurements, outcomes, designs, model specifications and context, returning an explanation with source references. Effect signs alone do not establish scientific agreement or contradiction.

Read the [one-page methodology](docs/methodology.pdf) ([text](docs/methodology.md)).

## Publications

1. Dzialowski, A. R., Lennon, J. T. & Smith, V. H. (2007). *Food web structure provides biotic resistance against plankton invasion attempts.* Biological Invasions **9**, 257–267. [DOI: 10.1007/s10530-006-9030-8](https://doi.org/10.1007/s10530-006-9030-8).
2. Fan, S. et al. (2025). *Interplay between native plant performance and environment shapes resistance to aquatic plant invasion.* Journal of Ecology **113**, 81–93. [DOI: 10.1111/1365-2745.14439](https://doi.org/10.1111/1365-2745.14439).
3. Tian, C. et al. (2026). *Niche Differentiation of Native Species Promotes Biotic Resistance to Invasion in Freshwater Fishes Worldwide.* Global Change Biology **32**, e70905. [DOI: 10.1111/gcb.70905](https://doi.org/10.1111/gcb.70905).

Publication years above are issue years; the first two articles appeared online in 2006 and 2024 respectively. Hypothesis and historical expert-label attribution: [Hi Knowledge](https://www.hi-knowledge.org/).

## Explore

- **Observe:** hypothesis overview, scientific evidence atlas, concept coverage and study pathways.
- **Compare:** pairwise reasoning, three-study overview, scientific filters and precise source inspection.
- **Context:** experimental, environmental and regional evidence, typed inference pathways and cross-study context.
- **Sources:** source locations, reporting discrepancies, annotation provenance and the downloadable normalized registry.

Hash URLs retain selections and support deep links. Light/dark presentation, keyboard controls and responsive layouts are included.

## Screenshots

Existing application captures; no publisher figures are reproduced.

![Scientific evidence atlas](docs/screenshots/atlas-1440.png)
![Three-publication comparison](docs/screenshots/three-refined-1440.png)
![Environmental context](docs/screenshots/environmental-1440.png)
![Source integrity inspector](docs/screenshots/integrity-1440.png)
![Mobile environmental context](docs/screenshots/environmental-375.png)

## Architecture and data

React and Vite provide a static TypeScript application. A Zod schema validates the normalized JSON knowledge base; the scientific domain modules run independently of React. No backend, account, runtime LLM or private research download is required.

- `src/`: application, source inspector and deterministic scientific modules.
- `data/knowledge-base.json`: candidate-processed H–O–C–E records, numerical facts, provenance and limitations.
- `data/extraction-crosswalk.json`: disposition of the 83 earlier extraction identifiers.
- `schemas/`: authoritative TypeScript contract and generated JSON Schema.
- `tests/`: portable scientific and component tests.

See [architecture](docs/public-architecture.md), [validation scope](docs/public-validation.md), [redistribution review](docs/redistribution.md) and [third-party notices](THIRD_PARTY_NOTICES.md).

## Install, run and test

Use **Node.js 24** and npm. From the repository root:

```sh
npm ci --ignore-scripts
npm run dev
```

Open the Vite URL printed in the terminal. For a production build and repository-prefix preview:

```sh
npm run build
npm run audit:build
node scripts/serve-preview.mjs
```

Open `http://127.0.0.1:4173/ecoscope/#/observe`. The preview prefix is a local test fixture; the deployed repository name may differ.

Public checks require no original PDFs, workbook or restricted datasets:

```sh
npm test
npm run test:components
npm run check
```

The accepted development baseline has **244 passing tests**. That total includes private-source and browser checks; it is not the count of the smaller public suite. [Validation notes](docs/public-validation.md) describe the distinction. [GitHub Pages preparation](docs/github-pages.md) documents the manual deployment workflow.

## Scientific limitations

Three purposively selected studies do not form a systematic review or meta-analysis. The 41 evidence records are not independent experiments. Observational associations, reported SEM paths and experimental interventions support different inferences. Missing sample sizes or model details remain unknown; nonsignificance is not proof of no effect. Reported discrepancies are preserved rather than silently resolved. Source verification does not reproduce the authors' models or establish independent expert consensus. Illustrative conditional calculations are not new empirical results.

## AI assistance

**ChatGPT and Codex assisted** scientific extraction, semantic normalization, source checking, implementation, tests, documentation and release preparation. Candidate/AI-assisted interpretations are labeled and are not represented as original expert annotations. The candidate remains responsible for scientific interpretation and submission review. The application does not call an AI service at runtime.

## Redistribution

Original research PDFs, the expert workbook, author code/data and private audit logs are excluded. The public scientific materials consist of attributed candidate paraphrases, reported facts and source pointers. The hypothesis text is an attributed candidate paraphrase. The limited historical factual labels retain expert provenance; the project-authored CC0 data statement and its scope are documented in the [rights review](docs/redistribution.md). No blanket licence is claimed for third-party publications or source assets.
