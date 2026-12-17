import assert from "node:assert/strict";
import test from "node:test";

import { isDatabaseUnreachableError, isMissingDemoTableError, withDatabaseRetry } from "@/lib/demo-db-errors";

test("isMissingDemoTableError recognizes prisma and postgres schema/table codes", () => {
  assert.equal(isMissingDemoTableError({ code: "P1001" }), true);
  assert.equal(isMissingDemoTableError({ code: "P2021" }), true);
  assert.equal(isMissingDemoTableError({ code: "P2022" }), true);
  assert.equal(isMissingDemoTableError({ code: "3F000" }), true);
  assert.equal(isMissingDemoTableError({ code: "42P01" }), true);
});

test("isMissingDemoTableError recognizes demo database connectivity failures", () => {
  assert.equal(
    isMissingDemoTableError({
      message: "Can't reach database server at `ep-example.neon.tech:5432`"
    }),
    true
  );
  assert.equal(isMissingDemoTableError({ message: "Timed out fetching a new connection from the pool." }), true);
});

test("isMissingDemoTableError recognizes nested cause code", () => {
  assert.equal(isMissingDemoTableError({ cause: { code: "3F000" } }), true);
});

test("isMissingDemoTableError ignores unrelated errors", () => {
  assert.equal(isMissingDemoTableError({ code: "P2002", message: "Unique constraint failed" }), false);
});

test("isDatabaseUnreachableError separates connectivity failures from missing schema", () => {
  assert.equal(isDatabaseUnreachableError({ code: "P1001" }), true);
  assert.equal(isDatabaseUnreachableError({ message: "Can't reach database server at `ep-example.neon.tech:5432`" }), true);
  assert.equal(isDatabaseUnreachableError({ code: "P2021" }), false);
  assert.equal(isDatabaseUnreachableError({ code: "42P01", message: "relation \"TestCell\" does not exist" }), false);
});

test("withDatabaseRetry retries once after an unreachable database and then succeeds", async () => {
  let calls = 0;
  const result = await withDatabaseRetry(
    async () => {
      calls += 1;
      if (calls === 1) throw { code: "P1001" };
      return "ok";
    },
    { delayMs: 1 }
  );
  assert.equal(result, "ok");
  assert.equal(calls, 2);
});

test("withDatabaseRetry does not retry missing-table errors and stops after the retry limit", async () => {
  let missingCalls = 0;
  await assert.rejects(
    withDatabaseRetry(async () => {
      missingCalls += 1;
      throw { code: "P2021" };
    }, { delayMs: 1 })
  );
  assert.equal(missingCalls, 1);

  let unreachableCalls = 0;
  await assert.rejects(
    withDatabaseRetry(async () => {
      unreachableCalls += 1;
      throw { code: "P1001" };
    }, { retries: 1, delayMs: 1 })
  );
  assert.equal(unreachableCalls, 2);
});
