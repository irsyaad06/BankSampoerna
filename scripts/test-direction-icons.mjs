import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import ts from "typescript";

const root = join(dirname(fileURLToPath(import.meta.url)), "../src/app");
const directions = /[\u2190-\u21ff]/u;

test("UI direction icons do not use device-dependent text glyphs", () => {
  const violations = [];
  function scan(directory) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) scan(path);
      else if (path.endsWith(".tsx")) {
        const source = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
        function visit(node) {
          if (ts.isJsxText(node) && directions.test(node.text)) violations.push(`${path}: ${node.text.trim()}`);
          ts.forEachChild(node, visit);
        }
        visit(source);
      } else if (path.endsWith(".css")) {
        for (const value of readFileSync(path, "utf8").matchAll(/content\s*:\s*["']([^"']+)["']/g)) {
          if (directions.test(value[1])) violations.push(`${path}: CSS content "${value[1]}"`);
        }
      }
    }
  }
  scan(root);
  assert.deepEqual(violations, [], "Use DirectionIcon SVG instead of native arrow characters.");
});
