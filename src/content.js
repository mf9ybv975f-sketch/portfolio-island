import data from "./portfolio.json" with { type: "json" };
import { normalizePortfolio } from "./schema.js";

const BASE_URL = (import.meta.env && import.meta.env.BASE_URL) || "/";
const withBase = (value) =>
  typeof value === "string" && value.startsWith("/assets/")
    ? BASE_URL + value.slice(1)
    : value;
const prefixAssets = (node, seen = new WeakSet()) => {
  if (Array.isArray(node)) return node.map((n) => prefixAssets(n, seen));
  if (node && typeof node === "object") {
    if (seen.has(node)) return node;
    seen.add(node);
    for (const key of Object.keys(node)) node[key] = prefixAssets(node[key], seen);
    return node;
  }
  return withBase(node);
};

const normalized = normalizePortfolio(data);
export const profile = prefixAssets(normalized.profile);
export const categories = prefixAssets(normalized.categories);
export const themes = {
  forest: {
    name: "森屿",
    english: "FOREST ISLAND",
    caption: "把好奇心，走成一座岛。",
    accent: "#3f7761",
    water: "#54bdc5",
    background: "#d5eef0",
  },
  desert: {
    name: "沙洲",
    english: "DESERT OASIS",
    caption: "在每一粒沙里，发现新的可能。",
    accent: "#aa6d3e",
    water: "#9bcfd0",
    background: "#f3e1cc",
  },
  ocean: {
    name: "浅海",
    english: "OCEAN GARDEN",
    caption: "潜入灵感，听见自己的回声。",
    accent: "#527ea4",
    water: "#5a9fc5",
    background: "#dce7f6",
  },
};
