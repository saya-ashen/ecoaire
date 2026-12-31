"""Recompute the aggregate audit and read Zhang et al. Fig. 3B/C from PDF page 4.

Usage: python3 scripts/derive.py z.svg fish.csv z.R > data/derived.json
See README for the pinned files and pdftocairo command. No R code is executed.
"""

from collections import Counter
import csv
import hashlib
import json
from pathlib import Path
import re
import sys
import xml.etree.ElementTree as ET


def checked_file(path, digest):
    content = Path(path).read_bytes()
    if hashlib.sha256(content).hexdigest() != digest:
        raise ValueError(f'Unexpected Figshare v12 file: {path}')
    return content.decode('latin1')


def audit(csv_path, script_path):
    script = checked_file(script_path, 'bacc2f14805ad9120e0f1715e79cdcac9cd740200ca234aef836092153909786')
    line = next(i for i, text in enumerate(script.splitlines(), 1)
                if 'fishphy <- fish.add.fd.all[fish.add.fd.all$Species_richness > 3,]' in text)
    data = checked_file(csv_path, 'fa653114f36518d8c8bc41b3019e6150cb274490031b61a6fe977cd1ef4161ec')
    return audit_records(list(csv.DictReader(data.splitlines())), script, line)


def audit_records(rows, script, line):
    """Compare event-level cutoffs before counting distinct lakes or lake names."""

    def count(minimum):
        kept = [row for row in rows if int(row['Species_richness']) >= minimum]
        return dict(events=len(kept), lakes=len({r['Lake_ID'] for r in kept}),
                    species=len({r['Introduced_species_names'] for r in kept}),
                    successes=sum(int(r['Introduction_outcome']) for r in kept))

    # Richness belongs to the event. A lake can contribute rows on both sides.
    three = {r['Lake_ID'] for r in rows if int(r['Species_richness']) == 3}
    retained = [r for r in rows if int(r['Species_richness']) > 3]
    lakes = {r['Lake_ID'] for r in retained}

    # Compare rules on the CSV only, not on the R model's joined input.
    lines = [text.strip() for text in script.splitlines()]
    start = lines.index('first_intro_data <- alldata3 %>%')
    if lines[start + 1:start + 3] != ['group_by(Lake_name) %>%', 'filter(n() == 1) %>%']:
        raise ValueError('Unexpected Fig. S8 selection')
    names = Counter(r['Lake_name'] for r in retained)
    return dict(scriptLine=line, all=count(0), atLeastThree=count(3), aboveThree=count(4),
                exactlyThree=dict(lakes=len(three), alsoRetained=len(three & lakes),
                                  lost=len(three - lakes)),
                s8=dict(firstLine=start + 1, lastLine=start + 3, lakeNames=len(names),
                        singletons=sum(n == 1 for n in names.values())))


def vertices(path):
    # Undo the local translation and y inversion of each PDF stroke.
    transform = path.get('transform', '')
    if not (transform.startswith('matrix(') and transform.endswith(')')):
        raise ValueError('Expected a matrix transform')
    a, b, c, d, tx, ty = map(float, transform[7:-1].split(','))
    if b or c or a <= 0 or d >= 0:
        raise ValueError('Unexpected transform')
    points = re.findall(r'[ML] ([\d.e+-]+) ([\d.e+-]+)', path.get('d'))
    return [(tx + a * float(x), ty + d * float(y)) for x, y in points]


def sample(points, x):
    # Only interpolate adjacent vertices of the same plotted line, never quantiles.
    if any(x1 <= x0 for (x0, _), (x1, _) in zip(points, points[1:])):
        raise ValueError('Expected strictly increasing MPD coordinates')
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        if x0 <= x <= x1:
            return round(y0 + (y1 - y0) * (x - x0) / (x1 - x0), 3)
    raise ValueError('Outside the plotted MPD range')


def digitize(svg):
    paths = [p for p in ET.parse(svg).iter('{http://www.w3.org/2000/svg}path')
             if p.get('stroke-width') == '0.951']
    lines = [p for p in paths if p.get('d').count('L') > 80]
    ticks = [vertices(p)[::2] for p in paths if p.get('d').count('M') == 3
             and p.get('stroke', '').startswith('rgb(19.')]
    if len(lines) != 10 or len(ticks) != 4:
        raise ValueError('Expected ten curves and four sets of ticks on page 4')
    grid = [i / 100 for i in range(30, 91, 5)]
    result = {'mpd': grid, 'quantiles': [10, 30, 50, 70, 90]}
    for i, name in enumerate(('pool', 'completeness')):
        # Left-to-right ticks: MPD 0.4, 0.6, 0.8. Bottom-to-top: P 0, 0.5, 1.
        yt, xt = ticks[i*2:i*2+2]
        x0, x1 = xt[0][0], xt[2][0]
        y0, y1 = yt[0][1], yt[2][1]
        if x0 >= x1 or y0 <= y1 or abs(xt[1][0] - (x0+x1)/2) > .01 or abs(yt[1][1] - (y0+y1)/2) > .01:
            raise ValueError('Unexpected axis calibration')
        curves = []
        # Legend and curve strokes use the same increasing red channel (10th to 90th).
        for path, red in zip(lines[i*5:i*5+5], [0, 14, 38, 71, 100]):
            if round(float(path.get('stroke').split('%')[0][4:])) != red:
                raise ValueError('Unexpected legend order')
            points = [(.4 + .4 * (x-x0)/(x1-x0), (y-y0)/(y1-y0)) for x, y in vertices(path)]
            if not all(0 <= y <= 1 and .27 <= x <= .95 for x, y in points):
                raise ValueError('Unexpected curve bounds')
            curves.append([sample(points, x) for x in grid])
        result[name] = curves
    return result


if __name__ == '__main__':
    _, svg, data, script = sys.argv
    print(json.dumps(dict(audit=audit(data, script), figure3=digitize(svg)), indent=2))
