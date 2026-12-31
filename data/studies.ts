// Author-reported observations and our interpretation are separate fields.
// A finding refers to its model or panel; direction and uncertainty are assessed separately.
export type Finding = {
  label: string
  result: string
} & (
  | {
      kind: 'distance'
      model: 'mean' | 'nearest'
      basis: 'ancestry' | 'traits'
      figure?: string
      anchor?: string
    }
  | {
      kind: 'occurrence'
      basis: 'ancestry'
      direction: 'closer' | 'farther'
      figure: string
      anchor: string
    }
  | { kind: 'curve'; basis: 'ancestry'; gradient: 'pool' | 'completeness'; percentile: 10 | 90 }
)

type Note = {
  heading: string
  report: string
  reading: string
  locator: string
  anchor: string
  related?: [label: string, anchor: string][]
}

type StudyDetails = {
  citation: string
  title: string
  pmc: string
  doi: string
  site: string
  H: Note
  O: Note
  C: Note
  E: Note & { robustness: string }
  limitation: { report: string; anchor: string }
  journal: string
}

type Paper<Year, Outcome, Kind extends Finding['kind']> = StudyDetails & {
  year: Year
  outcome: Outcome
  findings: Extract<Finding, { kind: Kind }>[]
}
export type Study =
  | Paper<'2022', 'establishment', 'distance'>
  | Paper<'2024', 'occurrence', 'occurrence'>
  | Paper<'2026', 'establishment', 'curve'>

// The named exports bind models to papers. The list below only sets reading order.
export const xu2022: Study = {
  year: '2022',
  journal: 'Global Change Biology',
  citation: 'Xu et al. 2022',
  title:
    'Exotic fishes that are phylogenetically close but functionally distant to native fishes are more likely to establish',
  pmc: '9543100',
  doi: '10.1111/gcb.16360',
  site: '673 Swedish lakes',
  outcome: 'establishment',
  H: {
    heading: 'Ancestry and ecological similarity',
    report:
      'The preadaptation hypothesis predicts that close relatives share tolerances that help them establish. Darwin’s naturalization hypothesis predicts an advantage for distant relatives through weaker competition.',
    reading:
      'The two mechanisms can operate together. A fish can be closely related to native species yet differ in how it feeds.',
    locator: 'Introduction, competing predictions',
    anchor: 'gcb16360-sec-0001',
  },
  O: {
    heading: 'Two distances, one outcome',
    report:
      'The model pairs mean introduced–native phylogenetic distance (I–N MPD) with mean functional distance (I–N MFD) from ten morphological traits.',
    reading:
      'Both measures average across native fish. Switching from branches to body form changes what counts as similarity. Neither measures competition directly.',
    locator: '§2.4 · distance definitions',
    related: [
      ['§2.3 · morphological traits', 'gcb16360-sec-0005'],
      ['Fig. 2c', 'gcb16360-fig-0002'],
      ['§2.6.1 · model', 'gcb16360-sec-0009'],
    ],
    anchor: 'gcb16360-sec-0006',
  },
  C: {
    heading: '965 documented introductions',
    report:
      'Of the documented introductions, 965 in 673 Swedish lakes entered the analysis. Fish counted as established if they persisted for at least 20 years or reproduced sooner.',
    reading:
      'A failed introduction is informative here because the fish was deliberately introduced. The model accounts for repeated lakes and species.',
    locator: '§2.1',
    related: [
      ['Fig. 1', 'gcb16360-fig-0001'],
      ['§2.6', 'gcb16360-sec-0008'],
    ],
    anchor: 'gcb16360-sec-0003',
  },
  E: {
    heading: 'Ancestry and traits diverge',
    robustness:
      'The authors report both effects as significant. The printed lower bound for functional distance rounds to 0.00 (Table S1). The nearest-distance intervals both span zero.',
    report:
      'In the preferred mean-distance model, fish established more often when they were closer in ancestry but differed more in body form.',
    reading:
      'The ancestry result contradicts Darwin’s prediction. The trait result fits a competition explanation, but cannot establish that competition caused the pattern.',
    locator: 'Fig. 3',
    related: [['Fig. 4', 'gcb16360-fig-0004']],
    anchor: 'gcb16360-fig-0003',
  },
  limitation: {
    report:
      'Fish selected for stocking may have been introduced more often or in larger numbers. Body measurements also came from few individuals per species.',
    anchor: 'gcb16360-sec-0013',
  },
  findings: [
    {
      label: 'Mean branch distance',
      kind: 'distance',
      model: 'mean',
      basis: 'ancestry',
      result: 'Mean phylogenetic distance had a negative association with establishment.',
      figure: 'Fig. 4a',
      anchor: 'gcb16360-fig-0004',
    },
    {
      label: 'Mean trait distance',
      kind: 'distance',
      model: 'mean',
      basis: 'traits',
      result: 'Establishment probability rose as mean functional distance increased.',
      figure: 'Fig. 4b',
      anchor: 'gcb16360-fig-0004',
    },
    {
      label: 'Nearest relative',
      kind: 'distance',
      model: 'nearest',
      basis: 'ancestry',
      result: 'The 95% credible interval for nearest phylogenetic distance spans zero.',
    },
  ],
}

