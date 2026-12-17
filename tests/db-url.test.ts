import assert from "node:assert/strict";
import test from "node:test";

import { withConnectTimeout } from "@/lib/db-url";

test("withConnectTimeout appends a connect timeout to a connection string", () => {
  assert.equal(
    withConnectTimeout("postgresql://user:pass@host/db?sslmode=require"),
    "postgresql://user:pass@host/db?sslmode=require&connect_timeout=10"
  );
  assert.equal(withConnectTimeout("postgresql://user:pass@host/db", 15), "postgresql://user:pass@host/db?connect_timeout=15");
});

test("withConnectTimeout keeps an explicit connect timeout and passes through missing urls", () => {
  const url = "postgresql://user:pass@host/db?connect_timeout=30&sslmode=require";
  assert.equal(withConnectTimeout(url), url);
  assert.equal(withConnectTimeout(undefined), undefined);
});
