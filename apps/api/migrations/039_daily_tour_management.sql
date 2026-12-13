-- Additive product feature; no canonical records or legacy migrations are changed.
CREATE TABLE superez_catalog.daily_tour_management (
  product_id uuid PRIMARY KEY REFERENCES superez_catalog.products(id),
  document jsonb NOT NULL CHECK(jsonb_typeof(document)='object')
);
REVOKE ALL ON superez_catalog.daily_tour_management FROM PUBLIC;
ALTER TABLE superez_catalog.daily_tour_management ENABLE ROW LEVEL SECURITY;
CREATE POLICY daily_product_read ON superez_catalog.products FOR SELECT USING(category_id='experiences' AND NOT illustrative);
CREATE POLICY daily_editor ON superez_catalog.daily_tour_management FOR ALL USING (
  EXISTS(SELECT 1 FROM superez_catalog.products p WHERE p.id=product_id AND p.category_id IN ('experiences','private-tours') AND NOT p.illustrative));
CREATE POLICY daily_product_insert ON superez_catalog.products FOR INSERT WITH CHECK(category_id='experiences' AND NOT illustrative AND publication='draft');
CREATE POLICY daily_product_update ON superez_catalog.products FOR UPDATE USING(category_id='experiences' AND NOT illustrative AND publication<>'archived')
  WITH CHECK(category_id='experiences' AND NOT illustrative AND publication IN ('draft','published','unpublished'));
CREATE POLICY daily_content ON superez_catalog.product_content FOR ALL USING(kind='section' AND heading_vi='daily-tour-v1' AND EXISTS(
  SELECT 1 FROM superez_catalog.products p WHERE p.id=product_id AND p.category_id IN ('experiences','private-tours') AND NOT p.illustrative));
CREATE POLICY daily_gallery ON superez_catalog.product_media FOR ALL USING(kind='image' AND asset_id IS NOT NULL AND url='/api/v1/catalog/media/'||asset_id AND EXISTS(
  SELECT 1 FROM superez_catalog.products p WHERE p.id=product_id AND p.category_id IN ('experiences','private-tours') AND NOT p.illustrative));
CREATE POLICY daily_placement ON superez_catalog.product_placements FOR ALL USING(placement IN ('marketplace','destination') AND EXISTS(
  SELECT 1 FROM superez_catalog.products p WHERE p.id=product_id AND p.category_id='experiences' AND NOT p.illustrative));
DO $$ BEGIN
  IF EXISTS(SELECT FROM pg_roles WHERE rolname='superez_api_runtime') THEN
    GRANT SELECT,INSERT,UPDATE ON superez_catalog.daily_tour_management TO superez_api_runtime;
  END IF;
END $$;

-- Daily Tour uses the existing CRM, consent, idempotency and notification outbox.
CREATE OR REPLACE FUNCTION superez_catalog.request_daily_tour(
  product_slug text, lang text, guest_name text, email text, trip jsonb, consent_version text, attempt uuid
) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE
  selected jsonb := trip->'items'->0;
  config jsonb := selected->'configuration';
  product_name text;
  destination text;
  adults_count integer;
  children_count integer;
  ref text;
  fingerprint text;
  saved_digest text;
  new_id uuid := gen_random_uuid();
  scope_key text := 'daily-tour-quote-v1';
