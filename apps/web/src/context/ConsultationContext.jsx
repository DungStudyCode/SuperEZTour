import { draftKey } from '../services/consultationResume';
import { getVerifiedCustomerContact } from '../features/customer-account/customerApi';
import React, { createContext, useContext, useState, useCallback, useMemo, useRef } from 'react';
import { isValidCalendarDate } from '@superez/contracts';
import { VIETNAM_DESTINATIONS, TRAVEL_THEMES, SIGNATURE_JOURNEYS } from '../data/vietnamDestinations';
import { useLanguage } from './LanguageContext';
import { buildConsultationPayload, quickSeed, resumeQuickDraft, resolveCanonicalDestinationId } from '../components/common/QuoteModal/consultationModel';
import { createConsultationAttempts } from '../services/consultationAttempts';
import { syntheticPolicy } from '../services/consultationIntake';

/**
 * Super EZ Tour — Unified Consultation System
 * Single Source of Truth for all consultation entry points.
 * Manages consultation draft lifecycle:
 * - OPEN_NEW_CONSULTATION: Start clean session with specific source context
 * - OPEN_EXPERIENCE_DRAWER: Open theme discovery drawer with clean theme draft
 * - UPDATE_CONSULTATION: Update draft fields in-flight
 * - CONTINUE_FROM_DRAWER: Seamlessly carry theme & customizations into QuoteModal
 * - CLOSE_CONSULTATION: Dismiss modal/drawer cleanly without stale state leakage
 * - QUICK_DRAFT: Resume or discard a destination-scoped draft in memory
 */

const ConsultationContext = createContext(null);

export { resolveCanonicalDestinationId };

/**
 * Creates a blank, pristine consultation draft.
 */
const createInitialDraft = (isKorean = false) => ({
  sessionId: '',
  source: 'direct', // 'travel-theme' | 'signature-journey' | 'destination-card' | 'hero' | 'navbar' | 'floating' | 'quick-quote' | 'direct'
  
  // Selection Context
  themeId: null,
  themeTitle: '',
  themeCategory: '',
  destinationId: '',
  destinationName: '',
  journeyId: null,
  journeyTitle: '',
  
  // Customization Options
  duration: '4d3n',
  customDuration: '',
  travelers: '2',
  departureDate: '',
  
  // Customer Contact Details
  customerName: '',
  contactMethod: 'phone', // 'phone' | 'kakao' | 'zalo'
  countryCode: isKorean ? '+82' : '+84',
  phone: '',
  kakaoId: '',
  zaloAccount: '',
  
  // User Notes (Strictly user-typed content only)
  specialRequests: '',
  consent: false,
});

