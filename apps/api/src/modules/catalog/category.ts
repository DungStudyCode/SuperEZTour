// Match marketCategory before pagination. Managed tours still use legacy storage keys.
export function categorySql(alias:string, styles:string) {
  return `CASE
    WHEN ${alias}.category_id IN ('private-tours','experiences') THEN CASE
      WHEN 'honeymoon'=ANY(${styles}) OR ${alias}.slug ~* '(^|-)honeymoon(-|$)' THEN 'honeymoon'
      WHEN (${alias}.category_id='private-tours' AND ${alias}.service_format IN ('day','half-day')) OR ${alias}.slug ~* '(^|-)(day|daily)-tour(-|$)' THEN 'daily-tours'
      ELSE ${alias}.category_id END
    ELSE ${alias}.category_id END`;
}

export function storedCategory(alias:string) {
  return categorySql(alias,`ARRAY(SELECT style FROM superez_catalog.product_styles WHERE product_id=${alias}.id)`);
}

export const inventoryCategory = storedCategory('products');
export const activeInventory = `(${inventoryCategory}) NOT IN ('dining','experiences')`;
export const activePublished = `(${categorySql('p','p.styles')}) NOT IN ('dining','experiences')`;
