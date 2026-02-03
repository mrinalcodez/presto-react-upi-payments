-- migrate:up
CREATE TABLE idempotency_keys (
  key TEXT PRIMARY KEY,
  merchant_id TEXT NOT NULL,
  request_hash TEXT NOT NULL,
  response JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- migrate:down
DROP TABLE idempotency_keys;
