-- Transactional per-prefix allocation. Existing case-insensitive unique index remains authoritative.
LOCK TABLE superez_catalog.products IN ACCESS EXCLUSIVE MODE;
CREATE TABLE superez_catalog.product_code_counters(prefix text PRIMARY KEY, last_number bigint NOT NULL);
REVOKE ALL ON superez_catalog.product_code_counters FROM PUBLIC;

CREATE FUNCTION superez_catalog.assign_product_code() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE stem text; n bigint; dest text;
BEGIN
  IF TG_OP='UPDATE' AND OLD.product_code IS NOT NULL THEN
    IF NEW.product_code IS DISTINCT FROM OLD.product_code THEN
      RAISE EXCEPTION 'Immutable product code' USING ERRCODE='23514';
    END IF;
    RETURN NEW;
  END IF;
  dest:=coalesce(NEW.primary_destination_id,'vn');
  stem:=CASE
    WHEN NEW.category_id IN ('experiences','private-tours') AND (NEW.slug ~ '(^|-)honeymoon(-|$)' OR EXISTS(SELECT 1 FROM superez_catalog.product_styles WHERE product_id=NEW.id AND style='honeymoon')) THEN 'HM'
    WHEN NEW.category_id IN ('experiences','private-tours') AND (NEW.service_format IN ('day','half-day') OR NEW.slug ~ '(^|-)(day|daily)-tour(-|$)' OR EXISTS(SELECT 1 FROM superez_catalog.daily_tour_management WHERE product_id=NEW.id)) THEN 'DT'
    ELSE CASE NEW.category_id WHEN 'private-tours' THEN 'PT' WHEN 'accommodation' THEN 'AC'
      WHEN 'private-transport' THEN 'TR' WHEN 'golf' THEN 'GF' WHEN 'attraction-tickets' THEN 'TK'
      WHEN 'experiences' THEN 'EX' WHEN 'dining' THEN 'DN' WHEN 'cruises' THEN 'CR'
      WHEN 'spa-wellness' THEN 'SP' WHEN 'local-guides' THEN 'LG' ELSE 'PR' END
    END || '-' || CASE dest WHEN 'phu-quoc' THEN 'PQC' WHEN 'da-nang' THEN 'DAD'
      WHEN 'ha-noi' THEN 'HAN' WHEN 'ho-chi-minh' THEN 'SGN' WHEN 'nha-trang' THEN 'CXR'
      WHEN 'da-lat' THEN 'DLI' WHEN 'hoi-an' THEN 'HOI' WHEN 'hue' THEN 'HUI'
      WHEN 'ha-long' THEN 'HLG' WHEN 'sa-pa' THEN 'SAP' WHEN 'ninh-binh' THEN 'NBI'
      ELSE upper(left(regexp_replace(dest,'[^a-z0-9]','','g'),6)) END;
  LOOP
    INSERT INTO superez_catalog.product_code_counters AS c VALUES(stem,1)
      ON CONFLICT(prefix) DO UPDATE SET last_number=c.last_number+1 RETURNING last_number INTO n;
    NEW.product_code:=stem||'-'||lpad(n::text,greatest(4,length(n::text)),'0');
    EXIT WHEN NOT EXISTS(SELECT 1 FROM superez_catalog.products WHERE lower(product_code)=lower(NEW.product_code));
  END LOOP;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION superez_catalog.assign_product_code() FROM PUBLIC;
CREATE TRIGGER assign_product_code BEFORE INSERT OR UPDATE OF product_code ON superez_catalog.products
FOR EACH ROW EXECUTE FUNCTION superez_catalog.assign_product_code();

-- Under the exclusive lock only fill missing codes, preserving revision, timestamps and publication history.
ALTER TABLE superez_catalog.products DISABLE TRIGGER preserve_product_history;
DO $$
DECLARE item uuid;
BEGIN
  FOR item IN SELECT id FROM superez_catalog.products WHERE product_code IS NULL ORDER BY created_at,id LOOP
    UPDATE superez_catalog.products SET product_code=NULL WHERE id=item;
  END LOOP;
END $$;
ALTER TABLE superez_catalog.products ENABLE TRIGGER preserve_product_history;
ALTER TABLE superez_catalog.products ALTER COLUMN product_code SET NOT NULL;
