import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { resolveDatabasePath } from "../src/lib/cms/database-path.ts";

test("local deployment keeps its persistent project database", () => {
  assert.equal(resolveDatabasePath({}, "/project", "/temporary"), "/project/.data/sampoerna-cms.sqlite");
});

test("Vercel never uses the read-only application directory by default", () => {
  assert.equal(resolveDatabasePath({ VERCEL: "1" }, "/var/task", "/temporary"), "/temporary/sampoerna-cms/sampoerna-cms.sqlite");
});

test("an explicit database location takes precedence", () => {
  assert.equal(resolveDatabasePath({ VERCEL: "1", CMS_DATABASE_PATH: "/volume/cms.sqlite" }, "/var/task", "/temporary"), "/volume/cms.sqlite");
});

test("an empty database override still uses the Vercel fallback", () => {
  assert.equal(resolveDatabasePath({ VERCEL: "1", CMS_DATABASE_PATH: "" }, "/var/task", "/temporary"), "/temporary/sampoerna-cms/sampoerna-cms.sqlite");
});

test("the Vercel fallback can initialize a WAL database without writing to /var/task", () => {
  const temporaryDirectory = mkdtempSync(join(tmpdir(), "sampoerna-cms-test-"));
  let db;
  try {
    const path = resolveDatabasePath({ VERCEL: "1" }, "/var/task", temporaryDirectory);
    mkdirSync(dirname(path), { recursive: true });
    db = new DatabaseSync(path);
    db.exec("PRAGMA journal_mode=WAL; CREATE TABLE smoke (value TEXT); INSERT INTO smoke VALUES ('ready');");
    assert.equal(db.prepare("SELECT value FROM smoke").get().value, "ready");
  } finally {
    db?.close();
    rmSync(temporaryDirectory, { recursive: true, force: true });
  }
});
