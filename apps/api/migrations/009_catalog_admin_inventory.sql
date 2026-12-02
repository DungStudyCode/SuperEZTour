-- Permit the development Admin inventory to read business products across the
-- lifecycle. Mutation policies from 008 continue to restrict draft writes.
CREATE POLICY admin_inventory_read ON superez_catalog.products FOR SELECT USING (NOT illustrative);
