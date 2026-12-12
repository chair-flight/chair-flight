import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { parse } from "yaml";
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
