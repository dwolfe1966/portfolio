import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

// Prisma applies migration folders in name order. A migration that needs a table
// created by a folder that sorts later fails on a fresh database, so every table a
// migration touches without a guard must already exist at that point.
test("migrations only reference tables created by earlier or the same migration", () => {
  const root = join(process.cwd(), "prisma", "migrations");
  const created = new Set<string>();
  const problems: string[] = [];

  for (const folder of readdirSync(root).sort()) {
    const file = join(root, folder, "migration.sql");
    if (!existsSync(file)) continue;

    // Statements inside DO $$ ... $$ blocks and ALTER TABLE IF EXISTS are guarded on purpose.
    const sql = readFileSync(file, "utf8")
      .replace(/DO \$\$[\s\S]*?\$\$;/g, "")
      .replace(/ALTER TABLE IF EXISTS "\w+"/g, "");

    const createdHere = new Set<string>();
    for (const match of sql.matchAll(/CREATE TABLE (?:IF NOT EXISTS )?"(\w+)"/g)) createdHere.add(match[1]);

    const used = new Set<string>();
    for (const match of sql.matchAll(/REFERENCES "(\w+)"/g)) used.add(match[1]);
    for (const match of sql.matchAll(/ALTER TABLE "(\w+)"/g)) used.add(match[1]);
    for (const match of sql.matchAll(/ ON "(\w+)"\(/g)) used.add(match[1]);

    for (const table of used) {
      if (!created.has(table) && !createdHere.has(table)) problems.push(`${folder} uses "${table}" before it is created`);
    }
    for (const table of createdHere) created.add(table);
  }

  assert.deepEqual(problems, []);
});
