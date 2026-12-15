/** The live database. Test code and test-mode migrations must never run against it. */
export const MAIN_DATABASE = "bimgrafx";

const DB_NAME_PATTERN = /^[A-Za-z0-9_]{1,64}$/;

/**
 * Returns a valid database name or throws. Fails closed: a missing, blank or unusual name is never guessed.
 */
export function resolveDatabaseName(raw: string | undefined): string {
  if (raw === undefined || raw.trim() === "") throw new Error("DB_NAME is missing. Set it in backend/.env before running database commands.");
  if (!DB_NAME_PATTERN.test(raw)) throw new Error(`DB_NAME "${raw}" is not a plain database name (letters, digits and underscores, up to 64 characters).`);
  return raw;
}

/**
 * Throws unless `name` is a disposable test database. Callers that drop or reset tables
 * (integration tests, E2E seed, the test reset script, test-mode migrations) must call this first.
 */
export function assertTestDatabase(name: string, context: string): void {
  if (name === MAIN_DATABASE || !/_test$/.test(name) || !DB_NAME_PATTERN.test(name)) {
    throw new Error(`${context} refuses to run against database "${name}". Test databases must end in _test and must never be "${MAIN_DATABASE}".`);
  }
}

/** Set to "1" by the test scripts (integration suite, Playwright config, reset script) before any child process starts. */
export function isTestRun(): boolean {
  return process.env.BGX_TEST_RUN === "1";
}

export interface MigrationTarget {
  dbName: string;
  testRun: boolean;
  /** TEST_DB_NAME as set in the environment, if any. In a test run it must agree with dbName. */
  testDbName?: string;
  /** The value given with --target. Required for any non-test database. */
  confirmedTarget?: string;
}

/**
 * Decides whether migrations may run. Test runs may only touch a disposable *_test database.
 * Any other database needs --target=<exact name>, so a plain `npm run db:migrate` cannot change the live database by accident.
 */
export function assertMigrationTarget(target: MigrationTarget): "test" | "confirmed" {
  const name = resolveDatabaseName(target.dbName);
  if (target.testRun) {
    if (target.testDbName !== undefined && target.testDbName !== name) {
      throw new Error(`Ambiguous test target: DB_NAME is "${name}" but TEST_DB_NAME is "${target.testDbName}". Make them match.`);
    }
    assertTestDatabase(name, "Migration runner");
    return "test";
  }
  if (target.confirmedTarget !== name) {
    throw new Error(`Refusing to migrate "${name}" without confirmation. Run again with --target=${name} to confirm this database.`);
  }
  return "confirmed";
}

/** Parses migrate arguments. Unknown arguments are an error, so a typo can never be ignored. */
export function parseMigrateArgs(argv: string[]): { target?: string; dryRun: boolean } {
  let target: string | undefined;
  let dryRun = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--dry-run") dryRun = true;
    else if (arg === "--target") {
      target = argv[i + 1];
      i += 1;
      if (target === undefined) throw new Error("--target needs a database name");
    } else if (arg.startsWith("--target=")) target = arg.slice("--target=".length);
    else if (arg === "--") continue;
    else throw new Error(`Unknown argument "${arg}". Supported: --target=<database>, --dry-run`);
  }
  return { target, dryRun };
}

/**
 * Confirms the live connection is really the database we expect, using SELECT DATABASE().
 * Run before any destructive statement. Throws before changing anything if it does not match.
 */
export async function assertConnectedDatabase(conn: { query(sql: string): Promise<unknown> }, expected: string): Promise<void> {
  const [rows] = (await conn.query("SELECT DATABASE() AS db")) as [Array<{ db: string | null }>];
  const actual = rows[0]?.db ?? null;
  if (actual !== expected) {
    throw new Error(`Connected to "${actual ?? "no database"}" but expected "${expected}". Stopping before any change.`);
  }
}
