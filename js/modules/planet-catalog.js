import { planets } from "../data/planets.js";
import { systems } from "../data/systems.js";

const root = new URL("../../", import.meta.url);
const catalogUrl = new URL("js/data/planet-catalog.json", root);
const members = {
  umbra: ["nova-07", "veila", "orun", "nyra"],
  cinder: ["elysia", "silex", "vayu", "korva"],
  amber: ["veran", "aurel", "talis", "meroa"],
};
const types = new Set(["ice-ocean", "volcanic", "rocky"]);
const textFields = ["id", "code", "nameZh", "alt", "description"];

export function validatePlanetCatalog(rows) {
  if (!Array.isArray(rows) || rows.length !== 12) return false;

  const ids = new Set();
  const codes = new Set();
  const counts = { "ice-ocean": 0, volcanic: 0, rocky: 0 };
  for (const [index, row] of rows.entries()) {
    if (!row || typeof row !== "object" || Array.isArray(row)) return false;
    if (!textFields.every((key) => typeof row[key] === "string" && row[key].trim())) return false;
    const { id, code, systemId, type } = row;
    if (ids.has(id) || codes.has(code) || code !== id.toUpperCase()) return false;
    if (!systems.some((system) => system.id === systemId) || !members[systemId]?.includes(id)) return false;
    if (!types.has(type)) return false;
    for (const key of ["diameterKm", "rotationHours", "meanTempC"]) {
      if (key in row && !Number.isFinite(row[key])) return false;
    }

    // 前三筆必須與靜態卡片的資料及順序相容。
    const original = planets[index];
    if (original) {
      if (!Object.entries(original).every(([key, value]) => row[key] === value)) return false;
    } else if (row.detailHref !== null || row.image !== `assets/images/planets/planet-${id}.svg`) {
      return false;
    }
    ids.add(id);
    codes.add(code);
    counts[type]++;
  }
  return counts["ice-ocean"] === 2 && counts.volcanic === 3 && counts.rocky === 7
    && systems.every(({ id }) => rows.filter((row) => row.systemId === id).length === 4);
}

// 備援時保留原有 HTML 及描述，使用三筆資料初始化篩選。
function fallback(status, reason) {
  return { status, reason, source: "fallback", planets: planets.map((planet) => ({ ...planet })) };
}

async function requestCatalog(fetcher, signal) {
  const response = await fetcher(catalogUrl.href, { signal });
  signal.throwIfAborted();
  if (!response.ok) return { reason: "http" };
  return { rows: await response.json() };
}

export async function loadPlanetCatalog({ fetcher = fetch, checkImage } = {}) {
  const controller = new AbortController();
  let timer;
  // 即使注入的 fetcher 忽略 signal，也只採用期限內完成的結果。
  const timeout = new Promise((resolve) => {
    timer = setTimeout(() => {
      resolve({ reason: "timeout" });
      controller.abort();
    }, 5000);
  });
  let rows;
  try {
    const result = await Promise.race([requestCatalog(fetcher, controller.signal), timeout]);
    if (result.reason) return fallback("load-error", result.reason);
    rows = result.rows;
  } catch (error) {
    return fallback("load-error", error instanceof SyntaxError ? "json" : "network");
  } finally {
    clearTimeout(timer);
  }

  if (!validatePlanetCatalog(rows)) return fallback("validation-error", "catalog");
  // 頁面依卡片延遲載圖。另行檢查素材時，單張失敗仍保留其他資料。
  if (checkImage) {
    const checks = await Promise.allSettled(rows.map(async ({ image }) => checkImage(new URL(image, root))));
    if (checks.every(({ status }) => status === "rejected")) return fallback("validation-error", "image");
  }

  return {
    source: "catalog",
    status: "success",
    reason: null,
    planets: rows.map((row) => ({ ...row, ...planets.find(({ id }) => id === row.id) })),
  };
}
