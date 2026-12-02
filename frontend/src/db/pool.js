import pg from "pg";
const { Pool } = pg;

for (const nama of [
  "PGHOST",
  "PGPORT",
  "PGDATABASE",
  "PGUSER",
  "PGPASSWORD",
]) {
  if (!process.env[nama]) throw new Error(`Konfigurasi ${nama} belum diisi.`);
}

const pakaiSsl =
  process.env.PGSSL === "true" || process.env.PGSSL === "require";

export const pool = new Pool({
  max: 5,
  connectionTimeoutMillis: 5000,
  idleTimeoutMillis: 10000,
  statement_timeout: 5000,
  ...(pakaiSsl ? { ssl: { rejectUnauthorized: false } } : {}),
});

pool.on("error", (error) => {
  console.error("Koneksi idle bermasalah:", error.code ?? "DB_ERROR");
});