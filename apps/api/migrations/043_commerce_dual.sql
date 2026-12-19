-- NULL means use the product's explicitly recorded denomination.
ALTER TABLE superez_catalog.market_prices
 ADD COLUMN sale_vnd integer CHECK (sale_vnd>0),
 ADD COLUMN source_currency text CHECK (source_currency IN ('VND','KRW')),
 ADD CONSTRAINT market_source_krw CHECK (source_currency IS DISTINCT FROM 'KRW' OR manual_krw IS NOT NULL);

CREATE TABLE superez_catalog.sale_price_history (
 sequence_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 product_id uuid NOT NULL, origin text NOT NULL, previous jsonb, current_price jsonb,
 changed_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
REVOKE ALL ON superez_catalog.sale_price_history FROM PUBLIC;

CREATE FUNCTION superez_catalog.record_sale_prices() RETURNS trigger
 LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE before_price jsonb; after_price jsonb; doc jsonb; snapshot jsonb;
BEGIN
 FOR i IN 1..2 LOOP
   doc:=CASE WHEN i=1 THEN to_jsonb(OLD) ELSE to_jsonb(NEW) END;
   IF doc IS NULL THEN snapshot:=NULL;
   ELSIF TG_TABLE_NAME='market_prices' THEN
     snapshot:=doc-ARRAY['cost_vnd','updated_at'];
   ELSIF TG_TABLE_NAME='private_tour_pricing' THEN
     snapshot:=(doc->'configuration')-'notes';
   ELSIF TG_TABLE_NAME='honeymoon_management' THEN
     snapshot:=doc#>'{document,price}';
   ELSE
     SELECT jsonb_agg(jsonb_build_object('key',v->'key','price',v->'price') ORDER BY v->>'key')
       INTO snapshot FROM jsonb_array_elements(CASE WHEN TG_TABLE_NAME='golf_management'
         THEN doc#>'{document,course,packages}'
         ELSE coalesce(doc#>'{document,dailyTour,tiers}','[]') || coalesce(doc#>'{document,dailyTour,pickupZones}','[]') END) v;
   END IF;
   IF i=1 THEN before_price:=snapshot; ELSE after_price:=snapshot; END IF;
 END LOOP;
 IF before_price IS DISTINCT FROM after_price THEN
   INSERT INTO superez_catalog.sale_price_history(product_id,origin,previous,current_price)
   VALUES(coalesce(NEW.product_id,OLD.product_id),TG_TABLE_NAME,before_price,after_price);
 END IF;
 RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION superez_catalog.record_sale_prices() FROM PUBLIC;
DO $$
DECLARE tbl text;
BEGIN
 FOREACH tbl IN ARRAY ARRAY['market_prices','private_tour_pricing','golf_management','daily_tour_management','honeymoon_management'] LOOP
   EXECUTE format('CREATE TRIGGER sale_history AFTER INSERT OR UPDATE OR DELETE ON superez_catalog.%I FOR EACH ROW EXECUTE FUNCTION superez_catalog.record_sale_prices()',tbl);
 END LOOP;
END $$;