export const ConsultationProvider = ({ children }) => {
  const { isKorean, currency } = useLanguage();

  // Consultation UI status
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeTheme, setActiveTheme] = useState(null);

  // Single Source of Truth: The current consultation draft
  const [draft, setDraft] = useState(() => createInitialDraft(isKorean));
  const [quickDrafts, setQuickDrafts] = useState({});
  const [quickId, setQuickId] = useState(null);
  const [quickEntry, setQuickEntry] = useState(null);
  const [submissions, setSubmissions] = useState({});
  const [attempts] = useState(() => createConsultationAttempts({
    publish: (id, submission) => setSubmissions((previous) => ({ ...previous, [id]: submission })),
    accepted: (id, draftId) => setQuickDrafts((previous) => {
      if (previous[id]?.requestId !== draftId) return previous;
      const next = { ...previous };
      delete next[id];
      return next;
    }),
  }));
  const productDestination = useRef(null);
  const triggerRef = useRef(null);

  const startQuick = useCallback((legacy, options = {}) => {
    const account=getVerifiedCustomerContact();
    if(!legacy.destinationId){
      let saved;
      try { saved=JSON.parse(sessionStorage.getItem(draftKey(location.pathname,account?.id))||'null'); } catch { /* private browsing */ }
      legacy={...legacy,destinationId:resolveCanonicalDestinationId(saved?.destinationId)||'phu-quoc'};
    }
    const id = options.page ? 'page:consultation' : options.dailyTourSnapshot||options.golfSnapshot ? 'service:'+window.location.pathname : options.tripRequest ? 'trip:'+options.tripRequest.tripId : options.catalogProductId ? 'catalog:'+options.catalogProductId : options.honeymoonSnapshot ? 'honeymoon:'+options.honeymoonSnapshot.items[0].productId : options.privateTour ? `tour:${options.privateTour.productId}:${legacy.source}` : legacy.destinationId;
    if (!id) {
      setQuickId(null);
      setQuickEntry(null);
      return;
    }
    const rawRoute = window.location.pathname;
    const normalizedRoute =
      options.privateTour &&
      legacy.source === 'private-tour-trip-builder' &&
      rawRoute.endsWith('/itinerary')
        ? rawRoute.replace(/\/itinerary$/, '')
        : rawRoute;
    const seed = quickSeed({ ...legacy, route: normalizedRoute }, options);
    seed.accountId=account?.id;
    if(options.productName)seed.productName=options.productName;
    seed.name=account?.name||'';
    seed.email=account?.email||'';
    seed.phone=account?.phone||'';
    const channels=syntheticPolicy(seed,{...seed.entry,destinationId:seed.destinationId})?.verified;
    seed.method=channels&&!channels.kakao?(channels.phone?'phone':'email'):seed.email?'email':seed.phone?'phone':'kakao';
    if(options.tripRequest){
      seed.editService=options.editService;
      seed.tripRequest=options.tripRequest;
      seed.fullTrip=options.tripRequest;
      const items=options.tripRequest.items;
      if(items.length){
        try{
          const restored=JSON.parse(sessionStorage.getItem('sez.consult.items:'+options.tripRequest.tripId)||'null');
          const chosen=items.filter(item=>!restored?.excluded?.includes(item.itemId));
          if(chosen.length&&chosen.length!==items.length){
            const destinationIds=[...new Set(chosen.map(x=>x.destinationId))];
            seed.destinationId=destinationIds[0];
            seed.tripRequest={...options.tripRequest,destinationIds,items:chosen};
          }
        }catch{/* optional storage */}
      }
      seed.tripNames=options.tripNames;
      seed.entry.source='my-trip';
    }
    if(!options.tripRequest&&!options.catalogSnapshot&&!options.privateTour&&!options.honeymoonSnapshot&&!options.golfSnapshot&&!options.dailyTourSnapshot){
      try {
        const saved=JSON.parse(sessionStorage.getItem(draftKey(rawRoute,account?.id))||'null');
        if(saved?.destinationId===seed.destinationId&&!options.itinerary&&!options.tripSnapshot){
          if(Number.isInteger(saved.guests?.adults)&&Number.isInteger(saved.guests?.children))seed.guests=saved.guests;
          if(isValidCalendarDate(saved.departure?.date))seed.departure=saved.departure;
          if(Number.isInteger(saved.duration?.days))seed.duration=saved.duration;
          const pref=saved.preferences;
          if(Array.isArray(pref?.interests))seed.preferences.interests=pref.interests.filter(x=>['rest','discover','family','honeymoon','food','photo'].includes(x));
          if(Array.isArray(pref?.services))seed.preferences.services=pref.services.filter(x=>typeof x==='string');
          if(Number.isSafeInteger(pref?.budget?.maximum)&&['KRW','VND'].includes(pref.budget.currency))seed.preferences.budget=pref.budget;
        }
      } catch { /* storage is optional */ }
    }
    setQuickEntry({ destinationId: legacy.destinationId, ...seed.entry,
      ...(options.tripRequest || options.golfSnapshot || options.dailyTourSnapshot || options.privateTour || options.honeymoonSnapshot || options.catalogSnapshot ? { tourOptions: options } : {}) });
    if (attempts.canEdit(id)) {
      // A fresh product selection supersedes only a definitively rejected validation.
      attempts.clearValidation(id);
      setQuickDrafts((previous) => ({ ...previous, [id]: options.tripRequest || options.catalogProductId || options.privateTour || options.golfSnapshot || options.dailyTourSnapshot || options.honeymoonSnapshot ? seed : resumeQuickDraft(previous[id]?.accountId===seed.accountId?previous[id]:null, seed, options) }));
    }
    setQuickId(id);
  }, [attempts]);

  const editQuick = useCallback((key, value) => {
    if (!attempts.canEdit(quickId)) return;
    setQuickDrafts((previous) => {
      const current = previous[quickId];
      if (!current) return previous;
      return { ...previous, [quickId]: { ...current, [key]: value, edited: { ...current.edited, [key]: true } } };
    });
  }, [quickId, attempts]);

  const resolveQuickConflict = useCallback((apply) => {
    if (!attempts.canEdit(quickId)) return;
    setQuickDrafts((previous) => {
      const current = previous[quickId];
      if (!current?.pending) return previous;
      return { ...previous, [quickId]: { ...current, ...(apply ? current.pending : {}), pending: null } };
    });
  }, [quickId, attempts]);

  const discardQuick = useCallback(() => {
    if (!attempts.reset(quickId)) return;
    setQuickDrafts(({ [quickId]: discarded, ...remaining }) => remaining);
    setModalOpen(false);
  }, [quickId, attempts]);

  const newQuickInquiry = useCallback(() => {
    if (!quickEntry || quickEntry.route !== window.location.pathname || !attempts.reset(quickId)) return;
    const { tourOptions, ...entry } = quickEntry;
    const seed = quickSeed({ ...draft, ...entry, specialRequests: '', sessionId: crypto.randomUUID() }, tourOptions);
    if(seed.quoteChannel)seed.method='email';
    setQuickDrafts((previous) => ({ ...previous, [quickId]: seed }));
  }, [quickId, quickEntry, draft, attempts]);

  const quickDraft = quickDrafts[quickId];
  const submission = submissions[quickId];
  const quickPolicy = syntheticPolicy(quickDraft, quickEntry);
  const showQuickReceipt = submission?.state === 'success' && quickEntry?.route === window.location.pathname && !!syntheticPolicy({
    catalogSnapshot:quickEntry.tourOptions?.catalogSnapshot, catalogProductId:quickEntry.tourOptions?.catalogProductId,
    destinationId: quickEntry.destinationId, entry: quickEntry, privateTour: quickEntry.tourOptions?.privateTour, honeymoonSnapshot:quickEntry.tourOptions?.honeymoonSnapshot,
  }, quickEntry);
  const canSendHere = !!quickPolicy && (quickEntry.route === window.location.pathname || quickEntry.route+'/itinerary'===window.location.pathname);

  const submitQuick = useCallback((locale) => {
    const customerId = getVerifiedCustomerContact()?.id;
    if (!customerId || quickDraft?.accountId !== customerId || !canSendHere || !attempts.canEdit(quickId) || quickDraft.pending) return { status: 'unavailable' };
    const result = buildConsultationPayload(quickDraft, { config: quickPolicy, locale });
    if (result.status === 'valid') {
      attempts.submit(quickId, result.payload, customerId,quickDraft.quoteChannel,currency);
      return { status: 'pending' };
    }
    return result;
  }, [canSendHere, attempts, quickId, quickDraft, quickPolicy, currency]);

  const retryQuick = useCallback(() => {
    if (canSendHere && quickDraft?.accountId && quickDraft.accountId === getVerifiedCustomerContact()?.id) attempts.retry(quickId);
  }, [attempts, canSendHere, quickId, quickDraft]);

  /**
   * Helper to derive destination display name from ID
   */
  const getDestinationName = useCallback((destId) => {
    if (!destId) return '';
    const dest = VIETNAM_DESTINATIONS.find((d) => d.id === destId);
    if (!dest) return destId;
    return isKorean ? dest.nameKr : (dest.nameVi || dest.name);
  }, [isKorean]);

  /**
   * A. OPEN_NEW_CONSULTATION
   * Starts a brand new consultation session with guaranteed clean data.
   * Completely clears previous session's destination, theme, notes, etc.
   */
  const openNewConsultation = useCallback((rawOptions = {}) => {
    if (rawOptions?.tripRequest || rawOptions?.source === 'my-trip') rawOptions = {source:'navbar'};
    // Generate new unique session ID
    const newSessionId = `CS-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
    
    // Guard against React SyntheticEvent or native DOM events
    const isEvent = rawOptions && typeof rawOptions === 'object' && ('nativeEvent' in rawOptions || '_reactName' in rawOptions || 'preventDefault' in rawOptions);
    const options = isEvent ? { source: 'navbar' } : (rawOptions || {});

    // Determine source
    let source = 'direct';
    let destId = '';
    let themeId = null;
    let themeTitle = '';
    let themeCategory = '';
    let journeyId = null;
    let journeyTitle = '';
    let duration = '4d3n';
    let travelers = '2';
    let departureDate = '';
    let contactMethod = 'phone';
    let specialRequests = '';

    if (typeof options === 'string') {
      if (options === 'kakao') {
        contactMethod = 'kakao';
        source = 'floating';
      } else {
        destId = resolveCanonicalDestinationId(options);
        source = 'destination-card';
      }
    } else if (typeof options === 'object' && options !== null) {
      source = options.source || (options.themeId ? 'travel-theme' : options.tourId || options.journeyId ? 'signature-journey' : options.destinationId ? 'destination-card' : 'direct');
      
      // Destination
      destId = resolveCanonicalDestinationId(options.destinationId || options.destinationSlug || options.destination || options.id);
      
      // Theme
      if (options.themeId) {
        themeId = options.themeId;
        const themeObj = TRAVEL_THEMES.find((t) => t.id === themeId);
        if (themeObj) {
          themeTitle = isKorean ? themeObj.titleKr : themeObj.titleVi;
          themeCategory = themeObj.categoryEn || '';
          if (!destId && themeObj.suggestedDestinationIds?.length) {
            destId = themeObj.suggestedDestinationIds[0];
          }
        } else {
          themeTitle = options.themeTitle || '';
        }
      }

      // Journey
      if (options.tourId || options.journeyId) {
        journeyId = options.tourId || options.journeyId;
        const journeyObj = SIGNATURE_JOURNEYS.find((j) => j.id === journeyId);
        if (journeyObj) {
          journeyTitle = isKorean ? (journeyObj.titleKr || journeyObj.title) : (journeyObj.titleVi || journeyObj.title);
          if (!destId && journeyObj.destinationSlug) {
            destId = resolveCanonicalDestinationId(journeyObj.destinationSlug);
          }
          if (journeyObj.durationKey) {
            duration = journeyObj.durationKey;
          }
        } else {
          journeyTitle = options.tourTitle || options.journeyTitle || '';
        }
      }

      if (options.duration) duration = options.duration;
      if (options.travelers || options.groupSize) travelers = options.travelers || options.groupSize;
      if (typeof options.departureDate === 'string' && isValidCalendarDate(options.departureDate)) {
        departureDate = options.departureDate;
      }
      if (options.contactMethod) contactMethod = options.contactMethod;
      if (options.specialRequests) specialRequests = options.specialRequests;
    }

    const verified = getVerifiedCustomerContact();
    const phone = verified?.phone?.replace(/[\s().-]/g,"") ?? "";
    const countryCode = phone.startsWith("+82") ? "+82" : phone.startsWith("+84") ? "+84" : isKorean ? "+82" : "+84";
    const newDraft = {
      sessionId: newSessionId,
      source,
      themeId,
      themeTitle,
      themeCategory,
      destinationId: destId,
      destinationName: getDestinationName(destId),
      journeyId,
      journeyTitle,
      ...(options?.catalogSummary ? {catalogSummary:options.catalogSummary} : {}),
      ...(options?.golfSnapshot ? {golfSnapshot:options.golfSnapshot} : {}),
      ...(options?.dailyTourSnapshot ? {dailyTourSnapshot:options.dailyTourSnapshot} : {}),
      duration,
      customDuration: '',
      travelers,
      departureDate,
      customerName: verified?.name || '',
      contactMethod,
      countryCode,
      phone: phone.startsWith(countryCode) ? phone.slice(countryCode.length) : phone.startsWith('+') ? '' : phone,
      kakaoId: '',
      zaloAccount: '',
      specialRequests,
      consent: false,
    };

    triggerRef.current = document.activeElement;
    startQuick(newDraft, options);
    setDraft(newDraft);
    setActiveTheme(null);
    setDrawerOpen(false);
    setModalOpen(!options.page);
  }, [isKorean, getDestinationName, startQuick]);

  /**
   * B. OPEN_EXPERIENCE_DRAWER
   * Opens the Experience Detail Drawer for a specific travel theme.
   * Initializes clean draft for that theme.
   */
  const openExperienceDrawer = useCallback((theme) => {
    if (!theme) return;

    const newSessionId = `CS-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
    const themeTitle = isKorean ? theme.titleKr : theme.titleVi;
    const defaultDest = theme.suggestedDestinationIds?.[0] || '';

    const newDraft = {
      sessionId: newSessionId,
      source: 'travel-theme',
      themeId: theme.id,
      themeTitle,
      themeCategory: theme.categoryEn || 'EXCLUSIVE STYLE',
      destinationId: defaultDest,
      destinationName: getDestinationName(defaultDest),
      journeyId: null,
      journeyTitle: '',
      duration: '4d3n',
      customDuration: '',
      travelers: '3-5',
      departureDate: '',
      customerName: '',
      contactMethod: 'phone',
      countryCode: isKorean ? '+82' : '+84',
      phone: '',
      kakaoId: '',
      zaloAccount: '',
      specialRequests: '',
      consent: false,
    };

    setDraft(newDraft);
    setActiveTheme(theme);
    setModalOpen(false);
    setDrawerOpen(true);
  }, [isKorean, getDestinationName]);

  /**
   * C. UPDATE_CONSULTATION
   * Updates partial fields in the active consultation draft.
   */
  const updateConsultation = useCallback((updates) => {
    setDraft((prev) => {
      const next = { ...prev, ...updates };
      // If destinationId was updated, also sync destinationName
      if (updates.destinationId !== undefined) {
        next.destinationName = getDestinationName(updates.destinationId);
      }
      return next;
    });
  }, [getDestinationName]);

  /**
   * D. CONTINUE_FROM_DRAWER
   * User finished exploring in ExperienceDrawer and clicks "Yêu cầu thiết kế hành trình riêng".
   * Carries all selected options directly into QuoteModal under the same session.
   * Completely avoids race condition or state reset.
   */
  const continueFromDrawer = useCallback((customizations = {}) => {
    if (!modalOpen) triggerRef.current = document.activeElement;
    const destId = resolveCanonicalDestinationId(customizations.destinationId || draft.destinationId);
    const nextDraft = {
      ...draft,
      destinationId: destId,
      destinationName: getDestinationName(destId),
      duration: customizations.duration || draft.duration,
      travelers: customizations.travelers || customizations.groupSize || draft.travelers,
      specialRequests: customizations.specialRequests ?? draft.specialRequests,
    };
    setDraft(nextDraft);
    startQuick(nextDraft, { duration: nextDraft.duration });

    // Close drawer and immediately open QuoteModal
    setDrawerOpen(false);
    setModalOpen(true);
  }, [draft, getDestinationName, startQuick, modalOpen]);

  /**
   * E. CLOSE_CONSULTATION
   * Closes either the Modal or Drawer cleanly.
   */
  const closeConsultation = useCallback(() => {
    setModalOpen(false);
    setDrawerOpen(false);
  }, []);

  const closeDrawerOnly = useCallback(() => {
    setDrawerOpen(false);
  }, []);

  const value = useMemo(() => ({
    // State
    consultationOptions: quickEntry?.tourOptions,
    pageActive: quickId === 'page:consultation',
    draft,
    modalOpen,
    drawerOpen,
    activeTheme,
    quickDraft,
    quickPolicy,
    submission,
    showQuickReceipt,
    submitQuick,
    retryQuick,
    newQuickInquiry,
    editQuick,
    resolveQuickConflict,
    discardQuick,
    triggerRef,
    productDestination,
    
    // Actions
    openNewConsultation,
    openExperienceDrawer,
    updateConsultation,
    continueFromDrawer,
    closeConsultation,
    closeDrawerOnly,
  }), [
    quickId,
    draft,
    modalOpen,
    drawerOpen,
    activeTheme,
    quickDraft,
    quickPolicy,
    submission,
    showQuickReceipt,
    submitQuick,
    retryQuick,
    newQuickInquiry,
    editQuick,
    resolveQuickConflict,
    discardQuick,
    openNewConsultation,
    openExperienceDrawer,
    updateConsultation,
    continueFromDrawer,
    closeConsultation,
    closeDrawerOnly,
  ]);

  return (
    <ConsultationContext.Provider value={value}>
      {children}
    </ConsultationContext.Provider>
  );
};

export const useConsultation = () => {
  const context = useContext(ConsultationContext);
  if (!context) {
    throw new Error('useConsultation must be used within a ConsultationProvider');
  }
  return context;
};

