import { tmpdir } from "node:os";
import { join } from "node:path";

type DatabaseEnvironment = { CMS_DATABASE_PATH?: string; VERCEL?: string };

export function resolveDatabasePath(
  env: DatabaseEnvironment = {
    CMS_DATABASE_PATH: process.env.CMS_DATABASE_PATH,
    VERCEL: process.env.VERCEL,
  },
  cwd = process.cwd(),
  temporaryDirectory = tmpdir(),
) {
  if (env.CMS_DATABASE_PATH) return env.CMS_DATABASE_PATH;
  // Vercel's application directory is read-only. This fallback is for demos,
  // not durable storage: each function instance can have a different database.
  const directory = env.VERCEL === "1"
    ? join(temporaryDirectory, "sampoerna-cms")
    : join(cwd, ".data");
  return join(directory, "sampoerna-cms.sqlite");
}
