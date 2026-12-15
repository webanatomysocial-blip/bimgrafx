import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { assertTestDatabase, MAIN_DATABASE } from "../../src/config/db-safety";

// Pure checks: no database connection is opened here.
describe("assertTestDatabase refuses the live database", () => {
  it("accepts a disposable name ending in _test", () => {
    assert.doesNotThrow(() => assertTestDatabase("bimgrafx_test", "suite"));
    assert.doesNotThrow(() => assertTestDatabase("anything_test", "suite"));
  });

  it("refuses the main database by name", () => {
    assert.equal(MAIN_DATABASE, "bimgrafx");
    assert.throws(() => assertTestDatabase("bimgrafx", "suite"), /refuses to run against database "bimgrafx"/);
  });

  it("refuses names that do not end in _test", () => {
    for (const name of ["bimgrafx_dev", "bimgrafx_testing", "bimgrafx", "", "prod_test_copy"]) {
      assert.throws(() => assertTestDatabase(name, "suite"), /refuses/, `expected refusal for "${name}"`);
    }
  });
});

import { assertConnectedDatabase, assertMigrationTarget, parseMigrateArgs, resolveDatabaseName } from "../../src/config/db-safety";

describe("resolveDatabaseName fails closed", () => {
  it("rejects a missing, blank or unusual name", () => {
    assert.throws(() => resolveDatabaseName(undefined), /DB_NAME is missing/);
    assert.throws(() => resolveDatabaseName("   "), /DB_NAME is missing/);
    assert.throws(() => resolveDatabaseName("x; DROP DATABASE y"), /not a plain database name/);
    assert.throws(() => resolveDatabaseName("a".repeat(65)), /not a plain database name/);
    assert.equal(resolveDatabaseName("bimgrafx_test"), "bimgrafx_test");
  });
});

describe("assertMigrationTarget", () => {
  it("lets a test run touch only a disposable test database, with no flag", () => {
    assert.equal(assertMigrationTarget({ dbName: "bimgrafx_test", testRun: true }), "test");
    assert.throws(() => assertMigrationTarget({ dbName: "bimgrafx", testRun: true }), /refuses to run/);
    assert.throws(() => assertMigrationTarget({ dbName: "scratch", testRun: true }), /refuses to run/);
  });

  it("rejects a test run whose TEST_DB_NAME and DB_NAME disagree", () => {
    assert.throws(() => assertMigrationTarget({ dbName: "bimgrafx_test", testRun: true, testDbName: "other_test" }), /Ambiguous test target/);
  });

  it("requires an exact --target for any non-test database", () => {
    assert.throws(() => assertMigrationTarget({ dbName: "scratch_dev", testRun: false }), /without confirmation/);
    assert.throws(() => assertMigrationTarget({ dbName: "scratch_dev", testRun: false, confirmedTarget: "scratch" }), /without confirmation/);
    assert.equal(assertMigrationTarget({ dbName: "scratch_dev", testRun: false, confirmedTarget: "scratch_dev" }), "confirmed");
  });
});

describe("parseMigrateArgs", () => {
  it("parses --target in both forms and --dry-run", () => {
    assert.deepEqual(parseMigrateArgs(["--target=scratch_dev"]), { target: "scratch_dev", dryRun: false });
    assert.deepEqual(parseMigrateArgs(["--target", "scratch_dev", "--dry-run"]), { target: "scratch_dev", dryRun: true });
    assert.deepEqual(parseMigrateArgs(["--", "--dry-run"]), { target: undefined, dryRun: true });
  });

  it("refuses unknown arguments so a typo cannot be ignored", () => {
    assert.throws(() => parseMigrateArgs(["--tagret=bimgrafx"]), /Unknown argument/);
    assert.throws(() => parseMigrateArgs(["--target"]), /needs a database name/);
  });
});

describe("assertConnectedDatabase checks the live connection before a change", () => {
  const fakeConn = (db: string | null) => ({ query: async () => [[{ db }], []] });

  it("passes when the connected database matches", async () => {
    await assertConnectedDatabase(fakeConn("bimgrafx_test"), "bimgrafx_test");
  });

  it("throws, naming both databases, when it does not match", async () => {
    await assertConnectedDatabase(fakeConn("bimgrafx_test"), "bimgrafx_test");
    await assert.rejects(() => assertConnectedDatabase(fakeConn("scratch_a"), "bimgrafx_test"), /Connected to "scratch_a" but expected "bimgrafx_test"/);
    await assert.rejects(() => assertConnectedDatabase(fakeConn(null), "bimgrafx_test"), /no database/);
  });
});
