import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { parse } from "yaml";
import { Layout } from "./enroute-layout.ts";
import { degrees, projection } from "./enroute-model.ts";
import { compileEnroute } from "./render-enroute.ts";
import { compileTerminal } from "./render-terminal.ts";
import { compileVfr } from "./render-vfr.ts";

function chart(name: string) {
  return parse(
    readFileSync(
      new URL(
        `../../content/question-bank-atpl-a/chart-blueprints/${name}.yaml`,
        import.meta.url,
      ),
      "utf8",
    ),
  );
}
test("west and south are signed and the origin is fixed", () => {
  assert.deepEqual(degrees("S34.1 W1.2"), [-34.1, -1.2]);
  assert.throws(() => degrees("N91 E0"));
  const project = projection({
    origin: "N0 W179",
    at: [40, 50],
    north: [0, -10],
    east: [10, 0],
  });
  assert.deepEqual(project(0, -179), [40, 50]);
  assert.deepEqual(project(1, 179), [20, 40]);
});
test("Alicante routes share a single junction and reject unresolved endpoints", () => {
  const c = chart("terminal-leal-19-1-vfr-area");
  const legs = () => {
    const group = compileVfr(c).drawing.find(
      (item) => "draw" in item && item.draw === "group",
    );
    assert.ok(group && "children" in group && group.children);
    return group.children.filter(
      (item) => "draw" in item && item.draw === "vfr-route",
    );
  };
  const original = legs();
  c.waypoints.JUNCTION = "N38.22 W0.61";
  const moved = legs();
  assert.equal(
    original.filter(
      (item, i) => JSON.stringify(item) !== JSON.stringify(moved[i]),
    ).length,
    3,
  );
  delete c.waypoints.JUNCTION;
  assert.throws(() => legs(), /Unknown VFR point/);
});
test("Nantes insets retain the published coordinates and departure note", () => {
  const c = chart("terminal-lfrs-19-1-vfr-area");
  const output = JSON.stringify(compileVfr(c));
  assert.match(output, /N46 50.8 {2}W001 52.9/);
  assert.match(output, /ARR 1500′ \/ DEP 1000′/);
});
test("enroute rejects unresolved navigation points and stale offsets", () => {
  const c = chart("enr-elo-2-north-sea-and-amsterdam");
  const render = () => compileEnroute(c, () => 8);
  render();
  c.deconfliction["MISSING.label"] = { offset: [0, 1] };
  assert.throws(render, /Unknown deconfliction/);
  delete c.deconfliction["MISSING.label"];
  delete c.fixes.TULIP;
  assert.throws(render, /Unknown navigation point/);
});

test("every chart has one standalone SVG with resolved glossary references", () => {
  const bank = new URL("../../content/question-bank-atpl-a/", import.meta.url);
  const ids = new Set<string>();
  for (const file of readdirSync(new URL("chart-blueprints/", bank)).filter(
    (file) => file.endsWith(".yaml"),
  )) {
    const yaml = readFileSync(
      new URL(`chart-blueprints/${file}`, bank),
      "utf8",
    );
    assert.doesNotMatch(
      yaml,
      /(?:^|[{,\s])(?:draw|drawing|geometry|layers|reuse|href|transform)\s*:/m,
      file,
    );
    const c = chart(file.slice(0, -5));
    assert.ok(c.type && c.id && !ids.has(c.id), file);
    ids.add(c.id);
    const svg = readFileSync(new URL(`annexes/${c.id}.svg`, bank), "utf8");
    assert.ok(svg.includes(`data-annex="${c.id}"`), file);
    assert.doesNotMatch(svg, /<image\b|\bNaN\b|\bInfinity\b/);
    const defs = Array.from(svg.matchAll(/\sid="([^"]+)"/g), (m) => m[1]);
    const unique = new Set(defs);
    assert.equal(unique.size, defs.length, file);
    for (const [, link, paint] of svg
      .replace(/<style>[\s\S]*?<\/style>/g, "")
      .matchAll(/href="#([^"]+)"|url\(#([^)]+)\)/g)) {
      assert.ok(unique.has(link ?? paint), `${file} missing ${link ?? paint}`);
    }
  }
  assert.ok(ids.has("AASQ") && ids.has("ASNU"));
  assert.ok(!ids.has("AASA") && !ids.has("ADSV"));
});

