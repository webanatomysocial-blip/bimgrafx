import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { hasPermission, PERMISSIONS } from "../../src/config/permissions";

describe("role permissions", () => {
  it("admins hold every permission", () => {
    for (const p of PERMISSIONS) assert.equal(hasPermission("admin", p), true, p);
  });

  it("editors can write and publish content but not manage users, settings or services", () => {
    assert.equal(hasPermission("editor", "content:write"), true);
    assert.equal(hasPermission("editor", "content:publish"), true);
    assert.equal(hasPermission("editor", "users:manage"), false);
    assert.equal(hasPermission("editor", "settings:manage"), false);
    assert.equal(hasPermission("editor", "services:manage"), false);
  });
});
