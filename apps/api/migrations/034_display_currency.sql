-- Append-only commercial exchange policy. Base prices remain unchanged.
CREATE TABLE superez_catalog.currency_policy (
 revision integer PRIMARY KEY CHECK (revision>0),
 rate numeric(12,6) NOT NULL CHECK (rate>0 AND rate<1000000),
 step integer NOT NULL CHECK (step IN (1,10,100,1000)),
 actor_id uuid,
 source text,
 CHECK(actor_id IS NOT NULL OR (revision=1 AND source IS NOT NULL)),
 created_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
REVOKE ALL ON superez_catalog.currency_policy FROM PUBLIC;
DO $$ BEGIN
 IF EXISTS(SELECT FROM pg_roles WHERE rolname='superez_api_runtime') THEN
  GRANT SELECT(revision,rate,step), INSERT ON superez_catalog.currency_policy TO superez_api_runtime;
 END IF;
END $$;
-- One dated observation. Admin updates append revisions without changing product prices.
INSERT INTO superez_catalog.currency_policy(revision,rate,step,source)
VALUES (1,18.88,1,'Vietcombank KRW transfer 2026-12-12T23:00:00+07:00 https://www.vietcombank.com.vn/api/exchangerates?date=2026-12-13');
