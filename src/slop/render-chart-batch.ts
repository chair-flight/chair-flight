import { copyFile, mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parse } from "yaml";
import { renderChart } from "./render-chart-blueprint.ts";

const bank = join(import.meta.dirname, "../../content/question-bank-atpl-a");
const sources = join(bank, "chart-blueprints");
// Source names remain usable on the command line. Each output reads just its own file.
const aliases = new Map(
  ["AASA", "ADSV", "AQIT", "ATAE", "ATNS", "ATZI"].map((id) => [id, "AASQ"]),
);
for (const [id, target] of Object.entries({
  AAIZ: "ANOC",
  AHGJ: "ANOC",
  AFBX: "AEXH",
  AHNI: "AEXH",
  APIG: "AEXH",
  AOVK: "AEXH",
  AWCF: "ARMA",
})) {
  aliases.set(id, target);
}
const groups = {
  ed4: new Set<string>(),
  elo: new Set<string>(),
  ehi: new Set<string>(),
  terminal: new Set<string>(),
};
const charts = new Map<string, string>();
for (const file of (await readdir(sources)).sort()) {
  if (!file.endsWith(".yaml")) {
    continue;
  }
  const { id, type } = parse(await readFile(join(sources, file), "utf8"));
  if (typeof id !== "string" || !/^A[A-Z]{3}$/.test(id) || charts.has(id)) {
    throw new Error(`Invalid or duplicate chart ID in ${file}`);
  }
  const group = file.startsWith("enr-ed-4-")
    ? "ed4"
    : file.startsWith("enr-elo-")
      ? "elo"
      : file.startsWith("enr-ehi-")
        ? "ehi"
        : "terminal";
  if (
    (group === "ed4") !== (type === "sectional") ||
    (group === "elo" || group === "ehi") !== (type === "enr")
  ) {
    throw new Error(`Incorrect chart family: ${file}`);
  }
  charts.set(id, file);
  groups[group].add(id);
}
const args = process.argv.slice(2);
const check = args.includes("--check");
const requested = args.filter((arg) => arg !== "--check");
const outputs = new Set<string>();
for (const arg of requested.length
  ? requested
  : ["elo", "ehi", "ed4", "terminal"]) {
  if (arg === "ed4" || arg === "elo" || arg === "ehi" || arg === "terminal") {
    for (const name of groups[arg]) {
      outputs.add(name);
    }
    continue;
  }
  const source = arg.toUpperCase();
  const id = aliases.get(source) ?? source;
  if (!charts.has(id)) {
    throw new Error(`Unknown chart: ${arg}`);
  }
  if (id !== source) {
    console.log(source, "→", id);
  }
  outputs.add(id);
}
const temp = await mkdtemp(join(tmpdir(), "charts-"));
try {
  for (const id of outputs) {
    const file = join(temp, `${id}.svg`);
    const source = charts.get(id);
    if (!source) {
      throw new Error(`Missing blueprint for ${id}`);
    }
    await renderChart(join(sources, source), file);
    if (check) {
      const target = join(bank, "annexes", `${id}.svg`);
      if (!(await readFile(file)).equals(await readFile(target))) {
        console.error(id, "needs regeneration");
        process.exitCode = 1;
      }
    }
  }
  if (!check) {
    for (const id of outputs) {
      await copyFile(
        join(temp, `${id}.svg`),
        join(bank, "annexes", `${id}.svg`),
      );
    }
  }
  console.log(
    check ? "Checked" : "Rendered",
    outputs.size,
    "charts",
    [...outputs].join(" "),
  );
} finally {
  await rm(temp, { recursive: true, force: true });
}
