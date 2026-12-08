import { del, get, put } from "@vercel/blob";
import {
  KEY_AUTH,
  KEY_LOGS,
  KEY_MEDS,
  SESSION_TTL_SECONDS,
  handleStoreRequest,
  type BackendRequest,
  type BackendResult,
  type Store,
} from "./redis-backend";

/**
 * Private Vercel Blob backend for İlaç Takip.
 * All request handling, validation and security rules are shared with the Redis
 * backend via handleStoreRequest; this file only maps storage primitives.
 */

const PREFIX = "ilactakip/v1/";
const PATHNAMES: Record<string, string> = {
  [KEY_AUTH]: `${PREFIX}auth.json`,
  [KEY_MEDS]: `${PREFIX}medications.json`,
  [KEY_LOGS]: `${PREFIX}logs.json`,
};
const sessionPath = (hash: string) => `${PREFIX}sessions/${hash}.json`;

export function hasBlobConfig(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(env.BLOB_READ_WRITE_TOKEN?.trim());
}

async function readText(pathname: string): Promise<string | null> {
  const res = await get(pathname, { access: "private", useCache: false });
  if (!res || res.statusCode !== 200 || !res.stream) return null;
  return new Response(res.stream).text();
}

async function writeJson(pathname: string, value: unknown, overwrite: boolean): Promise<void> {
  await put(pathname, JSON.stringify(value), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: overwrite,
    contentType: "application/json",
  });
}

function pathFor(key: string): string {
  const p = PATHNAMES[key];
  if (!p) throw new Error("unknown_key");
  return p;
}

export function blobStore(): Store {
  return {
    backend: "blob",
    async getJson<T>(key: string, fallback: T): Promise<T> {
      const raw = await readText(pathFor(key));
      if (raw === null) return fallback;
      try {
        return JSON.parse(raw) as T;
      } catch {
        return fallback;
      }
    },
    async setJson(key, value) {
      await writeJson(pathFor(key), value, true);
    },
    async setJsonIfAbsent(key, value) {
      const pathname = pathFor(key);
      if ((await readText(pathname)) !== null) return false;
      try {
        await writeJson(pathname, value, false); // throws if a concurrent writer won
        return true;
      } catch {
        if ((await readText(pathname)) !== null) return false;
        throw new Error("blob_write_failed");
      }
    },
    async createSession(hash) {
      await writeJson(sessionPath(hash), { expiresAt: Date.now() + SESSION_TTL_SECONDS * 1000 }, true);
    },
    async hasSession(hash) {
      const raw = await readText(sessionPath(hash));
      if (raw === null) return false;
      let expiresAt = 0;
      try {
        expiresAt = Number((JSON.parse(raw) as { expiresAt?: unknown }).expiresAt);
      } catch {
        // treated as expired
      }
      if (Number.isFinite(expiresAt) && expiresAt > Date.now()) return true;
      await del(sessionPath(hash)).catch(() => undefined);
      return false;
    },
    async deleteSession(hash) {
      await del(sessionPath(hash));
    },
  };
}

export function handleBlobRequest(req: BackendRequest): Promise<BackendResult> {
  return handleStoreRequest(blobStore(), req);
}
