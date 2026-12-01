CREATE SCHEMA superez_catalog;
REVOKE ALL ON SCHEMA superez_catalog FROM PUBLIC;

CREATE DOMAIN superez_catalog.key AS text CHECK (VALUE ~ '^[a-z][a-z0-9-]{0,79}$');
CREATE DOMAIN superez_catalog.copy AS text CHECK (btrim(VALUE) <> '' AND char_length(VALUE) <= 12000 AND VALUE !~ '[<>]');
CREATE DOMAIN superez_catalog.media_url AS text CHECK (
  char_length(VALUE) <= 2048 AND VALUE !~ '[[:space:]<>"\\]' AND
  (VALUE ~ '^/assets/[A-Za-z0-9/_%.-]+$' OR VALUE ~ '^https://[A-Za-z0-9.-]+/[A-Za-z0-9/?&=_.%+-]+$')
  AND VALUE !~ '(^|/)\.\.(/|$)'
);

CREATE TABLE superez_catalog.categories (
  id superez_catalog.key PRIMARY KEY,
  name_ko superez_catalog.copy NOT NULL,
  name_vi superez_catalog.copy NOT NULL,
  description_ko superez_catalog.copy NOT NULL,
  description_vi superez_catalog.copy NOT NULL,
  cover_url superez_catalog.media_url NOT NULL,
  display_order integer NOT NULL CHECK (display_order >= 0),
  visible boolean NOT NULL DEFAULT false,
  sales_open boolean NOT NULL DEFAULT false
);

INSERT INTO superez_catalog.categories VALUES
('private-tours','프라이빗 투어','Tour riêng','우리 일행을 위한 맞춤 일정','Hành trình thiết kế riêng','/assets/home/product-collection/private-tours.jpg',10,true,false),
('accommodation','숙소','Lưu trú','베트남 곳곳의 호텔과 리조트','Khách sạn và resort khắp Việt Nam','/assets/home/product-collection/accommodation.jpg',20,true,false),
('private-transport','전용 차량','Xe riêng','공항 픽업과 전용 이동','Đưa đón và di chuyển riêng','/assets/home/product-collection/private-transport.jpg',30,true,false),
('golf','골프','Golf','베트남에서 즐기는 라운드','Trải nghiệm golf tại Việt Nam','/assets/home/product-collection/golf.jpg',40,true,false),
('attraction-tickets','관광지 입장권','Vé tham quan','베트남 관광지 입장권','Vé đến các điểm tham quan','/assets/home/product-collection/attraction-tickets.jpg',50,true,false),
('experiences','현지 체험','Trải nghiệm','여행 테마별 현지 체험','Hoạt động theo chủ đề','/assets/home/product-collection/experiences.jpg',60,true,false),
('dining','미식','Ẩm thực','베트남 곳곳의 다채로운 맛','Khám phá hương vị khắp Việt Nam','/assets/home/product-collection/dining.jpg',70,true,false),
('cruises','크루즈','Du thuyền','물길을 따라 즐기는 여행','Hành trình trên mặt nước','/assets/home/product-collection/cruises.jpg',80,true,false),
('spa-wellness','스파 · 웰니스','Spa & Wellness','여행 중 휴식과 관리','Thư giãn trong chuyến đi','/assets/home/product-collection/spa-wellness.jpg',90,true,false),
('local-guides','현지 가이드','Hướng dẫn viên','현지 가이드와 떠나는 여행','Khám phá cùng hướng dẫn viên','/assets/home/product-collection/local-guides.jpg',100,true,false);

CREATE TABLE superez_catalog.destinations (id superez_catalog.key PRIMARY KEY);
INSERT INTO superez_catalog.destinations VALUES
('ha-noi'),('da-nang'),('sa-pa'),('ha-long'),('ninh-binh'),('hue'),('nha-trang'),('da-lat'),('ho-chi-minh'),('phu-quoc');

