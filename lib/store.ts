import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type { StoreData } from "@/lib/types";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_FILE = path.join(DATA_DIR, "store.json");

const EMPTY_STORE: StoreData = {
  projects: [],
  purchases: []
};

let writeQueue: Promise<void> = Promise.resolve();

async function ensureStoreFile() {
  await mkdir(DATA_DIR, { recursive: true });
  try {
    await readFile(STORE_FILE, "utf8");
  } catch {
    await writeFile(STORE_FILE, JSON.stringify(EMPTY_STORE, null, 2), "utf8");
  }
}

export async function readStore(): Promise<StoreData> {
  await ensureStoreFile();
  const content = await readFile(STORE_FILE, "utf8");
  return JSON.parse(content) as StoreData;
}

export async function writeStore(data: StoreData): Promise<void> {
  await ensureStoreFile();
  await writeFile(STORE_FILE, JSON.stringify(data, null, 2), "utf8");
}

export async function updateStore<T>(
  mutator: (data: StoreData) => T | Promise<T>
): Promise<T> {
  let result!: T;

  writeQueue = writeQueue.then(async () => {
    const current = await readStore();
    result = await mutator(current);
    await writeStore(current);
  });

  await writeQueue;
  return result;
}