test("terminal legs follow the named anchors, clip clearances and reject missing points", () => {
  const c = {
    type: "star",
    id: "TEST",
    airport: "TEST",
    index: "10-2",
    canvas: [110, 110],
    fixes: {
      A: { at: [0, 0], type: "rnav" },
      B: { at: [100, 0], type: "rnav" },
    },
    routes: [
      {
        routeSegment: {
          from: "A",
          to: "B",
          clearance: [5, 9],
          termination: "track",
        },
      },
    ],
  };
  const draw = () => JSON.stringify(compileTerminal(c));
  assert.match(draw(), /M5,0 91,0/);
  c.fixes.B.at = [0, 100];
  assert.match(draw(), /M0,5 0,91/);
  c.fixes.B.at = [0, 10];
  assert.throws(draw, /Overlapping/);
  c.routes[0].routeSegment.to = "C";
  assert.throws(draw, /Unknown terminal point/);
});

test("label layout considers rotated extents and counts each obstacle once", () => {
  const layout = new Layout([0, 0, 500, 500]);
  assert.deepEqual(
    layout.place(
      [
        [200, 10],
        [6, 140],
      ],
      84,
      10,
      90,
    ),
    [6, 140],
  );
  layout.reserve([128, 200], 128, 40);
  layout.reserve([350, 210], 4, 4);
  assert.deepEqual(
    layout.place(
      [
        [128, 200],
        [350, 210],
      ],
      110,
      14,
    ),
    [128, 200],
  );
  layout.track([190, 400], 60000, 0);
  assert.deepEqual(
    layout.place(
      [
        [200, 400],
        [200, 420],
      ],
      40,
      8,
      0,
      true,
    ),
    [200, 420],
  );
});

test("ED-4 crops refer to four canonical sheets and keep their markers in view", () => {
  const bank = new URL("../../content/question-bank-atpl-a/", import.meta.url);
  const read = (file: string) =>
    parse(readFileSync(new URL(file, bank), "utf8"));
  const sheets = new Map<
    string,
    {
      canvas: number[];
      airports: Record<string, { at: string }>;
      project: ReturnType<typeof projection>;
    }
  >();
  for (const file of readdirSync(new URL("chart-blueprints/", bank))) {
    if (!file.startsWith("enr-ed-4-")) continue;
    const c = read(`chart-blueprints/${file}`);
    assert.equal(c.type, "sectional");
    sheets.set(c.id, {
      canvas: c.canvas,
      airports: c.airports,
      project: projection(c.projection),
    });
  }
  assert.deepEqual([...sheets.keys()].sort(), ["AEXH", "ANOC", "ARMA", "ARMO"]);
  const catalog = new Set<string>();
  for (const a of read("metadata.yaml").annexes) {
    const sheet = sheets.get(a.id);
    if (sheet) {
      assert.deepEqual([a.width, a.height], sheet.canvas);
      assert.equal(a.format, "svg");
      catalog.add(a.id);
    }
  }
  assert.deepEqual(catalog, new Set(sheets.keys()));
  const seen = new Set<string>();
  for (const chapter of [
    "033.01",
    "033.02",
    "061.01",
    "061.02",
    "061.03",
    "061.04",
  ]) {
    for (const q of read(`questions/${chapter}.yaml`)) {
      for (const a of q.annexes ?? []) {
        const sheet = sheets.get(a.annexId);
        if (!sheet) continue;
        seen.add(a.annexId);
        const [width, height] = sheet.canvas;
        const [x, y, w, h] = a.viewport ?? [0, 0, width, height];
        assert.ok(
          x >= 0 &&
            y >= 0 &&
            w > 0 &&
            h > 0 &&
            x + w <= width &&
            y + h <= height,
          a.id,
        );
        const inside = ([u, v]: number[]) =>
          assert.ok(u >= x && u <= x + w && v >= y && v <= y + h, a.id);
        for (const mark of a.annotations ?? []) {
          if (mark.type === "line") {
            inside(mark.from);
            inside(mark.to);
          } else {
            inside([mark.x, mark.y]);
          }
        }
        if (q.id === "QKVBO") {
          for (const id of ["ETIH", "EDNB"]) {
            inside(sheet.project(...degrees(sheet.airports[id].at)));
          }
        }
        if (q.id === "QNEFI" || q.id === "QTGGD") {
          const labels = a.annotations
            .filter((m: { type: string }) => m.type === "text")
            .map((m: { text: string }) => m.text);
          assert.deepEqual(labels, [
            "10:07",
            ...(q.id === "QNEFI" ? [1, 2, 3, 4] : [5, 6, 7, 8]).map(
              (n) => `DR-${n}`,
            ),
          ]);
        }
      }
    }
  }
  assert.deepEqual(seen, new Set(sheets.keys()));
});
