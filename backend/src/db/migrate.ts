import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { Pool } from "pg";

dotenv.config();

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is missing");
}

const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false }
});

const migrationsDir = path.resolve(__dirname, "../../migrations");
const seedsDir = path.resolve(__dirname, "../../seeds");

async function ensureMigrationsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS public.schema_migrations (
      filename TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}

function getSqlFiles(dirPath: string): string[] {
  if (!fs.existsSync(dirPath)) {
    return [];
  }
  return fs
    .readdirSync(dirPath)
    .filter((file) => file.endsWith(".sql"))
    .sort();
}

async function runMigrations() {
  await ensureMigrationsTable();

  const files = getSqlFiles(migrationsDir);
  if (files.length === 0) {
    console.log("No migration files found.");
    return;
  }

  const appliedRes = await pool.query<{ filename: string }>(
    "SELECT filename FROM public.schema_migrations"
  );
  const applied = new Set(appliedRes.rows.map((row) => row.filename));

  let ranCount = 0;
  for (const file of files) {
    if (applied.has(file)) {
      console.log(`Skipping already applied migration: ${file}`);
      continue;
    }

    const sql = fs.readFileSync(path.join(migrationsDir, file), "utf8");
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(sql);
      await client.query(
        "INSERT INTO public.schema_migrations (filename) VALUES ($1)",
        [file]
      );
      await client.query("COMMIT");
      console.log(`Applied migration: ${file}`);
      ranCount += 1;
    } catch (error) {
      await client.query("ROLLBACK");
      throw new Error(`Migration ${file} failed: ${(error as Error).message}`);
    } finally {
      client.release();
    }
  }

  console.log(`Migrations complete. Newly applied: ${ranCount}`);
}

async function runSeeds() {
  const files = getSqlFiles(seedsDir);
  if (files.length === 0) {
    console.log("No seed files found.");
    return;
  }

  for (const file of files) {
    const sql = fs.readFileSync(path.join(seedsDir, file), "utf8");
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(sql);
      await client.query("COMMIT");
      console.log(`Applied seed: ${file}`);
    } catch (error) {
      await client.query("ROLLBACK");
      throw new Error(`Seed ${file} failed: ${(error as Error).message}`);
    } finally {
      client.release();
    }
  }
}

async function printStatus() {
  await ensureMigrationsTable();
  const migrationsRes = await pool.query<{ filename: string; applied_at: Date }>(
    "SELECT filename, applied_at FROM public.schema_migrations ORDER BY filename"
  );
  console.log("Applied migrations:", migrationsRes.rows);

  const tablesRes = await pool.query<{ table_name: string }>(
    `SELECT table_name
     FROM information_schema.tables
     WHERE table_schema = 'public'
     ORDER BY table_name`
  );
  console.log(
    "Public tables:",
    tablesRes.rows.map((row) => row.table_name)
  );
}

async function main() {
  const args = new Set(process.argv.slice(2));
  try {
    if (args.has("--status")) {
      await printStatus();
    } else if (args.has("--seed-only")) {
      await runSeeds();
    } else {
      await runMigrations();
      if (args.has("--seed")) {
        await runSeeds();
      }
    }
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
