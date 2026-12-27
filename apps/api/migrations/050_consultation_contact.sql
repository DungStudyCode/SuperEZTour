ALTER TABLE superez_leads.lead_private
  DROP CONSTRAINT lead_private_contact_method_check,
  ADD CONSTRAINT lead_private_contact_method_check CHECK (contact_method IN ('phone','email','kakao','whatsapp'));

-- Preserve the original function signature, grants and idempotency. Existing leads stay untouched.
CREATE OR REPLACE FUNCTION superez_catalog.request_stay_quote(
  product_slug text, room_id uuid, lang text, guest_name text, email text, adults_count integer,
  children_count integer, notes text, consent_version text, attempt uuid, arrival date, departure date
) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE
  item record;
  room_name text;
  ref text;
  fingerprint text;
  saved_digest text;
  new_id uuid := gen_random_uuid();
  scope_key text := 'stay-quote-v1';
BEGIN
  IF lang NOT IN ('vi','ko') OR consent_version IS DISTINCT FROM 'stay-quote-v1'
     OR length(btrim(guest_name)) NOT BETWEEN 1 AND 100 OR length(email)>254
     OR email !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
     OR adults_count NOT BETWEEN 1 AND 99 OR children_count NOT BETWEEN 0 AND 99
     OR length(notes)>500 OR attempt IS NULL THEN
    RAISE EXCEPTION 'Invalid quote request' USING ERRCODE='22023';
  END IF;
  IF (arrival IS NULL) <> (departure IS NULL) OR arrival >= departure THEN
    RAISE EXCEPTION 'Invalid stay dates' USING ERRCODE='22023';
  END IF;
  fingerprint := encode(sha256(convert_to(jsonb_build_array(attempt,product_slug,room_id,lang,guest_name,email,
    adults_count,children_count,notes,consent_version)::text,'UTF8')),'hex');
  IF arrival IS NOT NULL THEN
    fingerprint := encode(sha256(convert_to(jsonb_build_array(fingerprint,arrival,departure)::text,'UTF8')),'hex');
  END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(scope_key||attempt::text,0));
  SELECT l.public_reference,i.payload_digest INTO ref,saved_digest FROM superez_leads.lead_idempotency i
    JOIN superez_leads.leads l ON l.id=i.lead_id WHERE i.scope=scope_key AND i.attempt_key=attempt::text;
  IF FOUND THEN
    IF saved_digest IS DISTINCT FROM fingerprint THEN RAISE EXCEPTION 'Conflict' USING ERRCODE='22023'; END IF;
    RETURN ref;
  END IF;
  SELECT p.id,p.revision,p.primary_destination_id,p.name_vi,p.name_ko,p.product_code,p.product_tier INTO item
    FROM superez_catalog.products p JOIN superez_catalog.accommodation_profiles a ON a.product_id=p.id
    WHERE p.slug=product_slug AND p.category_id='accommodation' AND NOT p.illustrative
      AND p.publication='published' AND p.sales_status='inquiry'
      AND a.profile->>'mediaRightsStatus' IS DISTINCT FROM 'demo-licensed' FOR SHARE OF p;
  IF NOT FOUND THEN RETURN NULL; END IF;
  IF room_id IS NOT NULL THEN
    SELECT details->>'nameVi' INTO room_name FROM superez_catalog.accommodation_rooms
      WHERE product_id=item.id AND id=room_id AND details->>'status'='visible';
    IF NOT FOUND THEN RETURN NULL; END IF;
  END IF;
  ref := 'SEZ-'||upper(replace(gen_random_uuid()::text,'-',''));
  INSERT INTO superez_leads.leads
    (id,public_reference,schema_version,locale,destination_id,source,entry_route,departure_status,duration_status,adults,children,preferences)
    VALUES(new_id,ref,1,lang,item.primary_destination_id,'accommodation-concierge','/marketplace/products/'||product_slug,
      'undecided','undecided',adults_count,children_count,
      jsonb_build_object('attractionIds','[]'::jsonb,'culinaryIds','[]'::jsonb,'accommodation',
        jsonb_build_object('productId',item.id,'revision',item.revision,'roomId',room_id,
          'categoryId','accommodation','productCode',item.product_code,'productTier',item.product_tier,
          'destinationId',item.primary_destination_id,'nameKo',item.name_ko,'nameVi',item.name_vi,
          'roomNameVi',room_name,'checkIn',arrival,'checkOut',departure,'estimateState','QUOTE_REQUIRED')));
  INSERT INTO superez_leads.lead_private(lead_id,customer_name,contact_method,contact_value,special_requests)
    VALUES(new_id,guest_name,'email',email,left(concat_ws(' / ',item.name_vi,room_name),490)||E'\n'||notes);
  INSERT INTO superez_leads.consent_receipts(lead_id,policy_version,accepted,accepted_at,locale)
    VALUES(new_id,consent_version,true,clock_timestamp(),lang);
  INSERT INTO superez_leads.lead_idempotency(scope,attempt_key,payload_digest,lead_id)
    VALUES(scope_key,attempt::text,fingerprint,new_id);
  INSERT INTO superez_leads.lead_activity(lead_id,event_type,to_status) VALUES(new_id,'lead.created','NEW');
  INSERT INTO superez_leads.notification_outbox(lead_id,event_type,event_version,event_key)
    VALUES(new_id,'lead.created.v1',1,'lead.created.v1:'||new_id::text);
  RETURN ref;
END $$;

REVOKE ALL ON FUNCTION superez_catalog.request_stay_quote(text,uuid,text,text,text,integer,integer,text,text,uuid,date,date) FROM PUBLIC;
DO $$
BEGIN
  IF EXISTS(SELECT FROM pg_roles WHERE rolname='superez_api_runtime') THEN
    GRANT EXECUTE ON FUNCTION superez_catalog.request_stay_quote(text,uuid,text,text,text,integer,integer,text,text,uuid,date,date) TO superez_api_runtime;
  END IF;
END $$;

-- Preserve the original function signature, grants and idempotency. Existing leads stay untouched.
CREATE OR REPLACE FUNCTION superez_catalog.request_stay_quote(
  product_slug text, room_id uuid, lang text, guest_name text, email text, adults_count integer,
  children_count integer, notes text, consent_version text, attempt uuid
) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
BEGIN
  RETURN superez_catalog.request_stay_quote(product_slug,room_id,lang,guest_name,email,adults_count,
    children_count,notes,consent_version,attempt,NULL,NULL);
END $$;
