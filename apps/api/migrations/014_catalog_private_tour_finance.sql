CREATE TABLE superez_catalog.private_tour_finance (
  product_id uuid PRIMARY KEY REFERENCES superez_catalog.products(id),
  unit text NOT NULL CHECK (unit IN ('person','group')),
  cost_amount integer CHECK (cost_amount >= 0),
  cost_currency text NOT NULL CHECK (cost_currency IN ('KRW','VND')),
  sale_amount integer CHECK (sale_amount > 0),
  sale_currency text NOT NULL CHECK (sale_currency IN ('KRW','VND'))
);
REVOKE ALL ON superez_catalog.private_tour_finance FROM PUBLIC;
ALTER TABLE superez_catalog.private_tour_finance ENABLE ROW LEVEL SECURITY;
CREATE POLICY admin_private_tour_finance ON superez_catalog.private_tour_finance FOR ALL
USING (EXISTS (
  SELECT 1 FROM superez_catalog.products p WHERE p.id=product_id AND p.category_id='private-tours' AND NOT p.illustrative
))
WITH CHECK (EXISTS (
  SELECT 1 FROM superez_catalog.products p WHERE p.id=product_id AND p.category_id='private-tours'
  AND NOT p.illustrative AND p.publication <> 'archived'
));
