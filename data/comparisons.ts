import type { Dimension } from './studies'

type Reading = { label: string; explanation: string }
type Comparison = { label: string } & Record<Dimension, readonly [Reading, Reading]>

// A change of metric is not by itself a change of hypothesis. Each rule is
// applied to the selected papers in the two-part readings below.
export const criteria = {
  H: {
    label: 'Prediction',
    rule: 'Keep the outcome fixed. If the same observation could count against one prediction but fit another, the claim has changed.',
    example:
      'Close kin doing better in a small pool runs against a universal distant-kin advantage, yet fits Zhang’s conditional prediction.',
  },
  O: {
    label: 'Measurement or meaning',
    rule: 'Changing how ancestry is summarised changes measurement. Changing what similarity means, who counts as a resident, or what counts as success can change the claim.',
    example:
      'Mean distance describes the assemblage; nearest distance singles out a potential competitor. This becomes a mechanistic distinction if the claim specifically concerns the closest relative.',
  },
  C: {
    label: 'Sampling and dependence',
    rule: 'Identify the observation, the candidate population and any shared records before treating results as independent.',
    example:
      'One lake can contribute multiple introductions. A species–basin pair can enter the global comparison without a recorded introduction.',
  },
  E: {
    label: 'Strength of evidence',
    rule: 'Compare directions only for the same outcome and conditions. Separate uncertainty in an estimate from an outcome that cannot answer the question.',
    example:
      'The nearest-distance interval in Xu 2022 spans zero. Xu 2024 measures occurrence instead. In Zhang 2026 the interaction tests variation in slopes, not each slope separately.',
  },
} as const

export const synthesis =
  'The Swedish records argue against a universal advantage for distant relatives. The fitted direction changes with lake conditions. Global occurrence cannot settle which fish establish after arrival.'

