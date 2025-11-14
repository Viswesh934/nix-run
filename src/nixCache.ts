// caching layer
// src/nixCache.ts
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

export type CacheEntry = {
  attr: string;      // e.g. nodejs_20
  storePath: string; // e.g. /nix/store/abcd-nodejs-20
  updatedAt: number;
};

export type CacheFile = {
  entries: Record<string, CacheEntry>;
};

const CACHE_DIR = path.join(os.homedir(), ".nix-runner");
const CACHE_FILE = path.join(CACHE_DIR, "cache.json");

function ensureCacheDir() {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }
  if (!fs.existsSync(CACHE_FILE)) {
    fs.writeFileSync(CACHE_FILE, JSON.stringify({ entries: {} }, null, 2));
  }
}

export function loadCache(): CacheFile {
  ensureCacheDir();
  const data = fs.readFileSync(CACHE_FILE, "utf-8");
  return JSON.parse(data) as CacheFile;
}

export function saveCache(cache: CacheFile): void {
  ensureCacheDir();
  fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2));
}

export function getCachedStorePath(attr: string): string | null {
  const cache = loadCache();
  return cache.entries[attr]?.storePath ?? null;
}

export function setCachedStorePath(attr: string, storePath: string) {
  const cache = loadCache();
  cache.entries[attr] = {
    attr,
    storePath,
    updatedAt: Date.now()
  };
  saveCache(cache);
}
