-- migrate:up
CREATE TABLE webhook_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  provider TEXT NOT NULL,
  event_id TEXT NOT NULL,
  payload JSONB NOT NULL,

  processed BOOLEAN DEFAULT false,
  received_at TIMESTAMPTZ DEFAULT now()
);

CREATE UNIQUE INDEX uniq_webhook_event
  ON webhook_events (provider, event_id);

-- migrate:down
DROP TABLE webhook_events;
