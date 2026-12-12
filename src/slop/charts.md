# Chart batches

Run these from the repository root with Node 24 or newer.

```sh
node src/slop/render-chart-batch.ts elo
node src/slop/render-chart-batch.ts ehi
node src/slop/render-chart-batch.ts ed4
node src/slop/render-chart-batch.ts terminal
node src/slop/render-chart-batch.ts AASA ACDA ADKV ADSV ADWQ ADXN AGVL AKEV
node src/slop/render-chart-batch.ts --check
node --test src/slop/chart.test.ts
```

With no IDs the batch discovers every chart in the ATPL(A) blueprint folder. One YAML file owns each output. No chart loads another blueprint. The batch groups are `elo`, `ehi`, `ed4` and `terminal`. Each output is rendered once into a temporary directory. The command copies results into the ATPL(A) annexes after all renders succeed. With `--check` it compares bytes and exits unsuccessfully on drift without updating the bank.

E(LO) 2 consists of AASQ and ASNU. The old western scan names AASA, ADSV, AQIT, ATAE, ATNS and ATZI select AASQ on the command line. ASNU is the eastern chart.

## Geographic blueprints

The chart type selects the schema. See ASNU for `enr` and the Alicante and Nantes 19-1 plates for `vfr`. The compiler rejects untyped drawing and layer blueprints. Each geographic chart contains its own terrain. The renderer reads the shared definitions in `public/images/jeppesen/glossary.svg`.

Use unsigned decimal degrees with hemispheres, latitude first. Positions reconstructed from the historical grid are estimates. The projection maps its origin to `at`. The two vectors describe a degree of northing and equatorial easting in canvas units. The conic projection applies latitude scaling. Page dimensions, frame and deconfliction offsets use canvas units.

Define a fix or station once. Reference its ID in ordered route lists. For an unnamed junction shared between VFR routes use a waypoint such as Alicante's JUNCTION. Route direction is relative to the list, with outbound pointing to the last entry. Off-map reporting points retain their geographic positions and have an inset location for the printed box. Enroute leg keys use the two IDs in route order. Enter published courses and distances directly. Deconfliction changes placement only.

## ED-4 sectional charts

Use `type: sectional`. Each of the four files owns its projection, terrain, roads, stations, airspace, elevations and place names. Enter positions in decimal degrees with hemisphere prefixes. The renderer projects the half-degree grid and minute ticks, builds runway and station symbols from the glossary and places labels around reserved marks. Runway angles describe the printed runway axis in degrees clockwise from the page horizontal. Terrain polygons are generalized from the historical scans. Coordinate precision preserves registration through regeneration and does not indicate survey accuracy.

| Chart | Coverage | Earlier annex IDs |
| --- | --- | --- |
| ANOC | Swabian Jura and Lake Constance | AAIZ, AHGJ |
| AEXH | Eastern Bavaria and the Danube | AFBX, AHNI, APIG, AOVK |
| ARMO | Linz and northern Austria | |
| ARMA | Enns valley and the Styrian Alps | AWCF |

Use the canonical annex ID in questions. A question can crop the sheet with `viewport: [x, y, width, height]` in output units. Annotations remain in full-sheet coordinates. For example, QNEFI and QTGGD share the Deggendorf crop and supply their own dead reckoning markers. Keep answer choices out of the chart itself.

## Terminal blueprints

Use `star` for arrivals, `sid` for departures, `approach` for instrument approaches, `airport` for airport plans, `radar` for radar minima, and `procedures` for text pages. Ordered sections keep map content, the profile and printed tables separate. Use names in `fixes` and `stations` for the plan. A `schematic` entry gives the printed position on a diagram explicitly marked as not to scale. A page position is a pair of numbers. Use a named reference with an offset for a label that should follow a fix.

For example, the following STAR leg uses the MABUX and KOVAM positions from AEOY. The renderer trims the centerline at each end and places the track arrow. Clearance is in page units.

```yaml
routes:
  - routeSegment:
      from: MABUX
      to: KOVAM
      clearance: [11.2, 12]
      termination: track
      weight: 2.1
      course: "120"
      details:
        - {field: course, at: {ref: MABUX, offset: [10.316, 3.751]}, angle: 28.2, size: 13.2}
```

A `courseBlock` joins course, aircraft category and arrow. Use `runwayEnd` for a number and bearing, `graduations` for grid and scale ticks, and `arcLabel` for curved sector names. See AJAL, ADDW and ACJR. The compiler uses the common glossary for these marks. Terrain outlines, irregular table rulings, annotation placements and some legacy map features still have explicit geometry in the terminal files. Those placements need review when changing the layout.

## Accuracy

These are historical study reproductions, unsuitable for navigation. The migrated geographic positions are estimates from chart registration and existing drawings. Printed numbers, the assignment of labels to legs, and map intersections need checking against the source edition. The batch check verifies reproducibility and does not establish that the source data is correct.