BEGIN
  IF lang NOT IN ('vi','ko') OR consent_version IS DISTINCT FROM 'daily-tour-quote-v1'
     OR length(btrim(guest_name)) NOT BETWEEN 1 AND 100 OR length(email)>254
     OR email !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
     OR jsonb_array_length(trip->'items') IS DISTINCT FROM 1
     OR selected->>'categoryId' NOT IN ('experiences','private-tours')
     OR selected->'dailyTour'->>'token' IS NULL
     OR selected->'configuration'->>'estimateToken' IS DISTINCT FROM selected->'dailyTour'->>'token'
     OR attempt IS NULL THEN RAISE EXCEPTION 'Invalid daily tour request' USING ERRCODE='22023'; END IF;
  fingerprint := encode(sha256(convert_to(jsonb_build_array(attempt,product_slug,lang,guest_name,email,
    selected,consent_version)::text,'UTF8')),'hex');
  PERFORM pg_advisory_xact_lock(hashtextextended(scope_key||attempt::text,0));
  SELECT l.public_reference,i.payload_digest INTO ref,saved_digest FROM superez_leads.lead_idempotency i
    JOIN superez_leads.leads l ON l.id=i.lead_id WHERE i.scope=scope_key AND i.attempt_key=attempt::text;
  IF FOUND THEN
    IF saved_digest IS DISTINCT FROM fingerprint THEN RAISE EXCEPTION 'Conflict' USING ERRCODE='22023'; END IF;
    RETURN ref;
  END IF;
  SELECT p.name_vi,p.primary_destination_id INTO product_name,destination FROM superez_catalog.products p JOIN superez_catalog.daily_tour_management d ON d.product_id=p.id
    WHERE p.slug=product_slug AND p.category_id IN ('experiences','private-tours') AND NOT p.illustrative
      AND p.primary_destination_id=selected->>'destinationId' AND p.publication='published' AND p.sales_status IN ('open','inquiry')
      AND p.id=(selected->>'productId')::uuid AND p.revision=(selected->>'productRevision')::integer FOR SHARE;
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT coalesce(sum((config->'tierCounts'->>(tier->>'key'))::integer) FILTER(WHERE tier->>'role'='adult'),0),
    coalesce(sum((config->'tierCounts'->>(tier->>'key'))::integer) FILTER(WHERE tier->>'role'<>'adult'),0) INTO adults_count,children_count
    FROM superez_catalog.daily_tour_management d CROSS JOIN LATERAL jsonb_array_elements(d.document->'dailyTour'->'tiers') tier WHERE d.product_id=(selected->>'productId')::uuid;
  IF adults_count<1 OR adults_count+children_count>999 THEN RAISE EXCEPTION 'Invalid guests' USING ERRCODE='22023'; END IF;
  ref := 'SEZ-'||upper(replace(gen_random_uuid()::text,'-',''));
  INSERT INTO superez_leads.leads
    (id,public_reference,schema_version,locale,destination_id,source,entry_route,departure_status,departure_date,duration_status,adults,children,preferences)
    VALUES(new_id,ref,2,lang,destination,'daily-tour-pdp','/marketplace/products/'||product_slug,
      'exact',(config->>'serviceDate')::date,'undecided',adults_count,children_count,
      jsonb_build_object('attractionIds','[]'::jsonb,'culinaryIds','[]'::jsonb,'myTrip',trip));
  INSERT INTO superez_leads.lead_private(lead_id,customer_name,contact_method,contact_value,special_requests)
    VALUES(new_id,guest_name,'email',email,left(concat_ws(' / ',product_name,config->>'hotel',config->>'pickupZoneId',selected->'dailyTour'->>'subtotal',selected->'dailyTour'->>'currency'),490)||E'\n'||coalesce(config->>'notes',''));
  INSERT INTO superez_leads.consent_receipts(lead_id,policy_version,accepted,accepted_at,locale)
    VALUES(new_id,consent_version,true,clock_timestamp(),lang);
  INSERT INTO superez_leads.lead_idempotency(scope,attempt_key,payload_digest,lead_id)
    VALUES(scope_key,attempt::text,fingerprint,new_id);
  INSERT INTO superez_leads.lead_activity(lead_id,event_type,to_status) VALUES(new_id,'lead.created','NEW');
  INSERT INTO superez_leads.notification_outbox(lead_id,event_type,event_version,event_key)
    VALUES(new_id,'lead.created.v1',1,'lead.created.v1:'||new_id::text);
  RETURN ref;
END $$;
REVOKE ALL ON FUNCTION superez_catalog.request_daily_tour(text,text,text,text,jsonb,text,uuid) FROM PUBLIC;
DO $$
BEGIN
  IF EXISTS(SELECT FROM pg_roles WHERE rolname='superez_api_runtime') THEN
    GRANT EXECUTE ON FUNCTION superez_catalog.request_daily_tour(text,text,text,text,jsonb,text,uuid) TO superez_api_runtime;
  END IF;
END $$;
