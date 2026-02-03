-- migrate:up
CREATE TABLE tokens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  merchant_id TEXT NOT NULL,
  customer_id TEXT NOT NULL,

  method TEXT NOT NULL,
  provider TEXT NOT NULL,

  token_ref TEXT NOT NULL, -- vault reference only
  last4 TEXT,
  label TEXT,

  is_default BOOLEAN DEFAULT false,

  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_tokens_customer
  ON tokens (merchant_id, customer_id);

-- migrate:down
DROP TABLE tokens;