CREATE TABLE superez_catalog.products (
  id uuid PRIMARY KEY,
  category_id superez_catalog.key NOT NULL REFERENCES superez_catalog.categories(id),
  slug superez_catalog.key UNIQUE NOT NULL,
  primary_destination_id superez_catalog.key NOT NULL REFERENCES superez_catalog.destinations(id),
  name_ko superez_catalog.copy NOT NULL,
  name_vi superez_catalog.copy NOT NULL,
  summary_ko superez_catalog.copy NOT NULL,
  summary_vi superez_catalog.copy NOT NULL,
  overview_ko superez_catalog.copy NOT NULL,
  overview_vi superez_catalog.copy NOT NULL,
  cover_url superez_catalog.media_url NOT NULL,
  cover_alt_ko superez_catalog.copy NOT NULL,
  cover_alt_vi superez_catalog.copy NOT NULL,
  service_format text CHECK (service_format IN ('multi-day','day','half-day','single-use','flexible')),
  duration_minutes integer CHECK (duration_minutes BETWEEN 1 AND 43200),
  price_mode text NOT NULL CHECK (price_mode IN ('fixed','starting','quote-only')),
  price_amount integer CHECK (price_amount > 0),
  price_unit text CHECK (price_unit IN ('person','group','room-night','vehicle-trip','vehicle-day','person-round','ticket','session','person-cruise','guide-day')),
  price_group_size integer CHECK (price_group_size IS NULL OR (price_group_size BETWEEN 1 AND 1000 AND price_unit IS NOT DISTINCT FROM 'person')),
  CHECK ((price_mode = 'quote-only' AND price_amount IS NULL AND price_unit IS NULL AND price_group_size IS NULL)
      OR (price_mode IN ('fixed','starting') AND price_amount IS NOT NULL AND price_unit IS NOT NULL)),
  publication text NOT NULL DEFAULT 'draft' CHECK (publication IN ('draft','published','unpublished','archived')),
  sales_status text NOT NULL DEFAULT 'closed' CHECK (sales_status IN ('closed','inquiry','open')),
  illustrative boolean NOT NULL DEFAULT false,
  verified_at timestamptz,
  first_published_at timestamptz,
  CHECK (publication <> 'published' OR (first_published_at IS NOT NULL AND (illustrative OR verified_at IS NOT NULL))),
  CHECK (NOT illustrative OR sales_status = 'closed'),
  display_order integer NOT NULL DEFAULT 0 CHECK (display_order >= 0),
  revision integer NOT NULL DEFAULT 1 CHECK (revision >= 1),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX catalog_listing ON superez_catalog.products (category_id,display_order,id) WHERE publication='published';
CREATE INDEX catalog_destination ON superez_catalog.products (primary_destination_id,display_order,id) WHERE publication='published';

CREATE TABLE superez_catalog.product_destinations (
  product_id uuid REFERENCES superez_catalog.products(id),
  destination_id superez_catalog.key REFERENCES superez_catalog.destinations(id),
  PRIMARY KEY (product_id,destination_id)
);
CREATE INDEX catalog_additional_destination ON superez_catalog.product_destinations (destination_id,product_id);

CREATE TABLE superez_catalog.product_styles (
  product_id uuid REFERENCES superez_catalog.products(id),
  style text CHECK (style IN ('family','couple','wellness','culture','outdoor','luxury','food')),
  PRIMARY KEY (product_id,style)
);
CREATE TABLE superez_catalog.product_media (
  id uuid PRIMARY KEY,
  product_id uuid NOT NULL REFERENCES superez_catalog.products(id),
  kind text NOT NULL CHECK (kind IN ('image','video')),
  url superez_catalog.media_url NOT NULL,
  alt_ko superez_catalog.copy NOT NULL,
  alt_vi superez_catalog.copy NOT NULL,
  position integer NOT NULL CHECK (position >= 0),
  UNIQUE (product_id,position) DEFERRABLE
);
CREATE TABLE superez_catalog.product_content (
  id uuid PRIMARY KEY,
  product_id uuid NOT NULL REFERENCES superez_catalog.products(id),
  kind text NOT NULL CHECK (kind IN ('highlight','included','excluded','section','policy','faq')),
  heading_ko superez_catalog.copy,
  heading_vi superez_catalog.copy,
  body_ko superez_catalog.copy NOT NULL,
  body_vi superez_catalog.copy NOT NULL,
  position integer NOT NULL CHECK (position >= 0),
  CHECK ((heading_ko IS NULL) = (heading_vi IS NULL)),
  CHECK (kind NOT IN ('section','policy','faq') OR heading_ko IS NOT NULL),
  UNIQUE (product_id,kind,position) DEFERRABLE
);
CREATE TABLE superez_catalog.product_placements (
  product_id uuid REFERENCES superez_catalog.products(id),
  placement text CHECK (placement IN ('homepage','marketplace','destination')),
  position integer NOT NULL CHECK (position >= 0),
  PRIMARY KEY (product_id,placement)
);
CREATE TABLE superez_catalog.related_products (
  product_id uuid REFERENCES superez_catalog.products(id),
  related_id uuid REFERENCES superez_catalog.products(id),
  position integer NOT NULL CHECK (position >= 0),
  CHECK (product_id <> related_id),
  PRIMARY KEY (product_id,related_id),
  UNIQUE (product_id,position) DEFERRABLE
);

CREATE FUNCTION superez_catalog.preserve_product_history() RETURNS trigger
LANGUAGE plpgsql SET search_path=pg_catalog AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.first_published_at IS NOT NULL THEN
      RAISE EXCEPTION 'Archive published products instead of deleting' USING ERRCODE='23514';
    END IF;
    RETURN OLD;
  END IF;
  IF NEW.id <> OLD.id OR NEW.illustrative <> OLD.illustrative
    OR (OLD.first_published_at IS NOT NULL AND NEW.first_published_at IS DISTINCT FROM OLD.first_published_at) THEN
    RAISE EXCEPTION 'Product identity and publication history are immutable' USING ERRCODE='23514';
  END IF;
  NEW.revision := OLD.revision + 1;
  NEW.updated_at := clock_timestamp();
  RETURN NEW;
END;
$$;
CREATE TRIGGER preserve_product_history BEFORE UPDATE OR DELETE ON superez_catalog.products
FOR EACH ROW EXECUTE FUNCTION superez_catalog.preserve_product_history();

CREATE VIEW superez_catalog.visible_categories AS
SELECT id,name_ko,name_vi,description_ko,description_vi,cover_url,display_order,sales_open
FROM superez_catalog.categories WHERE visible;

-- Private base projection. Reader grants go only to the filtered read models.
CREATE VIEW superez_catalog.product_projection AS
SELECT p.id,p.slug,p.category_id,p.name_ko,p.name_vi,p.summary_ko,p.summary_vi,p.overview_ko,p.overview_vi,
  p.cover_url,p.cover_alt_ko,p.cover_alt_vi,p.service_format,p.duration_minutes,
  p.price_mode,p.price_amount,p.price_unit,p.price_group_size,p.sales_status,p.illustrative,p.display_order,
  p.revision,p.updated_at,
  ARRAY(SELECT id FROM (
    SELECT p.primary_destination_id::text AS id UNION
    SELECT d.destination_id::text FROM superez_catalog.product_destinations d WHERE d.product_id=p.id
  ) destinations ORDER BY id) AS destination_ids,
  ARRAY(SELECT style FROM superez_catalog.product_styles s WHERE s.product_id=p.id ORDER BY style) AS styles,
  COALESCE((SELECT jsonb_agg(jsonb_build_object('id',m.id,'kind',m.kind,'url',m.url,'alt',jsonb_build_object('ko',m.alt_ko,'vi',m.alt_vi))
    ORDER BY m.position) FROM superez_catalog.product_media m WHERE m.product_id=p.id),'[]') AS media,
  COALESCE((SELECT jsonb_agg(jsonb_build_object('id',c.id,'kind',c.kind,
    'heading',CASE WHEN c.heading_ko IS NOT NULL THEN jsonb_build_object('ko',c.heading_ko,'vi',c.heading_vi) END,
    'body',jsonb_build_object('ko',c.body_ko,'vi',c.body_vi)) ORDER BY c.kind,c.position)
    FROM superez_catalog.product_content c WHERE c.product_id=p.id),'[]') AS content,
  COALESCE((SELECT jsonb_object_agg(n.placement,n.position) FROM superez_catalog.product_placements n WHERE n.product_id=p.id),'{}') AS placements,
  ARRAY(SELECT r.related_id FROM superez_catalog.related_products r WHERE r.product_id=p.id ORDER BY r.position) AS related_ids
FROM superez_catalog.products p JOIN superez_catalog.visible_categories c ON c.id=p.category_id
WHERE p.publication='published';

CREATE VIEW superez_catalog.published_products WITH (security_barrier=true) AS
SELECT * FROM superez_catalog.product_projection WHERE NOT illustrative;
CREATE VIEW superez_catalog.preview_products WITH (security_barrier=true) AS
SELECT * FROM superez_catalog.product_projection WHERE illustrative;
REVOKE ALL ON ALL TABLES IN SCHEMA superez_catalog FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION superez_catalog.preserve_product_history() FROM PUBLIC;
