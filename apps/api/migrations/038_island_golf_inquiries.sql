-- Only open Phu Quoc golf offers may write this type of CRM request.
CREATE OR REPLACE FUNCTION superez_catalog.request_island_golf(
  product_slug text, lang text, guest_name text, email text, trip jsonb, consent_version text, attempt uuid
) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE
  selected jsonb := trip->'items'->0;
  config jsonb := selected->'configuration';
  product_name text;
  ref text;
  fingerprint text;
  saved_digest text;
  new_id uuid := gen_random_uuid();
  scope_key text := 'golf-quote-v1';
BEGIN
  IF lang NOT IN ('vi','ko') OR consent_version IS DISTINCT FROM 'golf-quote-v1'
     OR length(btrim(guest_name)) NOT BETWEEN 1 AND 100 OR length(email)>254
     OR email !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
     OR jsonb_array_length(trip->'items') IS DISTINCT FROM 1
     OR selected->>'categoryId' IS DISTINCT FROM 'golf'
     OR selected->>'destinationId' IS DISTINCT FROM 'phu-quoc'
     OR selected->'golf'->>'packageId' IS NULL OR selected->'priceSnapshot'->>'amount' IS NULL
     OR attempt IS NULL THEN RAISE EXCEPTION 'Invalid golf request' USING ERRCODE='22023'; END IF;
  fingerprint := encode(sha256(convert_to(jsonb_build_array(attempt,product_slug,lang,guest_name,email,
    selected,consent_version)::text,'UTF8')),'hex');
  PERFORM pg_advisory_xact_lock(hashtextextended(scope_key||attempt::text,0));
  SELECT l.public_reference,i.payload_digest INTO ref,saved_digest FROM superez_leads.lead_idempotency i
    JOIN superez_leads.leads l ON l.id=i.lead_id WHERE i.scope=scope_key AND i.attempt_key=attempt::text;
  IF FOUND THEN
    IF saved_digest IS DISTINCT FROM fingerprint THEN RAISE EXCEPTION 'Conflict' USING ERRCODE='22023'; END IF;
    RETURN ref;
  END IF;
  SELECT p.name_vi INTO product_name FROM superez_catalog.products p
    WHERE p.slug=product_slug AND p.category_id='golf' AND NOT p.illustrative
      AND p.primary_destination_id='phu-quoc' AND p.publication='published' AND p.sales_status='open'
      AND p.id=(selected->>'productId')::uuid AND p.revision=(selected->>'productRevision')::integer FOR SHARE;
  IF NOT FOUND THEN RETURN NULL; END IF;
  ref := 'SEZ-'||upper(replace(gen_random_uuid()::text,'-',''));
  INSERT INTO superez_leads.leads
    (id,public_reference,schema_version,locale,destination_id,source,entry_route,departure_status,departure_date,duration_status,adults,children,preferences)
    VALUES(new_id,ref,2,lang,'phu-quoc','golf-pdp','/marketplace/products/'||product_slug,
      'exact',(config->>'serviceDate')::date,'undecided',(config->>'players')::integer,0,
      jsonb_build_object('attractionIds','[]'::jsonb,'culinaryIds','[]'::jsonb,'myTrip',trip));
  INSERT INTO superez_leads.lead_private(lead_id,customer_name,contact_method,contact_value,special_requests)
    VALUES(new_id,guest_name,'email',email,left(concat_ws(' / ',product_name,selected->'golf'->'title'->>'vi',
      config->>'preferredTimeWindow',selected->'priceSnapshot'->>'amount',selected->'priceSnapshot'->>'currency'),490)||E'\n'||coalesce(config->>'notes',''));
  INSERT INTO superez_leads.consent_receipts(lead_id,policy_version,accepted,accepted_at,locale)
    VALUES(new_id,consent_version,true,clock_timestamp(),lang);
  INSERT INTO superez_leads.lead_idempotency(scope,attempt_key,payload_digest,lead_id)
    VALUES(scope_key,attempt::text,fingerprint,new_id);
  INSERT INTO superez_leads.lead_activity(lead_id,event_type,to_status) VALUES(new_id,'lead.created','NEW');
  INSERT INTO superez_leads.notification_outbox(lead_id,event_type,event_version,event_key)
    VALUES(new_id,'lead.created.v1',1,'lead.created.v1:'||new_id::text);
  RETURN ref;
END $$;
REVOKE ALL ON FUNCTION superez_catalog.request_island_golf(text,text,text,text,jsonb,text,uuid) FROM PUBLIC;
DO $$
BEGIN
  IF EXISTS(SELECT FROM pg_roles WHERE rolname='superez_api_runtime') THEN
    GRANT EXECUTE ON FUNCTION superez_catalog.request_island_golf(text,text,text,text,jsonb,text,uuid) TO superez_api_runtime;
  END IF;
END $$;