export const xu2024: Study = {
  year: '2024',
  journal: 'Nature Communications',
  citation: 'Xu et al. 2024',
  title: 'Global freshwater fish invasion linked to the presence of closely related species',
  pmc: '10869807',
  doi: '10.1038/s41467-024-45736-8',
  site: '3,008 river basins',
  outcome: 'occurrence',
  H: {
    heading: 'Geographic occurrence',
    report:
      'The authors examine whether non-native fish occur more often in basins with close or distant native relatives.',
    reading:
      'The proposed mechanisms are familiar, but the question now includes where fish arrive. Establishment after arrival is only part of that process.',
    locator: 'Introduction, final paragraph',
    anchor: 'Par7',
    related: [['Introduction · competing mechanisms', 'Par5']],
  },
  O: {
    heading: 'Presence or absence by basin',
    report:
      'The authors code presence as 1 and absence as 0. They compare distance to all native species (MPD) and to the nearest relative (MNTD).',
    reading:
      'Mean versus nearest changes the summary of ancestry. The zero here includes fish that may never have arrived, unlike a documented failure.',
    locator: 'Methods · distance and occurrence coding',
    anchor: 'Par24',
    related: [['Discussion · ambiguous absences', 'Par16']],
  },
  C: {
    heading: 'Global comparisons within countries',
    report:
      'The inventory covers 3,119 basins. The occurrence analysis uses 3,008, distinguishing foreign introductions from transfers between basins within a country.',
    reading:
      'The candidate set depends on country boundaries. A species’ basin of origin is excluded from its translocation comparisons.',
    locator: 'Methods · filters and records',
    related: [
      ['Fig. 1', 'Fig1'],
      ['Fig. 3', 'Fig3'],
    ],
    anchor: 'Par23',
  },
  E: {
    heading: 'Occurrence favours close relatives',
    robustness:
      'Both measures gave the same direction for foreign and translocated fish, including after adjustment for basin area (Table S2).',
    report:
      'In the global models, occurrence declines with distance for both exotic and translocated fish. The authors interpret this as evidence against Darwin’s naturalization hypothesis.',
    reading:
      'This contradicts a distant-relative advantage for occurrence. For establishment after a known introduction the evidence is indirect, not a null effect.',
    locator: 'Fig. 3a–d',
    related: [
      ['Abstract · authors’ inference', 'Par1'],
      ['Discussion · arrival unknown', 'Par16'],
      ['Fig. 4a–f', 'Fig4'],
    ],
    anchor: 'Fig3',
  },
  limitation: {
    report:
      'Translocations were inferred from native status in other basins, not directly observed. Unequal sampling could affect their geographic pattern.',
    anchor: 'Par16',
  },
  findings: [
    {
      label: 'Occurrence',
      kind: 'occurrence',
      direction: 'closer',
      basis: 'ancestry',
      result:
        'Occurrence declined with both mean and nearest phylogenetic distance in the global models.',
      figure: 'Fig. 3a–d',
      anchor: 'Fig3',
    },
  ],
}

