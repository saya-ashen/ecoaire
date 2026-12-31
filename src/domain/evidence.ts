import { source, keys, type Study, type Dimension } from '../../data/studies'
import { archive, supplements, sensitivity, scriptUrl } from '../../data/evidence'
import { distances, assess } from './assessment'

// Keep the same supplemental locators in the comparison, JSON and flat CSV.
const evidenceLinks = {
  '2022': Object.values(distances).map((model) => ({
    label: `${model.label} · Table S1 (PDF)`,
    url: model.url,
  })),
  '2024': [
    { label: 'Global models · Table S1 (PDF)', url: supplements.global },
    { label: 'Basin area · Table S2 (PDF)', url: supplements.area },
  ],
  '2026': [
    { label: 'Interactions · Table S1 (PDF)', url: supplements.interactions },
    { label: 'Phylogenetic model · Table S2 (PDF)', url: sensitivity.phylogenetic.url },
    { label: 'Nearest distance · Table S3 (PDF)', url: sensitivity.nearest.url },
  ],
}

export function noteRecord(study: Study, key: Dimension) {
  const note = study[key]
  const related = (note.related ?? []).map(([label, anchor]) => ({
    label,
    url: source(study, anchor),
  }))
  if (key === 'E') related.push(...evidenceLinks[study.year])
  if (key === 'C' && study.year === '2026') {
    related.push(
      { label: 'Figshare v12 · archived script and records', url: archive },
      { label: 'Richness cutoff · archived R script', url: scriptUrl },
    )
  }
  return { key, ...note, url: source(study, note.anchor), related }
}

export function studyRecord(study: Study) {
  const { year, citation, doi, title, journal, site, outcome, limitation } = study
  return {
    year,
    citation,
    doi,
    title,
    journal,
    site,
    outcome,
    url: source(study),
    limitation: { ...limitation, url: source(study, limitation.anchor) },
    notes: keys.map((key) => noteRecord(study, key)),
    assessments: study.findings.map((finding) => assess(study, finding)),
  }
}
