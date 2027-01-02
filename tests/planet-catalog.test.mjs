import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { planets } from "../js/data/planets.js";
import { missions } from "../js/data/missions.js";
import { loadPlanetCatalog, validatePlanetCatalog } from "../js/modules/planet-catalog.js";

const root = new URL("../", import.meta.url);
const url = new URL("js/data/planet-catalog.json", root);
const rows = JSON.parse(await readFile(url, "utf8"));
const fetcher = async () => Response.json(rows);
const checkImage = async (image) => assert.ok((await readFile(image)).length);
const originals = structuredClone({ planets, missions });

for (const phase of ["fetch", "json"]) {
  test(`5000ms deadline covers ${phase} even when abort is ignored`, async (t) => {
    t.mock.timers.enable({ apis: ["setTimeout"] });
    const late = Promise.withResolvers();
    const started = Promise.withResolvers();
    const pending = loadPlanetCatalog({
      fetcher: async (_, { signal }) => {
        if (phase === "fetch") {
          started.resolve(signal);
          return late.promise;
        }
        return { ok: true, json() {
          started.resolve(signal);
          return late.promise;
        } };
      },
    });
    const signal = await started.promise;
    t.mock.timers.tick(4999);
    assert.equal(signal.aborted, false);
    t.mock.timers.tick(1);
    assert.equal(signal.aborted, true);
    const result = await pending;
    assert.deepEqual(result, {
      status: "load-error", reason: "timeout", source: "fallback", planets,
    });
    late.resolve(phase === "fetch" ? Response.json(rows) : rows);
    await new Promise(setImmediate);
    assert.deepEqual(result.planets, planets);
  });
}

test("completed and failed requests clear their deadline", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const signals = [];
  for (const body of [JSON.stringify(rows), "{"]) {
    await loadPlanetCatalog({ fetcher: async (_, { signal }) => {
      signals.push(signal);
      return new Response(body);
    } });
  }
  t.mock.timers.tick(5000);
  assert.deepEqual(signals.map((signal) => signal.aborted), [false, false]);
});

test("catalog order, types, systems and open route", () => {
  assert.ok(validatePlanetCatalog(rows));
  assert.deepEqual(rows.map((row) => row.id),
    "nova-07 elysia veran veila orun nyra silex vayu korva aurel talis meroa".split(" "));
  const counts = (key, values) => values.map((value) => rows.filter((row) => row[key] === value).length);
  assert.deepEqual(counts("type", ["ice-ocean", "volcanic", "rocky"]), [2, 3, 7]);
  assert.deepEqual(counts("systemId", ["umbra", "cinder", "amber"]), [4, 4, 4]);
  assert.deepEqual(rows.filter((row) => row.detailHref).map((row) => row.id), ["nova-07"]);
  assert.equal(rows[0].detailHref, "planet-detail.html");
  assert.equal(rows.filter((row) => row.detailHref === null).length, 11);
});

test("original cards keep their attributes and HTML descriptions", async () => {
  const html = await readFile(new URL("planets.html", root), "utf8");
  const descriptions = [...html.matchAll(/<p class="planet-card__description">([^<]+)<\/p>/g)];
  assert.equal(planets.length, 3);
  planets.forEach((planet, index) => {
    assert.deepEqual(rows[index], { ...planet, description: descriptions[index][1] });
  });
});

test("nine original SVG bytes match the recorded hashes and contain only a clipped WebP", async () => {
  const doc = await readFile(new URL("docs/planet-assets.md", root), "utf8");
  for (const row of rows.slice(3)) {
    const bytes = await readFile(new URL(row.image, root));
    const line = doc.split("\n").find((entry) => entry.includes(row.image));
    assert.ok(line.includes(createHash("sha256").update(bytes).digest("hex")));
    assert.ok(line.includes(`| ${bytes.length} |`));
    const svg = bytes.toString();
    const payload = /data:image\/webp;base64,UklG[A-Za-z0-9+/]+=*/;
    assert.ok(payload.test(svg), row.id);
    const structure = svg.replace(payload, "WEBP");
    const expected = [
      '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"',
      ' width="1254" height="1254" viewBox="0 0 1254 1254">',
      '<defs><clipPath id="disk">CIRCLE</clipPath></defs>',
      '<image width="1254" height="1254" clip-path="url(#disk)" xlink:href="WEBP"/></svg>',
    ].join("");
    const circle = /<circle cx="[\d.]+" cy="[\d.]+" r="[\d.]+"\/>/;
    assert.ok(structure.replace(circle, "CIRCLE") === expected, row.id);
  }
});

