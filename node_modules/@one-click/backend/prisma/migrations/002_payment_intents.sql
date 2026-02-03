-- migrate:up
CREATE TABLE payment_intents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  merchant_id TEXT NOT NULL,
  customer_id TEXT NOT NULL,

  amount BIGINT NOT NULL,
  currency TEXT NOT NULL,

  status TEXT NOT NULL,
  preferred_method TEXT,

  metadata JSONB,

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_payment_intents_merchant
  ON payment_intents (merchant_id);

-- migrate:down
DROP TABLE payment_intents;
