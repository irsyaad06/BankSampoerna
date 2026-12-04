import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import { createSessionToken, sessionSigningKey, SESSION_SECONDS, verifySessionToken } from "../src/lib/cms/session-token.ts";

const credentials = {
  CMS_EDITOR_PASSWORD: "test-editor-password",
  CMS_REVIEWER_PASSWORD: "test-reviewer-password",
  CMS_PUBLISHER_PASSWORD: "test-publisher-password",
  CMS_ADMIN_PASSWORD: "test-admin-password",
};
const now = 1800000000000;
const key = sessionSigningKey(credentials);

test("separate instances with the same credentials can verify a session", () => {
  const token = createSessionToken("cms-editor", key, now);
  assert.equal(verifySessionToken(token, sessionSigningKey({ ...credentials }), now + 1000), "cms-editor");
});

test("payload and signature tampering are rejected", () => {
  const token = createSessionToken("cms-editor", key, now);
  const [payload, signature] = token.split(".");
  const tampered = Buffer.from(Buffer.from(payload, "base64url").toString().replace("cms-editor", "cms-admin")).toString("base64url");
  assert.equal(verifySessionToken(`${tampered}.${signature}`, key, now), null);
  assert.equal(verifySessionToken(`${payload}.${"A".repeat(43)}`, key, now), null);
});

test("sessions expire after eight hours", () => {
  const token = createSessionToken("cms-admin", key, now);
  assert.equal(verifySessionToken(token, key, now + SESSION_SECONDS * 1000), null);
});

test("credential or secret rotation invalidates existing sessions", () => {
  const token = createSessionToken("cms-admin", key, now);
  assert.equal(verifySessionToken(token, sessionSigningKey({ ...credentials, CMS_ADMIN_PASSWORD: "new-test-admin-password" }), now), null);
  assert.equal(verifySessionToken(token, sessionSigningKey({ ...credentials, CMS_SESSION_SECRET: "a".repeat(64) }), now), null);
});

test("missing credentials and short independent secrets are rejected", () => {
  assert.throws(() => sessionSigningKey({}));
  assert.throws(() => sessionSigningKey({ ...credentials, CMS_SESSION_SECRET: "too-short" }));
});

test("malformed or overlong cookies fail closed", () => {
  for (const token of ["", "invalid", "one.two.three", "a.b", "x".repeat(3000)]) {
    assert.equal(verifySessionToken(token, key, now), null);
  }
  const payload = Buffer.from("null").toString("base64url");
  const signature = createHmac("sha256", key).update(payload).digest("base64url");
  assert.equal(verifySessionToken(`${payload}.${signature}`, key, now), null);
});