test("load local resources relative to the module without mutating input", async () => {
  const input = rows.map((row) => Object.freeze({ ...row }));
  const result = await loadPlanetCatalog({
    fetcher: async (path) => {
      assert.equal(path, url.href);
      return { ok: true, json: async () => Object.freeze(input) };
    },
    checkImage,
  });
  assert.equal(result.status, "success");
  assert.equal(result.source, "catalog");
  assert.deepEqual(result.planets, rows);
  result.planets[3].alt = "changed";
  assert.deepEqual(input, rows);
});

for (const [name, change] of Object.entries({
  length: (data) => data.pop(),
  duplicateId: (data) => { data[3].id = data[4].id; },
  duplicateCode: (data) => { data[3].code = data[4].code; },
  unknownId: (data) => Object.assign(data[3], { id: "test", code: "TEST", image: "assets/images/planets/planet-test.svg" }),
  missing: (data) => { delete data[3].description; },
  empty: (data) => { data[3].alt = " "; },
  system: (data) => { data[3].systemId = "unknown"; },
  relation: (data) => { data[3].systemId = "amber"; },
  type: (data) => { data[3].type = "invalid"; },
  image: (data) => { data[3].image = "../bad.svg"; },
  preview: (data) => { data[3].detailHref = "index.html?planet=veila"; },
  original: (data) => { data[0].image = "assets/images/planets/planet-nova-07.svg"; },
  number: (data) => { data[3].diameterKm = Infinity; },
  structure: (data) => { data[3] = null; },
})) {
  test(`reject invalid catalog: ${name}`, () => {
    const data = structuredClone(rows);
    change(data);
    assert.equal(validatePlanetCatalog(data), false);
  });
}

for (const [reason, options] of Object.entries({
  network: { fetcher: async () => { throw new TypeError("offline"); } },
  http: { fetcher: async () => new Response(null, { status: 404 }) },
  json: { fetcher: async () => new Response("{") },
  catalog: { fetcher: async () => Response.json({}) },
  image: { checkImage: async () => { throw new Error("decode"); } },
})) {
  test(`fallback: ${reason}`, async () => {
    const result = await loadPlanetCatalog({ fetcher, checkImage, ...options });
    assert.equal(result.source, "fallback");
    assert.equal(result.reason, reason);
    assert.equal(result.status, ["catalog", "image"].includes(reason) ? "validation-error" : "load-error");
    assert.deepEqual(result.planets, originals.planets);
    result.planets[0].alt = "changed";
    assert.deepEqual(planets, originals.planets);
  });
}

test("a single failed image does not discard the catalog", async () => {
  const result = await loadPlanetCatalog({
    fetcher,
    checkImage: async (image) => {
      if (image.pathname.endsWith("planet-veila.svg")) throw new Error("decode");
      await checkImage(image);
    },
  });
  assert.deepEqual(result.planets, rows);
});

test("page loading validates metadata without eager image downloads", async () => {
  assert.deepEqual((await loadPlanetCatalog({ fetcher })).planets, rows);
});

test("catalog loading never touches exploration storage or missions", async (t) => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  let reads = 0;
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    get() { reads++; throw new Error("unexpected storage access"); },
  });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, "localStorage", previous);
    else delete globalThis.localStorage;
  });
  await loadPlanetCatalog({ fetcher, checkImage });
  await loadPlanetCatalog({ fetcher: async () => Response.json([]) });
  assert.equal(reads, 0);
  assert.deepEqual({ missions, planets }, originals);
});
