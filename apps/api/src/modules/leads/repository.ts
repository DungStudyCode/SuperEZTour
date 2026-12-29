import { randomUUID } from 'node:crypto';
import type { Pool } from 'pg';
import { transaction } from '../../database/pool.ts';
import { publicReference, validDeparture } from './validation.ts';
import type { LeadRequest } from './validation.ts';
import { ApiError } from '../../shared/errors.ts';
import {currencyPolicy} from '../catalog/currency.ts';
import {marketPricing} from '../admin/tour-pricing.ts';
import { estimateTourPricing } from '../catalog/tour-pricing-routes.ts';
import type { TourPricing } from '../admin/tour-pricing.ts';
import { snapshotMyTrip } from './my-trip.ts';

interface ReceiptRow { reference: string; received_at: Date }
const receipt = (row: ReceiptRow) => ({
  reference: row.reference, receivedAt: row.received_at.toISOString(), status: 'received' as const,
});

export async function persistLead(pool: Pool, input: LeadRequest, attempt: string, digest: string, now: Date, customerId?:string, guest?:string) {
  return transaction(pool, async (db) => {
    if(guest) await db.query("SELECT set_config('superez.chat_guest',$1,true)",[guest]);
    const scope = `public-consultation-v${input.schemaVersion}${customerId ? ":"+customerId : ""}`;
    // Serialize only equal attempt keys across processes. The unique constraint is the final invariant.
    await db.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [`${scope}:${attempt}`]);
    const replay = await db.query<ReceiptRow & { payload_digest: string }>(`
      SELECT l.public_reference AS reference, l.received_at, i.payload_digest
      FROM superez_leads.lead_idempotency i JOIN superez_leads.leads l ON l.id = i.lead_id
      WHERE i.scope = $1 AND i.attempt_key = $2
    `, [scope, attempt]);
    const previous = replay.rows[0];
    if (previous) {
      if (previous.payload_digest !== digest) return { kind: 'conflict' } as const;
      return { kind: 'replayed', receipt: receipt(previous) } as const;
    }

    const id = randomUUID();
    const { trip, traveler, entry } = input;
    if (trip.departure.date && !validDeparture(trip.departure.date, now)) {
      return { kind: 'past-departure' } as const;
    }
    let tourSnapshot;
    if (input.privateTour) {
      const { productId, slug, childAges, packageId, surchargeIds } = input.privateTour;
      const { rows: [product] } = await db.query<{
        product_tier:string|null;product_code:string; name_ko:string; name_vi:string; revision:number; configuration:TourPricing;
      }>(`SELECT (SELECT product_tier FROM superez_catalog.products WHERE id=p.id) product_tier,p.product_code,p.name_ko,p.name_vi,q.revision,q.configuration
        FROM superez_catalog.public_private_tour_pricing q
        JOIN superez_catalog.published_products p ON p.slug=q.slug AND p.revision=q.revision
        WHERE p.id=$1 AND p.slug=$2 AND $3=ANY(p.destination_ids)`,
        [productId, slug, input.destinationId]);
      if (!product) throw new ApiError(422, 'VALIDATION_FAILED', [{ path:'privateTour', code:'TOUR_UNAVAILABLE' }]);
      const { configuration }=product;
      const departureDate=trip.departure.date;
      const { adults }=trip.guests;
      try {
        const estimate=estimateTourPricing(marketPricing(configuration,input.privateTour.currency ?? (entry.locale==="ko"?"KRW":"VND"),await currencyPolicy(db)),{adults,childAges,departureDate,packageId,surchargeIds},true);
        if ((input.privateTour.observedRevision!==undefined && product.revision!==input.privateTour.observedRevision)
          || (input.privateTour.observedTotal!==undefined && estimate.total!==input.privateTour.observedTotal))
          throw new ApiError(422,'ESTIMATE_CHANGED');
        tourSnapshot={
          categoryId:'private-tours',destinationId:input.destinationId,productTier:product.product_tier,
          packageTier:configuration.packages?.find(p=>p.id===packageId)?.packageTier??null,
          pricingUnit:estimate.unit,unitAmount:estimate.baseUnitAmount??null,
          productId,actualTier:configuration.packages?.find(p=>p.id===packageId)?.packageTier??product.product_tier,productCode:product.product_code,slug,revision:product.revision,name:{ko:product.name_ko,vi:product.name_vi},
          adults,childAges,departureDate,packageId,surchargeIds,
          package: configuration.packages?.filter(item=>item.id===packageId)
            .map(item=>({id:item.id,name:{ko:item.nameKo,vi:item.nameVi}}))[0] ?? null,
          surcharges: (configuration.surcharges??[])
            .filter(item=>surchargeIds.includes(item.id)||estimate.breakdown.appliedSurchargeIds.includes(item.id))
            .map(item=>({id:item.id,name:{ko:item.nameKo,vi:item.nameVi}})),
          currency:estimate.currency,total:estimate.total,mode:estimate.mode,
          quoteReason:estimate.total===null
            ? (estimate.partySize>Math.min(configuration.maxGuests??1000,1000) ? 'large-group' : 'quote-only') : null,
        };
      } catch (error) {
        if (!(error instanceof ApiError)) throw error;
        throw new ApiError(422,'VALIDATION_FAILED',[{path:'privateTour',code:error.code}]);
      }
    }
    const tripSnapshot = input.myTrip ? await snapshotMyTrip(db, input.myTrip, input.destinationId, now, ['catalog-pdp','golf-pdp','daily-tour-pdp','honeymoon-pdp'].includes(entry.source)?entry.route:undefined,entry.locale) : null;
    let row: ReceiptRow | undefined;
    for (let i = 0; i < 3 && !row; i += 1) {
      const result = await db.query<ReceiptRow>(`
        INSERT INTO superez_leads.leads
          (id, public_reference, schema_version, locale, destination_id, source, entry_route,
           departure_status, departure_date, duration_status, duration_days, adults, children, itinerary_id, preferences)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
        ON CONFLICT ON CONSTRAINT leads_reference_unique DO NOTHING
        RETURNING public_reference AS reference, received_at
      `, [id, publicReference(), input.schemaVersion, entry.locale, input.destinationId, entry.source, entry.route,
        trip.departure.status, trip.departure.date, trip.duration.status, trip.duration.days,
        trip.guests.adults, trip.guests.children, trip.itineraryId,
        JSON.stringify({ ...trip.preferences, ...quoteAges(trip.specialRequests,trip.guests.children), ...(tourSnapshot && { privateTour: tourSnapshot }),
          ...(tripSnapshot && { myTrip: tripSnapshot }) })]);
      row = result.rows[0];
    }
    if (!row) throw new Error('Reference allocation failed');
    if (customerId) {
      const linked=await db.query(`INSERT INTO superez_customer.consultations(lead_id,customer_id)
        SELECT $1,id FROM superez_customer.accounts WHERE id=$2 AND status='active'`,[id,customerId]);
      if(!linked.rowCount)throw new ApiError(403,'ACCOUNT_UNAVAILABLE');
    }
    await db.query('INSERT INTO superez_leads.lead_private (lead_id,customer_name,contact_method,contact_value,special_requests) VALUES ($1,$2,$3,$4,$5)',
      [id, traveler.name, traveler.contact.method, traveler.contact.value, trip.specialRequests]);
    await db.query('INSERT INTO superez_leads.consent_receipts (lead_id,policy_version,accepted,accepted_at,locale) VALUES ($1,$2,true,$3,$4)',
      [id, input.privacy.policyVersion, row.received_at, entry.locale]);
    await db.query('INSERT INTO superez_leads.lead_idempotency (scope,attempt_key,payload_digest,lead_id) VALUES ($1,$2,$3,$4)',
      [scope, attempt, digest, id]);
    await db.query("INSERT INTO superez_leads.lead_activity (lead_id,event_type,to_status) VALUES ($1,'lead.created','NEW')", [id]);
    await db.query("INSERT INTO superez_leads.notification_outbox (lead_id,event_type,event_version,event_key) VALUES ($1,'lead.created.v1',1,$2)",
      [id, `lead.created.v1:${id}`]);
    return { kind: 'created', receipt: receipt(row) } as const;
  });
}

// The consultation form writes this localized, first-line age list. Never copy free text.
function quoteAges(notes:string|null|undefined,count:number){
 const header=/^(?:Tuổi trẻ em|아동 나이): (\d{1,2}(?:, \d{1,2})*)$/.exec(notes?.split(/\r?\n/,1)[0]||'');
 const ages=header?.[1].split(', ').map(Number);
 return ages&&ages.length===count&&ages.every(x=>x<=17)?{quoteAges:ages}:{};
}
