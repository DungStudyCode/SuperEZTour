function selectedTier(product,selection){
  const key=selection?.stayId??selection?.packageId;
  return product.packageTiers?.find(x=>x.key===key)?.tier??product.productTier;
}
import { tripMoney, tripUnits, marketPrice } from '@superez/contracts/marketplace';
import { catalogPaths, readCatalog } from '../../pages/Marketplace/catalogClient';
import { mediaUrl } from '../../pages/Marketplace/marketplaceData';
import { normalizeConfiguration } from '@superez/contracts/my-trip';
import {dailyEstimate} from '../commerce/product-detail/daily-tour/dailyTourModel';

function extractCoverUrl(product) {
  return mediaUrl(product?.cover?.url || product?.media?.[0]?.url) || null;
}

export async function checkProduct(slug, productId, destinationId, signal) {
  const product = await readCatalog(catalogPaths.detail(slug), signal);
  if (
    product.id !== productId ||
    !Number.isInteger(product.revision) ||
    product.illustrative ||
    !['open', 'inquiry'].includes(product.salesStatus) ||
    !product.destinationIds?.includes(destinationId)
  ) {
    throw Object.assign(new Error('Product unavailable'), { status: 422 });
  }
  return product;
}

export function createItem(product, destinationId, configuration = { kind: product.categoryId }) {
  const normalized = normalizeConfiguration(product.categoryId, configuration);
  if (!normalized) throw new Error('Invalid service selection');
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    productId: product.id,
    categoryId: product.categoryId,
    destinationId,
    configuration: normalized,
    quantity: 1,
    observedProductRevision: product.revision,
    displaySnapshot: {
      slug: product.slug,
      productCode: product.productCode,productTier:selectedTier(product,normalized),
      name: product.name,
      coverUrl: extractCoverUrl(product),
    },
    createdAt: now,
    updatedAt: now,
  };
}

export async function refreshItem(item, signal, currency) {
  try {
    const product = await checkProduct(
      item.displaySnapshot.slug,
      item.productId,
      item.destinationId,
      signal
    );
    const result = await evaluateItem(item, signal, currency, product);
    return product.productCode ? {...result, productTier:selectedTier(product,item.configuration),productCode: product.productCode} : result;
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    return { state: [404, 422].includes(error.status) ? 'UNAVAILABLE' : 'UNVERIFIED' };
  }
}

