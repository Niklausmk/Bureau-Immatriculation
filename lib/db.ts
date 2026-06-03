import { Pool } from "pg"
import { getRequiredEnv } from "@/lib/env"

let pool: Pool | null = null
let schemaSyncPromise: Promise<void> | null = null

export function getPool() {
  if (!pool) {
    pool = new Pool({
      connectionString: getRequiredEnv("DATABASE_URL"),
      ssl: { rejectUnauthorized: false },
    })
  }

  return pool
}

export async function ensureSchema() {
  if (schemaSyncPromise) {
    return schemaSyncPromise
  }

  // Create tables if they don't exist.
  schemaSyncPromise = getPool().query(`
    CREATE TABLE IF NOT EXISTS orders (
      id UUID PRIMARY KEY,
      service_type TEXT,
      full_name TEXT NOT NULL,
      email TEXT,
      phone TEXT,
      address TEXT,
      city TEXT,
      postal_code TEXT,
      notes TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    ALTER TABLE orders ADD COLUMN IF NOT EXISTS service_type TEXT;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_status TEXT NOT NULL DEFAULT 'pending';
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS amount_total INTEGER;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS currency TEXT;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS stripe_checkout_session_id TEXT;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS stripe_payment_intent_id TEXT;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS paid_at TIMESTAMPTZ;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS pending_payment_internal_notified_at TIMESTAMPTZ;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS order_status TEXT NOT NULL DEFAULT 'waiting_payment';
    ALTER TABLE orders ALTER COLUMN order_status SET DEFAULT 'waiting_payment';
    UPDATE orders
    SET order_status = CASE
      WHEN COALESCE(payment_status, 'pending') <> 'paid' THEN 'waiting_payment'
      WHEN order_status = 'completed' THEN 'document_sent_to_client'
      WHEN order_status IN ('waiting_payment', 'paid', 'sent_to_provider', 'waiting_tax_payment', 'document_sent_to_client') THEN order_status
      ELSE 'paid'
    END
    WHERE order_status IS NULL
       OR order_status IN ('in_progress', 'completed')
       OR COALESCE(payment_status, 'pending') <> 'paid'
       OR order_status NOT IN ('waiting_payment', 'paid', 'sent_to_provider', 'waiting_tax_payment', 'document_sent_to_client');
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS priority TEXT NOT NULL DEFAULT 'normal';
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS is_draft BOOLEAN NOT NULL DEFAULT FALSE;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS draft_session_id TEXT;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS draft_source_path TEXT;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS draft_user_agent TEXT;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS last_autosaved_at TIMESTAMPTZ;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS coc_status TEXT NOT NULL DEFAULT 'not_applicable';
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS coc_metadata JSONB;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS coc_internal_notes TEXT;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS document_analysis_status TEXT NOT NULL DEFAULT 'not_started';
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS document_analysis_attempts INTEGER NOT NULL DEFAULT 0;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS document_analysis_last_error TEXT;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS document_analysis_next_attempt_at TIMESTAMPTZ;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS document_analysis_started_at TIMESTAMPTZ;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS document_analysis_completed_at TIMESTAMPTZ;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS document_analysis_extraction_id UUID;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS document_analysis_email_sent_at TIMESTAMPTZ;
    CREATE INDEX IF NOT EXISTS orders_document_analysis_retry_idx
      ON orders (document_analysis_status, document_analysis_next_attempt_at)
      WHERE payment_status = 'paid';
    CREATE UNIQUE INDEX IF NOT EXISTS orders_draft_session_id_idx
      ON orders (draft_session_id)
      WHERE draft_session_id IS NOT NULL;

    CREATE TABLE IF NOT EXISTS order_documents (
      id UUID PRIMARY KEY,
      order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      doc_label TEXT NOT NULL,
      file_path TEXT NOT NULL,
      uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    -- Allow storing documents directly in the database (BYTEA)
    ALTER TABLE order_documents ADD COLUMN IF NOT EXISTS file_bytes BYTEA;
    ALTER TABLE order_documents ADD COLUMN IF NOT EXISTS mime_type TEXT;
    ALTER TABLE order_documents ADD COLUMN IF NOT EXISTS original_name TEXT;
    -- file_path used to be NOT NULL when storing locally; relax constraint
    DO $$
    BEGIN
      IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_name='order_documents' AND column_name='file_path'
      ) THEN
        -- Drop NOT NULL if present
        BEGIN
          ALTER TABLE order_documents ALTER COLUMN file_path DROP NOT NULL;
        EXCEPTION WHEN others THEN
          -- Ignore if constraint already dropped
          NULL;
        END;
      END IF;
    END
    $$;

    CREATE TABLE IF NOT EXISTS admins (
      id UUID PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS order_activity (
      id UUID PRIMARY KEY,
      order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      actor_email TEXT,
      type TEXT NOT NULL,
      message TEXT NOT NULL,
      metadata JSONB,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS order_document_extractions (
      id UUID PRIMARY KEY,
      order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      result JSONB NOT NULL,
      documents JSONB,
      warnings JSONB,
      model TEXT,
      usage JSONB,
      created_by TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS order_document_extractions_order_created_idx
      ON order_document_extractions (order_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS order_generated_documents (
      id UUID PRIMARY KEY,
      order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      kind TEXT NOT NULL,
      filename TEXT NOT NULL,
      file_path TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      page_count INTEGER NOT NULL DEFAULT 0,
      size_bytes INTEGER NOT NULL DEFAULT 0,
      warnings JSONB,
      generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      sent_at TIMESTAMPTZ,
      sent_to TEXT,
      UNIQUE(order_id, kind)
    );
  `).then(() => undefined).catch((error) => {
    schemaSyncPromise = null
    throw error
  })

  return schemaSyncPromise
}
