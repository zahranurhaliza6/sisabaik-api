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

const diRailway = Boolean(
  process.env.RAILWAY_ENVIRONMENT ||
    process.env.RAILWAY_PROJECT_ID ||
    process.env.RAILWAY_SERVICE_ID
);

const pakaiSsl =
  diRailway ||
  process.env.PGSSL === "true" ||
  process.env.PGSSL === "require" ||
  process.env.PGSSLMODE === "require";

// Cegah pg memakai mode verifikasi sertifikat ketat dari PGSSLMODE
if (pakaiSsl && (!process.env.PGSSLMODE || process.env.PGSSLMODE === "require")) {
  process.env.PGSSLMODE = "no-verify";
}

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