// Pairwise readings are editorial judgments, not author statements or workbook labels.
export const comparisons = {
  all: {
    label: 'All three studies',
    H: [
      {
        label: 'Darwin’s naturalization hypothesis',
        explanation:
          'Distant relatives may face less competition or share fewer enemies with resident fish.',
      },
      {
        label: 'Preadaptation',
        explanation:
          'Close relatives may share tolerances that help them survive. Both processes could operate together. Branch distances alone cannot identify either mechanism.',
      },
    ],
    O: [
      {
        label: 'Measurement',
        explanation:
          'Mean and nearest distances summarise ancestry across all residents or just the closest one. Body shape measures a different kind of similarity.',
      },
      {
        label: 'Meaning',
        explanation:
          'Replacing a known failed introduction with a basin absence changes the question. A fish may never have arrived.',
      },
    ],
    C: [
      {
        label: 'Unit of observation',
        explanation:
          'The Swedish records describe individual introductions. The global analysis pairs species with basins.',
      },
      {
        label: 'Dependence',
        explanation:
          'The Swedish studies draw on the same records. Three papers do not give three independent tests.',
      },
    ],
    E: [
      {
        label: 'The Swedish records',
        explanation:
          'The mean-distance model favours close relatives. In Zhang’s model, the fitted direction reverses at opposite ends of each gradient.',
      },
      {
        label: 'Limits of inference',
        explanation:
          'Xu’s nearest-distance estimate is inconclusive. Global occurrence is indirect. Neither resolves a general advantage after arrival.',
      },
    ],
  },
  '2022-2024': {
    label: 'Xu 2022 + Xu 2024',
    H: [
      {
        label: 'Shared idea',
        explanation:
          'Close relatives may tolerate similar environments, offsetting a competitive disadvantage.',
      },
      {
        label: 'Changed outcome',
        explanation:
          'The Swedish test begins with an introduction. The basin test includes the process that brings fish to a basin.',
      },
    ],
    O: [
      {
        label: 'Measurement',
        explanation:
          'Both papers use mean and nearest phylogenetic distance. Only the lake study also tests morphological traits.',
      },
      {
        label: 'Meaning',
        explanation:
          'An unsuccessful introduction and a basin where the fish is absent both get a zero. Only the first documents arrival.',
      },
    ],
    C: [
      {
        label: 'Sampling',
        explanation:
          'One sample follows introductions to Swedish lakes. The other constructs candidate basins within countries.',
      },
      {
        label: 'Interpretation',
        explanation:
          'Differences in transport and stocking can affect the global pattern before any ecological filtering takes place.',
      },
    ],
    E: [
      {
        label: 'Similar direction',
        explanation:
          'The preferred Swedish ancestry model and the global occurrence models favour close relatives.',
      },
      {
        label: 'Different inference',
        explanation:
          'Only the former directly contradicts the distant-relative prediction after arrival. Their coefficients are not comparable effect sizes.',
      },
    ],
  },
  '2022-2026': {
    label: 'Xu 2022 + Zhang 2026',
    H: [
      {
        label: 'Shared outcome',
        explanation: 'Both papers ask which introduced fish establish in Swedish lakes.',
      },
      {
        label: 'Changed prediction',
        explanation:
          'Xu estimates an overall association. Zhang predicts its sign will depend on the pool of suitable species and how many are present.',
      },
    ],
    O: [
      {
        label: 'Reference community',
        explanation:
          'Xu describes distances to native fish. Zhang explicitly counts earlier successful introductions as residents. The same distance formula need not compare the same fish.',
      },
      {
        label: 'Conditional prediction',
        explanation:
          'Zhang tests whether the distance slope varies with lake conditions. That question differs from asking for a single overall slope.',
      },
    ],
    C: [
      {
        label: 'Shared records',
        explanation:
          'Zhang starts from the 965 introductions used by Xu and retains 748. The richness criterion changes the sample.',
      },
      {
        label: 'What stays uncertain',
        explanation:
          'The papers describe persistence thresholds differently. Wording alone cannot show whether any individual outcome was recoded.',
      },
    ],
    E: [
      {
        label: 'Nearest relative',
        explanation:
          'Xu’s nearest-distance interval spans zero. Zhang still finds interactions with nearest distance. An overall association and a change in slope are different tests.',
      },
      {
        label: 'Shared sample history',
        explanation:
          'The papers differ in both sample and model. Their results cannot tell us which change accounts for the difference.',
      },
    ],
  },
  '2024-2026': {
    label: 'Xu 2024 + Zhang 2026',
    H: [
      {
        label: 'Shared idea',
        explanation:
          'Both studies consider whether relatives share an advantage in the same environment.',
      },
      {
        label: 'Changed prediction',
        explanation:
          'One models geographical occurrence. The other predicts that local conditions can reverse the effect of distance after arrival.',
      },
    ],
    O: [
      {
        label: 'Measurement',
        explanation:
          'Both include mean phylogenetic distance. Zhang also estimates suitable but absent species.',
      },
      {
        label: 'Two kinds of absence',
        explanation:
          'Xu codes absence of the focal fish as zero. Zhang uses missing community members to describe the lake, not to infer introduction failure.',
      },
    ],
    C: [
      {
        label: 'Scale',
        explanation:
          'The global comparison spans river basins. The Swedish events are nested in lakes and repeated across species.',
      },
      {
        label: 'Limits',
        explanation:
          'A biogeographic realm is not a measure of local completeness. Moving from one analysis to the other changes more than spatial scale.',
      },
    ],
    E: [
      {
        label: 'Occurrence',
        explanation:
          'Close relatives tend to occur together globally. Some regional tests do not resolve a direction.',
      },
      {
        label: 'Establishment',
        explanation:
          'Lakes with low completeness favour more distant relatives in the fitted model. The two results concern different outcomes.',
      },
    ],
  },
} as const satisfies Record<string, Comparison>
export type Pair = keyof typeof comparisons
