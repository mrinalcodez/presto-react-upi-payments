-- migrate:up
CREATE TABLE payment_attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  payment_intent_id UUID NOT NULL REFERENCES payment_intents(id),

  method TEXT NOT NULL,
  provider TEXT NOT NULL,
  provider_ref TEXT,

  status TEXT NOT NULL,

  error_code TEXT,
  error_message TEXT,

  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_attempts_intent
  ON payment_attempts (payment_intent_id);

-- migrate:down
DROP TABLE payment_attempts;