async function evaluateItem(item, signal, currency, product) {
    const coverUrl = extractCoverUrl(product);
    if (product.categoryId !== item.categoryId || product.revision !== item.observedProductRevision) {
      return {
        state: 'NEEDS_REVIEW',
        revision: product.categoryId === item.categoryId ? product.revision : null,
        coverUrl,
      };
    }
    const normalized = normalizeConfiguration(item.categoryId, item.configuration);
    if (!normalized) return { state: 'NEEDS_REVIEW', coverUrl };
    if(product.honeymoon){
      const h=product.honeymoon;
      const stay=h.stays.find(x=>x.key===normalized.stayId),occasion=h.occasions.find(x=>x.key===normalized.occasionId);
      if(!stay||!occasion||normalized.adults!==2||normalized.childAges.length||normalized.coupleNotes?.length>h.maxLength)return {state:'NEEDS_REVIEW',coverUrl};
      const breakdown=h.marketPrices?.[currency]?await honeymoonEstimate(product,normalized,currency,signal):null;
      const amount=breakdown?.total;
      return {state:amount?'VALID':'QUOTE_REQUIRED',coverUrl,breakdown,stay:stay.label,occasion:occasion.label,
        ...(amount&&{money:{amount,currency},pricingRevision:product.revision})};
    }
    if(product.dailyTour){
      if(!normalized.serviceDate||!normalized.tierCounts)return {state:'INCOMPLETE',coverUrl};
      const switched=currency&&currency!==normalized.currency;
      const result=await dailyEstimate(product,switched?{...normalized,currency}:normalized,signal);
      if(!switched&&normalized.estimateToken&&result.token!==normalized.estimateToken)return {state:'NEEDS_REVIEW',coverUrl};
      return {state:result.total==null?'QUOTE_REQUIRED':'VALID',money:result.total==null?null:{amount:result.total,currency:result.currency},
        dailyEstimate:result,pricingRevision:product.revision,coverUrl};
    }
    if (item.categoryId==='golf' && product.golf) {
      const {packageId,players,serviceDate,preferredTimeWindow}=normalized;
      if(!serviceDate||!preferredTimeWindow||!players||!packageId)return {state:'INCOMPLETE',coverUrl};
      const selected=product.golf.packages.find(p=>p.key===packageId);
      if(!selected)return {state:'NEEDS_REVIEW',coverUrl};
      const result=await readCatalog(catalogPaths.golfEstimate(product.slug,packageId,players,currency),signal);
      if(result.pricingRevision!==product.revision)return {state:'NEEDS_REVIEW',coverUrl};
      return {state:'VALID',money:{amount:result.amount,currency:result.currency},pricingRevision:product.revision,packageTitle:selected.title,coverUrl};
    }
    if (item.categoryId !== 'private-tours') {
      let money = tripMoney(product, item);
      if(money&&currency&&['cruises','attraction-tickets'].includes(item.categoryId)){
        const result=await readCatalog(catalogPaths.detail(product.slug)+'/estimate?'+new URLSearchParams({currency,units:tripUnits(item)}),signal);
        if(result.pricingRevision!==product.revision)return {state:'NEEDS_REVIEW',coverUrl};
        money={amount:result.amount,currency:result.currency};
      }
      return money ? {state:'VALID',money,pricingRevision:product.revision,coverUrl}
        : {state:'QUOTE_REQUIRED',reference:marketPrice(product),coverUrl};
    }
    const reference = marketPrice(product);
    const { departureDate, adults, childAges, packageId, surchargeIds, largeGroup } =
      item.configuration;
    if (!departureDate || !Number.isInteger(adults) || !Array.isArray(childAges)) {
      return { state: 'INCOMPLETE', coverUrl };
    }
    const response = await fetch(
      '/api/v1/catalog/products/' + encodeURIComponent(product.slug) + '/pricing/estimate' + (currency ? '?currency='+currency : ''),
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal,
        body: JSON.stringify({ departureDate, adults, childAges, packageId, surchargeIds }),
      }
    );
    if (response.status === 422 && largeGroup) {
      const config = await readCatalog(catalogPaths.detail(product.slug) + '/pricing', signal);
      if (
        adults + childAges.length > Math.min(config.maxGuests ?? 1000, 1000) &&
        (!packageId || config.packages.some((option) => option.id === packageId)) &&
        surchargeIds.every((id) =>
          config.surcharges.some((option) => option.id === id && option.selectable)
        )
      ) {
        return { state: 'QUOTE_REQUIRED', reference, coverUrl };
      }
    }
    if (!response.ok) {
      return {
        state: response.status === 409 || response.status === 422 ? 'NEEDS_REVIEW' : 'UNVERIFIED',
        coverUrl,
      };
    }
    const data = await response.json();
    if (data.total == null) return { state: 'QUOTE_REQUIRED', reference, coverUrl };
    if (
      !Number.isFinite(data.total) ||
      data.total <= 0 ||
      !['KRW', 'VND', 'USD'].includes(data.currency) ||
      (data.currency !== 'USD' && !Number.isSafeInteger(data.total)) ||
      !Number.isInteger(data.revision)
    ) {
      return { state: 'UNVERIFIED', coverUrl };
    }
    return {
      state: 'VALID',
      money: { amount: data.total, currency: data.currency,units:data.unit==="person"?adults:1 },
      pricingRevision: data.revision,
      coverUrl,
    };

}

export async function honeymoonEstimate(product,selection,currency,signal){
  const {stayId,serviceDate,upgradeIds}=selection;
  const response=await fetch('/api/v1/catalog/products/'+encodeURIComponent(product.slug)+'/honeymoon-estimate',{
    method:'POST',headers:{'Content-Type':'application/json'},signal,
    body:JSON.stringify({revision:product.revision,configuration:{stayId,serviceDate,upgradeIds,currency}})
  });
  if(!response.ok)throw new Error('Estimate unavailable');
  return response.json();
}