export const zhang2026: Study = {
  year: '2026',
  journal: 'PNAS',
  citation: 'Zhang et al. 2026',
  title:
    'Dark diversity framework reconciles Darwin’s naturalization conundrum for freshwater fish invasions',
  pmc: '13273314',
  doi: '10.1073/pnas.2604929123',
  site: '516 Swedish lakes',
  outcome: 'establishment',
  H: {
    heading: 'A prediction conditional on the lake',
    report:
      'The authors propose that the advantage of close or distant relatives depends on which species could live in the lake but are missing.',
    reading:
      'This changes the prediction itself. A single direction across all lakes would conceal the proposed reversal.',
    locator: 'Fig. 1',
    anchor: 'fig01',
  },
  O: {
    heading: 'Distance × lake conditions',
    report:
      'The model tests whether pool size and completeness modify the distance effect. Mean distance is measured to residents, including fish established by earlier introductions.',
    reading:
      'Dark diversity estimates suitable but absent species. Pool size adds them to the observed species. Completeness is ln(observed / dark). The same observed richness can describe different lakes.',
    locator: 'Phylogenetic analyses',
    related: [
      ['Species pool and completeness', 's8'],
      ['Statistical analyses', 's9'],
      ['Fig. 2', 'fig02'],
    ],
    anchor: 's7',
  },
  C: {
    heading: '748 introductions of 22 species',
    report:
      'In 516 Swedish lakes, 337 of 748 introductions succeeded by reproduction or persistence for more than 20 years. The paper describes a minimum of three species.',
    reading:
      'The archived script keeps introduction records with more than three resident species. A lake can contribute records on both sides of the cutoff. The sample and model both differ from Xu et al. 2022.',
    locator: 'Data collection',
    related: [['Fig. 2', 'fig02']],
    anchor: 's6',
  },
  E: {
    heading: 'The direction reverses',
    robustness:
      'The interactions retain their signs with nearest distance and in a phylogenetic Bayesian model. Observed richness alone gives an inconclusive interaction (Fig. S3).',
    report:
      'The fitted advantage shifts from close to distant relatives as the species pool grows or completeness falls.',
    reading:
      'The interactions support context dependence. The fitted direction matches Darwin’s prediction at some percentiles and opposes it at others. The figure gives neither ecological cutoffs nor separate tests of these slopes.',
    locator: 'Results · Fig. 3A–C',
    anchor: 'fig03',
  },
  limitation: {
    report:
      'The authors did not know how many individuals were introduced. They also had to infer which missing species could live in each lake.',
    anchor: 's4',
  },
  findings: [
    {
      label: 'Small pool',
      kind: 'curve',
      gradient: 'pool',
      percentile: 10,
      basis: 'ancestry',
      result: 'Close relatives had higher predicted establishment in lakes with smaller pools.',
    },
    {
      label: 'Large pool',
      kind: 'curve',
      gradient: 'pool',
      percentile: 90,
      basis: 'ancestry',
      result:
        'In lakes with larger species pools, distant relatives were more likely to establish.',
    },
    {
      label: 'High completeness',
      kind: 'curve',
      gradient: 'completeness',
      percentile: 90,
      basis: 'ancestry',
      result: 'At higher completeness, the model favoured close relatives.',
    },
    {
      label: 'Low completeness',
      kind: 'curve',
      gradient: 'completeness',
      percentile: 10,
      basis: 'ancestry',
      result: 'At lower completeness, the model favoured distant relatives.',
    },
  ],
}

export const studies = [xu2022, xu2024, zhang2026]
export const dimensions = { H: 'Hypothesis', O: 'Measures', C: 'Context', E: 'Evidence' }
export type Dimension = keyof typeof dimensions
export const keys = Object.keys(dimensions) as Dimension[]

export const source = (study: Study, anchor = '') =>
  `https://pmc.ncbi.nlm.nih.gov/articles/PMC${study.pmc}/${anchor ? '#' + anchor : ''}`
