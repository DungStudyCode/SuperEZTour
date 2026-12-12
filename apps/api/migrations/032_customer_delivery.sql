CREATE TABLE superez_customer.delivery (
  id uuid PRIMARY KEY,
  customer_id uuid NOT NULL REFERENCES superez_customer.accounts(id),
  challenge_digest text REFERENCES superez_customer.challenges(digest) ON DELETE CASCADE,
  payload bytea NOT NULL,
  attempts integer NOT NULL DEFAULT 0,
  next_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT now()+interval '1 day'
);
CREATE INDEX customer_delivery_due ON superez_customer.delivery(next_at);
CREATE INDEX customer_delivery_challenge ON superez_customer.delivery(challenge_digest);
CREATE INDEX customer_delivery_owner ON superez_customer.delivery(customer_id);
CREATE TABLE superez_customer.retired_avatars (
  media_key text PRIMARY KEY CHECK (media_key ~ '^[a-f0-9]{64}$'),
  customer_id uuid NOT NULL REFERENCES superez_customer.accounts(id),
  mime text NOT NULL CHECK (mime IN ('image/png','image/jpeg','image/webp')),
  retired_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX customer_avatar_expiry ON superez_customer.retired_avatars(retired_at);
ALTER TABLE superez_customer.delivery ENABLE ROW LEVEL SECURITY;
ALTER TABLE superez_customer.retired_avatars ENABLE ROW LEVEL SECURITY;
CREATE POLICY customer_service ON superez_customer.delivery USING (current_user='superez_customer_runtime');
CREATE POLICY customer_service ON superez_customer.retired_avatars USING (current_user='superez_customer_runtime');
