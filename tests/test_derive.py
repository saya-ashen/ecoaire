"""Offline checks on constructed examples, independent of the published sample counts."""

from io import StringIO
import unittest
from xml.etree.ElementTree import Element

from scripts.derive import audit_records, checked_file, digitize, sample, vertices


class FigureTests(unittest.TestCase):
    def test_stroke_translation_scale_and_inverted_y(self):
        path = Element('path', transform='matrix(2,0,0,-3,10,20)', d='M 1 2 L 3 4')
        self.assertEqual(vertices(path), [(12, 14), (16, 8)])
        path.set('transform', 'matrix(1,1,0,-1,0,0)')
        with self.assertRaisesRegex(ValueError, 'transform'):
            vertices(path)

    def test_interpolation_uses_only_the_enclosing_segment(self):
        line = [(0, 0), (1, .8), (2, .6)]
        self.assertEqual(sample(line, .5), .4)
        self.assertEqual(sample(line, 1.5), .7)
        self.assertEqual(sample(line, 2), .6)
        for x in (-1, 3):
            with self.assertRaisesRegex(ValueError, 'Outside'):
                sample(line, x)
        with self.assertRaisesRegex(ValueError, 'increasing'):
            sample([(0, 0), (0, 1)], 0)

    def test_wrong_page_is_not_an_empty_result(self):
        with self.assertRaisesRegex(ValueError, 'ten curves'):
            digitize(StringIO('<svg/>'))


class RecordTests(unittest.TestCase):
    selection = 'first_intro_data <- alldata3 %>%\ngroup_by(Lake_name) %>%\nfilter(n() == 1) %>%'

    def test_count_events_before_lakes_and_distinguish_names_from_ids(self):
        rows = [dict(Lake_ID=lake, Lake_name=name, Species_richness=richness,
                     Introduction_outcome=outcome, Introduced_species_names='fish')
                for lake, name, richness, outcome in [
                    (1, 'A', 2, 0), (1, 'A', 3, 1), (1, 'A', 4, 1),
                    (2, 'B', 3, 0), (3, 'A', 5, 0), (4, 'C', 5, 1)]]
        counts = audit_records(rows, self.selection, 7)
        self.assertEqual(counts['atLeastThree']['events'], 5)
        self.assertEqual(counts['aboveThree'], dict(events=3, lakes=3, successes=2, species=1))
        self.assertEqual(counts['exactlyThree'], dict(lakes=2, alsoRetained=1, lost=1))
        self.assertEqual(counts['s8']['lakeNames'], 2)
        self.assertEqual(counts['s8']['singletons'], 1)

    def test_changed_selection_is_not_assumed_equivalent(self):
        with self.assertRaisesRegex(ValueError, 'Fig. S8'):
            audit_records([], self.selection.replace('filter(n() == 1)', 'slice(1)'), 1)

    def test_unrecognised_file_is_rejected_before_parsing(self):
        with self.assertRaisesRegex(ValueError, 'Unexpected Figshare'):
            checked_file(__file__, '0' * 64)
