import { z } from "zod/mini";

const number = z.number();
const positive = number.check(z.positive());
const pair = z.tuple([number, number]);
const name = z.string().check(z.minLength(1));
export const coordinate = name.check(
  z.regex(/^[NS]\d+(?:\.\d+)? [EW]\d+(?:\.\d+)?$/),
);
const list = z.array(name);
const lines = z.array(z.array(coordinate).check(z.minLength(2)));
const labels = z.array(
  z.strictObject({ at: coordinate, text: name, angle: z.optional(number) }),
);
const course = z.optional(z.int().check(z.minimum(0), z.maximum(359)));
const legFields = {
  designator: z.optional(z.enum(["forward", "reverse", "both"])),
  courseAtStart: course,
  courseAtEnd: course,
  distance: z.optional(positive),
  total: z.optional(positive),
  mea: z.optional(name),
  note: z.optional(name),
  levels: z.optional(z.enum(["odd", "even"])),
};
const leg = z.strictObject(legFields);
const fix = z.strictObject({
  at: coordinate,
  reporting: z.optional(z.enum(["optional", "compulsory"])),
  type: z.optional(z.enum(["rnav", "intersection"])),
  onRequest: z.optional(name),
});
export const projectionSchema = z.strictObject({
  origin: coordinate,
  at: pair,
  north: pair,
  east: pair,
});
export const enrouteSchema = z.strictObject({
  type: z.literal("enr"),
  id: name,
  title: name,
  canvas: z.tuple([positive, positive]),
  viewport: z.optional(z.tuple([number, number, positive])),
  frame: z.tuple([number, number, number, number]),
  projection: projectionSchema,
  grid: z._default(
    z.strictObject({
      latitudes: z.array(number),
      longitudes: z.array(number),
    }),
    { latitudes: [], longitudes: [] },
  ),
  terrain: z.prefault(
    z.strictObject({
      water: z.optional(
        z.union([z.literal(true), z.strictObject({ name, at: coordinate })]),
      ),
      land: z._default(lines, []),
      lakes: z._default(lines, []),
      soundings: z._default(labels, []),
    }),
    {},
  ),
  variation: z._default(
    z.array(z.strictObject({ via: z.array(coordinate), labels })),
    [],
  ),
  moras: z._default(
    z.array(z.strictObject({ at: coordinate, altitude: positive })),
    [],
  ),
  fixes: z.record(name, z.union([coordinate, fix])),
  exits: z._default(z.record(name, coordinate), {}),
  stations: z._default(
    z.record(
      name,
      z.strictObject({
        type: z.enum(["vor-dme", "tacan", "ndb", "dme"]),
        at: coordinate,
        name: z.optional(name),
        frequency: name,
        channel: z.optional(positive),
        serviceVolume: z.optional(name),
        rose: z.optional(z.boolean()),
        box: z.optional(z.enum(["north", "south"])),
      }),
    ),
    {},
  ),
  airports: z._default(
    z.record(
      name,
      z.strictObject({
        at: name,
        name,
        info: name,
        type: z.optional(z.enum(["military", "vfr"])),
        radio: z.optional(name),
        localizers: z.optional(z.array(number)),
        zone: z.optional(positive),
        airspaceClass: z.optional(name),
        stations: z.optional(list),
      }),
    ),
    {},
  ),
  airways: z._default(
    z.record(
      name,
      z.strictObject({
        designator: z.optional(name),
        via: list.check(z.minLength(2)),
        legs: z.optional(z.record(name, leg)),
      }),
    ),
    {},
  ),
  segments: z._default(
    z.array(z.strictObject({ via: z.tuple([name, name]), ...legFields })),
    [],
  ),
  routeLabels: z._default(
    z.strictObject({
      designator: z.optional(labels),
      distance: z.optional(labels),
      course: z.optional(labels),
      mea: z.optional(labels),
    }),
    {},
  ),
  aerodromes: z._default(
    z.array(z.strictObject({ at: coordinate, military: z.boolean() })),
    [],
  ),
  references: z._default(labels, []),
  connections: z._default(z.array(z.tuple([name, name])), []),
  airspace: z.prefault(
    z.strictObject({
      specialUse: z._default(lines, []),
      dividers: z._default(lines, []),
      rings: z._default(
        z.array(z.strictObject({ at: coordinate, radius: positive })),
        [],
      ),
      boundaries: z._default(
        z.array(
          z.strictObject({
            type: z.enum(["sector", "advisory", "control", "terminal"]),
            via: z.array(coordinate),
          }),
        ),
        [],
      ),
      shading: z._default(lines, []),
      identifiers: z._default(labels, []),
      pointers: z._default(lines, []),
      sectors: z._default(labels, []),
      controlled: z._default(
        z.array(
          z.strictObject({
            at: coordinate,
            name: list,
            classification: name,
            limit: name,
            above: z.optional(list),
          }),
        ),
        [],
      ),
      refuelling: z._default(labels, []),
      fir: z._default(
        z.array(z.strictObject({ via: z.array(coordinate), labels })),
        [],
      ),
      helicopter: z._default(lines, []),
      helicopterLabels: z._default(labels, []),
    }),
    {},
  ),
  terminalReferences: z._default(
    z.array(
      z.strictObject({ airport: name, name, at: coordinate, angle: number }),
    ),
    [],
  ),
  platforms: z._default(z.array(z.strictObject({ at: coordinate, name })), []),
  communications: z._default(
    z.array(
      z.strictObject({
        at: coordinate,
        service: name,
        channels: list,
        weather: z.optional(z.boolean()),
      }),
    ),
    [],
  ),
  notes: z._default(
    z.array(z.strictObject({ at: coordinate, lines: list })),
    [],
  ),
  margins: z._default(
    z.strictObject({
      columns: list,
      east: list,
      south: list,
      stations: z.record(name, z.strictObject({ name, frequency: name })),
    }),
    { columns: [], east: [], south: [], stations: {} },
  ),
  deconfliction: z.optional(
    z.record(
      name,
      z.union([
        z.strictObject({ along: number.check(z.minimum(0), z.maximum(1)) }),
        z.strictObject({ offset: pair }),
      ]),
    ),
  ),
});
export type Enroute = z.infer<typeof enrouteSchema>;
export type Point = [number, number];
export type Leg = z.infer<typeof leg>;
export function degrees(value: string): Point {
  const [lat, lon] = coordinate.parse(value).split(" ");
  const latitude = Number(lat.slice(1)),
    longitude = Number(lon.slice(1));
  if (latitude > 90 || longitude > 180) {
    throw new Error(`Invalid geographic position: ${value}`);
  }
  return [
    lat[0] === "S" ? -latitude : latitude,
    lon[0] === "W" ? -longitude : longitude,
  ];
}

// Tangent equidistant conic. The two basis vectors account for rotation and
// unequal scan scales. No airway course or published distance is inferred.
export function projection({ origin, at, north, east }: Enroute["projection"]) {
  const [lat, lon] = degrees(origin);
  const rad = Math.PI / 180;
  const n = Math.sin(lat * rad);
  if (
    Math.abs(east[0] * north[1] - east[1] * north[0]) < 1e-8 ||
    Math.abs(lat) === 90
  ) {
    throw new Error("Degenerate chart calibration");
  }
  return (latitude: number, longitude: number): Point => {
    const delta = ((longitude - lon + 540) % 360) - 180;
    const theta = delta * rad * n;
    const radius = n === 0 ? 0 : 1 / Math.tan(lat * rad) / rad;
    const x = n === 0 ? delta : (radius + lat - latitude) * Math.sin(theta);
    const y =
      radius * (1 - Math.cos(theta)) + (latitude - lat) * Math.cos(theta);
    return [
      at[0] + x * east[0] + y * north[0],
      at[1] + x * east[1] + y * north[1],
    ];
  };
}
