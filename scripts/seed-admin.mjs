import { Pool } from "pg"
import crypto from "crypto"

const databaseUrl = process.env.DATABASE_URL?.trim()
if (!databaseUrl) {
  throw new Error("Missing required environment variable: DATABASE_URL")
}

const pool = new Pool({ connectionString: databaseUrl, ssl: { rejectUnauthorized: false } })

function hashPassword(password, salt) {
  const actualSalt = salt || crypto.randomBytes(16).toString("hex")
  const hash = crypto.pbkdf2Sync(password, actualSalt, 100_000, 32, "sha256").toString("hex")
  return { hash, salt: actualSalt }
}

async function ensureSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS admins (
      id UUID PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `)
}

async function seedAdmin() {
  await ensureSchema()
  const email = "contact@bureau-immatriculation.fr"
  const password = "32Ruemaran.42"
  const { hash, salt } = hashPassword(password)
  const id = crypto.randomUUID()
  await pool.query(
    `INSERT INTO admins (id, email, password_hash, password_salt)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, password_salt = EXCLUDED.password_salt`,
    [id, email.toLowerCase(), hash, salt]
  )
  console.log("Seeded admin:", email)
}

seedAdmin()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
