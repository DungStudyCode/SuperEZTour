import {TierPicker} from '../TierPicker';
import {useNewProductBackup,ProductEditorHeader,ProductEditorNavigation} from '../ProductEditorLayout';
import {useLocation as useGridLocation} from 'react-router-dom';
import {WebsiteChannels,WebsiteChecks} from '../WebsiteControls';
import {MediaScope} from '../media/mediaQuery';
import { MixedMediaOrder, mixedMediaItems, replaceKindOrder } from '../media/MixedMediaOrder';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  BedDouble,
  Building2,
  CircleDollarSign,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  Image as ImageIcon,
  Info,
  MapPin,
  Plus,
  Save,
  Sparkles,
  Star,
  Trash2,
  Truck,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AdminError } from '../../../api/client';
import { useLocale } from '../../../app/locale';
import { useSession } from '../../../app/session';
import { ErrorMessage, Modal } from '../../../ui/components';
import { adminMediaUrl } from '../MediaLibrary';
import { ProductContentEditor } from '../content/ProductContentEditor';
import { AccommodationMediaWorkspace } from './AccommodationMediaWorkspace';
import type { MediaAsset, MediaImageItem, MediaVideoItem, VideoInputFields } from '../media/types';
import {DuplicateTourDialog} from '../DuplicateTourDialog';
import type { CatalogContent, CatalogDraft } from '../drafts';
import sharedCss from '../products.module.css';
import css from './AccommodationWorkspace.module.css';
import {
  INITIAL_EXTENDED_STATE,
  PoliciesFaqModule,
  SupplierModule,
  WebsiteModule,
} from './AccommodationModules';
import type { AccommodationExtendedState, AccommodationNearbyPlaceDraft, NearbyPlaceCategory, NearbyTravelMode } from './AccommodationModules';
import { AccommodationRoomsManager } from './AccommodationRoomsManager';
import { INITIAL_DEMO_ROOMS } from './roomManagerModel';
import type { RoomTypeItem } from './roomManagerModel';
import { AccommodationPricingWorkspace } from './pricing/AccommodationPricingWorkspace';
import {
  createInitialPricingRules,
  createInitialRatePlans,
  INITIAL_SURCHARGES,
} from './pricing/pricingModel';
import type { PricingRule, RatePlan, SurchargeRule } from './pricing/pricingModel';
import { AccommodationAmenitiesWorkspace } from './amenities/AccommodationAmenitiesWorkspace';

type ModuleId = 'info' | 'media' | 'rooms' | 'rates' | 'amenities' | 'policies' | 'supplier' | 'website';

const DESTINATIONS: [string, string, string][] = [
  ['ha-noi', 'Hà Nội', '하노이'],
  ['da-nang', 'Đà Nẵng', '다낭'],
  ['sa-pa', 'Sa Pa', '사파'],
  ['ha-long', 'Hạ Long', '하롱'],
  ['ninh-binh', 'Ninh Bình', '닌빈'],
  ['hue', 'Huế', '후에'],
  ['nha-trang', 'Nha Trang', '나트랑'],
  ['da-lat', 'Đà Lạt', '달랏'],
  ['ho-chi-minh', 'Hồ Chí Minh', '호찌민'],
  ['phu-quoc', 'Phú Quốc', '푸꾸옥'],
];

const PROPERTY_TYPES: [string, string, string][] = [
  ['resort', 'Resort', '리조트'],
  ['hotel', 'Khách sạn', '호텔'],
  ['villa', 'Villa', '풀빌라'],
  ['boutique', 'Boutique', '부티크'],
  ['homestay', 'Homestay', '홈스테이'],
  ['serviced-apartment', 'Căn hộ dịch vụ', '서비스드 레지던스'],
];

const STAR_OPTIONS: [string, string, string][] = [
  ['5', '5 sao', '5성급'],
  ['4', '4 sao', '4성급'],
  ['3', '3 sao', '3성급'],
  ['2', '2 sao', '2성급'],
  ['1', '1 sao', '1성급'],
];

const NEARBY_CATEGORY_OPTIONS: [NearbyPlaceCategory, string, string][] = [
  ['airport', 'Sân bay', '공항'],
  ['beach', 'Bãi biển', '해변'],
  ['landmark', 'Danh thắng / Địa danh', '명소 / 랜드마크'],
  ['dining', 'Ẩm thực', '다이닝'],
  ['shopping', 'Mua sắm', '쇼핑'],
  ['golf', 'Sân golf', '골프장'],
  ['transit', 'Giao thông / Ga', '교통'],
  ['other', 'Khác', '기타'],
];

export function AccommodationWorkspace({ existing }: { existing?: CatalogDraft }) {
  const { t, locale } = useLocale();
  const { api, state } = useSession();
  const navigate = useNavigate();
  const cache = useQueryClient();

 const gridLocation=useGridLocation();
  const [activeModule, setActiveModule] = useState<ModuleId>(gridLocation.state?.module??'info');
  const newBackup=useNewProductBackup('/products/accommodation');
  const [record, setRecord] = useState<CatalogDraft | undefined>(existing);

  // Core persisted Catalog fields
  const [fields, setFields] = useState(() => ({
    productTier:existing?.productTier,slug: existing?.slug ?? '',
    destination: existing?.destination ?? '',
    nameKo: existing?.nameKo ?? '',
    nameVi: existing?.nameVi ?? '',
    summaryKo: existing?.summaryKo ?? '',
    summaryVi: existing?.summaryVi ?? '',
    overviewKo: existing?.overviewKo ?? '',
    overviewVi: existing?.overviewVi ?? '',
  }));
  const [fieldsBaseline, setFieldsBaseline] = useState(() => JSON.stringify(fields));

  // Accommodation profile and room data are saved together with the draft.
  const [extended, setExtended] = useState<AccommodationExtendedState>(() => ({ ...INITIAL_EXTENDED_STATE, ...existing?.accommodation?.profile }));
  const [extendedBaseline, setExtendedBaseline] = useState(() => JSON.stringify(extended));

  const [rooms, setRooms] = useState<RoomTypeItem[]>(() => existing?.accommodation?.rooms ?? []);
  const [roomsBaseline, setRoomsBaseline] = useState(() => JSON.stringify(rooms));

  // ACC-A05 Interactive Pricing Prototype state (session-only; never written to real Catalog/DB)
  const pricingSeedRooms = rooms.length ? rooms : INITIAL_DEMO_ROOMS;
  const [ratePlans, setRatePlans] = useState<RatePlan[]>(() => createInitialRatePlans(pricingSeedRooms));
  const [pricingRules, setPricingRules] = useState<PricingRule[]>(() => createInitialPricingRules(createInitialRatePlans(pricingSeedRooms)));
  const [surcharges, setSurcharges] = useState<SurchargeRule[]>(() => structuredClone(INITIAL_SURCHARGES));
  const [selectedRateRoomId, setSelectedRateRoomId] = useState<string>('');

  const propertyAmenities = extended.propertyAmenities ?? [];

  // Content (highlights, included, excluded, policy, faq — persisted via Catalog API)
  const [content, setContent] = useState<CatalogContent[]>(() => existing?.content ?? []);
  const [contentBaseline, setContentBaseline] = useState(() => JSON.stringify(content));

  // Media (cover, gallery, videos — persisted via Catalog API)
  const [gallery, setGallery] = useState<MediaImageItem[]>(() => existing?.gallery ?? []);
  const [galleryBaseline, setGalleryBaseline] = useState<MediaImageItem[]>(() => existing?.gallery ?? []);
  const [videos, setVideos] = useState<MediaVideoItem[]>(() => existing?.videos ?? []);
  const [videosBaseline, setVideosBaseline] = useState<MediaVideoItem[]>(() => existing?.videos ?? []);
  const [albumOrder, setAlbumOrder] = useState<string[]>();
  const album = mixedMediaItems(albumOrder ?? record?.mediaOrder, gallery, videos);
  const albumChanged = albumOrder !== undefined;
  const reorderAlbum = (ids: string[]) => {
    const positions = new Map(ids.map((id, index) => [id, index]));
    const compare = (left: { id: string }, right: { id: string }) => positions.get(left.id)! - positions.get(right.id)!;
    setAlbumOrder(ids);
    setGallery([...gallery].sort(compare));
    setVideos([...videos].sort(compare));
  };
  const changeGallery = (next: MediaImageItem[]) => {
    setAlbumOrder(replaceKindOrder(album, 'image', next));
    setGallery(next);
  };
  const changeVideos = (next: MediaVideoItem[]) => {
    setAlbumOrder(replaceKindOrder(album, 'video', next));
    setVideos(next);
  };
  const [coverChoice, setCoverChoice] = useState<{ mediaId?: string; assetId?: string; url: string } | null | undefined>(undefined);
  const [mediaUploads, setMediaUploads] = useState(0);

  // Website placements (persisted via Catalog API)
  const [placements, setPlacements] = useState<string[]>(() => existing?.placements ?? ['marketplace','destination']);
  const [placementsBaseline, setPlacementsBaseline] = useState<string[]>(() => existing?.placements ?? ['marketplace','destination']);

  // UI state
  const [duplicating,setDuplicating]=useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [leaveConfirm, setLeaveConfirm] = useState(false);
  const [archiveConfirm, setArchiveConfirm] = useState(false);
  const [publishConfirm, setPublishConfirm] = useState<'publish' | 'unpublish' | null>(null);
  const pendingWrite = useRef(false);

  const contentDirty = contentBaseline !== JSON.stringify(content);
  const galleryDirty = JSON.stringify(gallery) !== JSON.stringify(galleryBaseline);
  const videosDirty = JSON.stringify(videos) !== JSON.stringify(videosBaseline);
  const placementDirty = JSON.stringify([...placements].sort()) !== JSON.stringify([...placementsBaseline].sort());
  const fieldsDirty = fieldsBaseline !== JSON.stringify(fields);
  const accommodationDirty = extendedBaseline !== JSON.stringify(extended) || roomsBaseline !== JSON.stringify(rooms);
  const dirty = accommodationDirty || fieldsDirty || contentDirty || albumChanged || galleryDirty || videosDirty || placementDirty || coverChoice !== undefined;

  const locked = busy || record?.publication === 'archived';
  const saveDisabled = locked || mediaUploads > 0 || (!dirty && Boolean(record));

  // Warn before browser unload when unsaved changes exist
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  const effectiveCover = coverChoice === undefined ? (record?.coverUrl ?? null) : (coverChoice?.url ?? null);
  const hasAttachedMedia = Boolean(
                effectiveCover ||
                gallery.length > 0 ||
                videos.length > 0 ||
                rooms.some(r => Boolean(r.coverUrl) || r.gallery.length > 0 || r.videos.length > 0),
              );
  const displayTitle = t(
    fields.nameVi.trim() || fields.nameKo.trim() || fields.slug.trim() || 'Cơ sở lưu trú mới',
    fields.nameKo.trim() || fields.nameVi.trim() || fields.slug.trim() || '새 숙소',
  );

  async function save(archiving = false,publishNow=false) {
    if (pendingWrite.current) return;
    if (!archiving && !fields.destination) {
      setError(new AdminError(422, 'VALIDATION_FAILED'));
      setActiveModule('info');
      return;
    }
    pendingWrite.current = true;
    setBusy(true);
    setError(null);
    setSavedNotice(false);
    try {
      const coreBody = {productTier:fields.productTier,
        ...(fields.slug.trim()?{slug:fields.slug.trim()}:{}),
        destination: fields.destination,
        nameKo: fields.nameKo.trim() || null,
        nameVi: fields.nameVi.trim() || null,
        summaryKo: fields.summaryKo.trim() || null,
        summaryVi: fields.summaryVi.trim() || null,
        overviewKo: fields.overviewKo.trim() || null,
        overviewVi: fields.overviewVi.trim() || null,
      };
      const sanitizedNearbyPlaces = (extended.nearbyPlaces ?? [])
        .filter(item => item.nameVi.trim() || item.nameKo.trim())
        .map((item, idx) => ({
          id: item.id.trim() || `nearby-${idx + 1}`,
          nameVi: item.nameVi.trim() || item.nameKo.trim(),
          nameKo: item.nameKo.trim() || item.nameVi.trim(),
          category: item.category || 'landmark',
          distanceKm: item.distanceKm != null && Number.isFinite(Number(item.distanceKm)) && Number(item.distanceKm) > 0 ? Number(item.distanceKm) : null,
          travelMinutes: item.travelMinutes != null && Number.isFinite(Number(item.travelMinutes)) && Number(item.travelMinutes) > 0 ? Math.round(Number(item.travelMinutes)) : null,
          travelMode: item.travelMode === 'drive' || item.travelMode === 'walk' ? item.travelMode : null,
          latitude: item.latitude?.trim() ?? '',
          longitude: item.longitude?.trim() ?? '',
        }));
      const accommodation = {
        profile: {
          ...extended,
          districtKo: (extended.districtKo ?? '').trim(),
          addressKo: (extended.addressKo ?? '').trim(),
          nearbyPlaces: sanitizedNearbyPlaces,
        },
        rooms: rooms.map(({ isDemo: _demo, ...room }) => {
          const serializeMedia = (item: MediaImageItem | MediaVideoItem) => {
            const replacement = 'replaceAssetId' in item ? item.replaceAssetId : undefined;
            const assetId = replacement ?? item.assetId ?? null;
            return {
              id: item.id, assetId, url: assetId ? '/api/v1/catalog/media/' + assetId : item.url,
              altVi: item.altVi.trim(), altKo: item.altKo.trim(),
              captionVi: ('captionVi' in item ? item.captionVi : null)?.trim() || null,
              captionKo: ('captionKo' in item ? item.captionKo : null)?.trim() || null
            };
          };
          const gallery = room.gallery.map(serializeMedia);
          const coverIndex = room.gallery.findIndex(item => room.coverMediaId ? item.id === room.coverMediaId : item.url === room.coverUrl);
          return {
            ...room, customCategory: room.customCategory ?? '', gallery,
            videos: room.videos.map(serializeMedia), coverMediaId: gallery[coverIndex]?.id ?? null, coverUrl: gallery[coverIndex]?.url ?? null
          };
        }),
      };
      const result = archiving && record
        ? await api.write<CatalogDraft>('/catalog/drafts/' + record.id + '/archive', 'catalog_draft', { revision: record.revision })
        : record
          ? await api.write<CatalogDraft>('/catalog/accommodation/drafts/' + record.id, 'catalog_draft', {
            ...coreBody,publishNow,
            revision: record.revision,
            ...(accommodationDirty ? { accommodation } : {}),
            ...(contentDirty ? { content } : {}),
            ...(coverChoice?.mediaId ? { coverMediaId: coverChoice.mediaId } : {}),
            ...(coverChoice?.assetId && !coverChoice.mediaId ? { coverAssetId: coverChoice.assetId } : {}),
            ...(coverChoice === null ? { clearCover: true } : {}),
            ...(albumChanged || galleryDirty || videosDirty || coverChoice !== undefined ? { mediaOrder: album.map(item => item.key) } : {}),
            ...(galleryDirty ? {
              galleryEdit: gallery.filter(i => !i.isPendingAttach).map(({ id, altKo, altVi, captionKo, captionVi, replaceAssetId }) => ({
                id, altKo, altVi,
                captionKo: captionKo?.trim() || null,
                captionVi: captionVi?.trim() || null,
                ...(replaceAssetId ? { replaceAssetId } : {}),
              })),
            } : {}),
            ...(gallery.some(i => i.isPendingAttach) ? {
              attachAssetIds: gallery.filter(i => i.isPendingAttach).map(i => i.assetId!),
            } : {}),
            ...(videosDirty ? {
              videoEdit: videos.filter(v => !v.isPendingAdd).map(({ id, altKo, altVi, url, assetId }) => ({
                id, altKo, altVi, ...(assetId ? { assetId } : { url }),
              })),
              addVideos: videos.filter(v => v.isPendingAdd).map(({ url, assetId, altVi, altKo }) => ({
                ...(assetId ? { assetId } : { url }), titleVi: altVi, titleKo: altKo,
              })),
            } : {}),
            ...(placementDirty ? { placements } : {}),
          }, { method: 'PATCH' })
          : await api.write<CatalogDraft>('/catalog/accommodation/drafts', 'catalog_draft', { ...coreBody, category: 'accommodation', accommodation, content,placements,publishNow });

      const nextFields = {productTier:result.data.productTier,
        slug: result.data.slug,
        destination: result.data.destination,
        nameKo: result.data.nameKo ?? '',
        nameVi: result.data.nameVi ?? '',
        summaryKo: result.data.summaryKo ?? '',
        summaryVi: result.data.summaryVi ?? '',
        overviewKo: result.data.overviewKo ?? '',
        overviewVi: result.data.overviewVi ?? '',
      };
      setRecord(result.data);
      const nextExtended = { ...INITIAL_EXTENDED_STATE, ...result.data.accommodation?.profile };
      const nextRooms = result.data.accommodation?.rooms ?? [];
      setExtended(nextExtended);
      setExtendedBaseline(JSON.stringify(nextExtended));
      setRooms(nextRooms);
      setRoomsBaseline(JSON.stringify(nextRooms));
      setFields(nextFields);
      setFieldsBaseline(JSON.stringify(nextFields));
      const nextContent = result.data.content ?? content;
      setContent(nextContent);
      setContentBaseline(JSON.stringify(nextContent));
      const nextGallery = result.data.gallery ?? [];
      setGallery(nextGallery);
      setGalleryBaseline(nextGallery);
      const nextVideos = result.data.videos ?? [];
      setVideos(nextVideos);
      setVideosBaseline(nextVideos);
      setCoverChoice(undefined);
      setAlbumOrder(undefined);
      setPlacements(result.data.placements ?? []);
      setPlacementsBaseline(result.data.placements ?? []);
      setSavedNotice(true);
      setArchiveConfirm(false);

      cache.setQueryData(['catalog-draft', state.kind === 'ready' ? state.identity.id : null, result.data.id], result.data);
      void cache.invalidateQueries({ queryKey: ['catalog-drafts'] });
      void cache.invalidateQueries({ queryKey: ['catalog-inventory'] });
      if (!record){newBackup.clear(); navigate('/products/accommodation/' + result.data.id, { replace: true });}
    } catch (cause) {
      setError(cause);
      setArchiveConfirm(false);
    } finally {
      pendingWrite.current = false;
      setBusy(false);
    }
  }

  async function changeSales() {
    if (!record || dirty || busy || record.publication !== 'published') return;
    setBusy(true);
    setError(null);
    try {
      const result = await api.write<CatalogDraft>('/catalog/accommodation/'+record.id+'/sales','catalog_draft',
        {revision:record.revision,active:record.salesStatus==='closed'});
      setRecord(result.data);
      void cache.invalidateQueries({queryKey:['catalog-drafts']});
      void cache.invalidateQueries({queryKey:['catalog-inventory']});
    } catch(cause) { setError(cause); }
    finally { setBusy(false); }
  }

  async function runPublication(action: 'publish' | 'unpublish') {
    if (!record || pendingWrite.current || dirty) return;
    pendingWrite.current = true;
    setBusy(true);
    setError(null);
    setSavedNotice(false);
    try {
      const endpoint = action === 'publish'
        ? '/catalog/products/' + record.id + '/publish'
        : '/catalog/products/' + record.id + '/unpublish';
      const result = await api.write<CatalogDraft>(endpoint, 'catalog_draft', { revision: record.revision, ...(action==='publish'?{salesStatus:extended.mediaRightsStatus==='demo-licensed'?'closed':'inquiry'}:{}) });
      setRecord(result.data);
      setPublishConfirm(null);
      setSavedNotice(true);
      cache.setQueryData(['catalog-draft', state.kind === 'ready' ? state.identity.id : null, result.data.id], result.data);
      void cache.invalidateQueries({ queryKey: ['catalog-drafts'] });
      void cache.invalidateQueries({ queryKey: ['catalog-inventory'] });
    } catch (cause) {
      setError(cause);
      setPublishConfirm(null);
    } finally {
      pendingWrite.current = false;
      setBusy(false);
    }
  }

  const handleAttachAssets = (assets: MediaAsset[]) => {
    if (!assets.length) return;
    const next: MediaImageItem[] = [...gallery];
    for (const asset of assets) {
      if (next.some(i => i.assetId === asset.id)) continue;
      next.push({
        id: 'pending-' + asset.id,
        url: '/api/v1/catalog/media/' + asset.id,
        altKo: asset.altKo||asset.filename,
        altVi: asset.altVi||asset.filename,
        assetId: asset.id,
        filename: asset.filename,
        mime: asset.mime,
        bytes: asset.bytes,
        width: asset.width,
        height: asset.height,
        isPendingAttach: true,
      });
    }
    setGallery(next);
  };

  const handleAddVideo = (input: VideoInputFields) => {
    setVideos(prev => [
      ...prev,
      {
        id: 'pending-vid-' + crypto.randomUUID(),
        url: input.assetId ? '/api/v1/catalog/media/' + input.assetId : (input.url ?? ''),
        altVi: input.titleVi || t('Video giới thiệu', '소개 영상'),
        altKo: input.titleKo || input.titleVi || '소개 영상',
        assetId: input.assetId ?? null,
        filename: input.filename ?? null,
        mime: input.mime ?? null,
        bytes: null,
        isPendingAdd: true,
      },
    ]);
  };

  const navItems: { id: ModuleId; label: string; icon: typeof Building2 }[] = [
    { id: 'info', label: t('Thông tin & phân loại', '기본 정보 및 분류'), icon: Building2 },
    { id: 'media', label: t('Hình ảnh & Video', '이미지 및 동영상'), icon: ImageIcon },
    { id: 'rooms', label: t('Hạng phòng', '객실 유형'), icon: BedDouble },
    { id: 'rates', label: t('Bảng giá & phụ thu', '요금제 및 추가 요금'), icon: CircleDollarSign },
    { id: 'amenities', label: t('Tiện ích & dịch vụ', '편의시설 및 서비스'), icon: Sparkles },
    { id: 'policies', label: t('Chính sách & FAQ', '정책 및 FAQ'), icon: FileText },
    { id: 'supplier', label: t('Nhà cung cấp', '공급업체'), icon: Truck },
    { id: 'website', label: t('Hiển thị website', '웹사이트 노출'), icon: Globe },
  ];

  const highlights = content.filter(item => item.kind === 'highlight');
  const onHighlightsChange = (nextHighlights: CatalogContent[]) => {
    const nonHighlights = content.filter(item => item.kind !== 'highlight');
    setContent([...nextHighlights, ...nonHighlights]);
  };

  const handleBack = () => {
    if (dirty) { setLeaveConfirm(true); return; }
    navigate('/products/accommodation');
  };

  return (
    <MediaScope.Provider value={{destination:fields.destination,category:'accommodation',ids:[...gallery,...videos].map(x=>x.assetId||x.url.match(/[a-f0-9]{64}/)?.[0]||'')}}><div className={css.workspace}>
      {duplicating&&record&&<DuplicateTourDialog source={record} listContext={gridLocation.state} close={()=>setDuplicating(false)}/>}
      <ProductEditorHeader extra={record&&record.publication!=='archived'&&<button type="button" disabled={locked||dirty} onClick={()=>setDuplicating(true)}>{t('Nhân bản sản phẩm','상품 복제')}</button>} searchName={fields.nameVi||fields.nameKo} reuse={{items:content,kinds:['policy','highlight'],append:items=>setContent([...content,...items])}} issues={['name','summary','overview'].filter(key=>
        !fields[(key+'Vi') as 'nameVi'|'summaryVi'|'overviewVi'].trim()||!fields[(key+'Ko') as 'nameKo'|'summaryKo'|'overviewKo'].trim())}
        openIssue={key=>setActiveModule(['cover','cover-alt','media'].includes(key)?'media':key==='pricing'?'rates':'info')}
        draftValues={{fields,extended,rooms,content,albumOrder,gallery,videos,placements,coverChoice}} restoreDraft={raw=>{
      const values=JSON.parse(raw);
      setFields(values.fields);
      setExtended(values.extended);
      setRooms(values.rooms);
      setContent(values.content);
      setAlbumOrder(values.albumOrder);
      setGallery(values.gallery);
      setVideos(values.videos);
      setPlacements(values.placements);
      setCoverChoice(values.coverChoice);
    }} saving={busy} saveError={error}
    home="/products/accommodation" back={handleBack} title={displayTitle}
        record={{...record,productTier:fields.productTier}} inquiry displayOnly={extended.mediaRightsStatus==='demo-licensed'} dirty={dirty}
        notice={savedNotice?t('Đã lưu thay đổi','변경사항이 저장되었습니다'):undefined}
        preview={record&&!dirty?'/admin/products/accommodation/'+record.id+'/preview?lang='+locale:undefined}
        publishDisabled={!fields.destination||(hasAttachedMedia&&extended.mediaRightsStatus==='unverified')} archive={()=>setArchiveConfirm(true)}
        saveDisabled={saveDisabled} save={()=>void save(false)}
              disabled={locked||mediaUploads>0} onAction={a=>{
                if(a==='hide')setPublishConfirm('unpublish');
                else if(a==='publish'){
                  if(dirty||!record)void save(false,true);
                  else void runPublication('publish');
                }else void changeSales();
              }}/>
      {Boolean(error) && <div style={{ marginBottom: 14 }}><ErrorMessage error={error} /></div>}

      {/* Two-Column Workspace */}
      <div className="pe-layout">
        <ProductEditorNavigation customer={{category:'accommodation',record,name:{vi:fields.nameVi,ko:fields.nameKo},summary:{vi:fields.summaryVi,ko:fields.summaryKo},overview:{vi:fields.overviewVi,ko:fields.overviewKo},
          cover:effectiveCover?adminMediaUrl(effectiveCover):null}} labels={navItems.map(x=>x.label)} active={navItems.findIndex(x=>x.id===activeModule)}
          icons={navItems.map(({icon:Icon})=><Icon size={16}/>)} select={i=>setActiveModule(navItems[i].id)}
          warnings={navItems.flatMap((x,i)=>x.id==='media'&&!effectiveCover||i===0&&(!fields.nameVi||!fields.nameKo||!fields.destination)?[i]:[])}/>


        <div className={css.mainArea}>
          {/* Module 1: Thông tin & phân loại */}
          {activeModule === 'info' && <><TierPicker value={fields.productTier} onChange={productTier=>setFields(prev=>({...prev,productTier}))}/>
            <section className={css.moduleCard} aria-label={t('Thông tin cơ sở lưu trú', '숙소 기본 정보')}>
              <div className={css.moduleHead}>
                <div>
                  <h2><Building2 size={18} /> {t('Thông tin cơ sở lưu trú', '숙소 기본 정보')}</h2>
                  <p className={css.moduleDesc}>
                    {t(
                      'Định danh cơ sở lưu trú, đường dẫn URL, phân loại, hạng sao và vị trí địa lý.',
                      '숙소 식별 정보, 슬러그, 유형, 성급 및 위치 정보를 관리합니다.',
                    )}
                  </p>
                </div>
              </div>

              <div className={css.formGrid}>
                <label className={css.field}>
                  {t('Tên khách sạn / resort (KO) *','호텔 / 리조트명 (KO) *')}
                  <input disabled={locked}
                    name="name.ko" aria-invalid={!fields.nameKo.trim()}
                    value={fields.nameKo}
                    onChange={e=>setFields(prev=>({...prev,nameKo:e.target.value}))}/>
                  {!fields.nameKo.trim()&&<small role="alert">{t('Cần bổ sung để công khai.','공개에 필요한 항목입니다.')}</small>}
                </label>
                <label className={css.field}>
                  {t('Tên khách sạn / resort (VI) *', '호텔 / 리조트명 (VI) *')}
                  <input
                    disabled={locked}
                    name="name.vi" aria-invalid={!fields.nameVi.trim()}
                    value={fields.nameVi}
                    placeholder={t('VD: InterContinental Danang Sun Peninsula Resort', '예: 인터컨티넨탈 다낭 리조트')}
                    onChange={e => setFields(prev => ({ ...prev, nameVi: e.target.value }))}
                  />
                  {!fields.nameVi.trim()&&<small role="alert">{t('Cần bổ sung để công khai.','공개에 필요한 항목입니다.')}</small>}
                </label>
                <label className={css.field}>
                  {t('Đường dẫn tự động', '자동 생성 주소')}
                  <input
                    disabled={locked}
                    value={fields.slug}
                    readOnly placeholder={t("Tự động khi lưu","저장 시 자동 생성")}
                    onChange={e => setFields(prev => ({ ...prev, slug: e.target.value }))}
                  />

                </label>
                <label className={css.field}>
                  {t('Điểm đến *', '여행지 *')}
                  <select
                    disabled={locked}
                    aria-invalid={!fields.destination.trim()}
                    value={fields.destination}
                    onChange={e => setFields(prev => ({ ...prev, destination: e.target.value }))}
                  >
                    <option value="">{t('Chọn điểm đến…', '여행지 선택…')}</option>
                    {DESTINATIONS.map(([id, vi, ko]) => (
                      <option key={id} value={id}>{t(vi, ko)}</option>
                    ))}
                  </select>
                  {!fields.destination.trim()&&<small role="alert">{t('Cần bổ sung để công khai.','공개에 필요한 항목입니다.')}</small>}
                </label>
                <label className={css.field}>
                  {t('Loại hình lưu trú', '숙소 유형')}
                  <select
                    disabled={locked}
                    value={extended.propertyType}
                    onChange={e => setExtended(prev => ({ ...prev, propertyType: e.target.value }))}
                  >
                    <option value="">{t('Chưa phân loại', '유형 미지정')}</option>
                    {PROPERTY_TYPES.map(([id, vi, ko]) => (
                      <option key={id} value={id}>{t(vi, ko)}</option>
                    ))}
                  </select>
                </label>
                <label className={css.field}>
                  {t('Hạng sao', '성급')}
                  <select
                    disabled={locked}
                    value={extended.starRating}
                    onChange={e => setExtended(prev => ({ ...prev, starRating: e.target.value }))}
                  >
                    <option value="">{t('Chưa gắn sao', '성급 미지정')}</option>
                    {STAR_OPTIONS.map(([id, vi, ko]) => (
                      <option key={id} value={id}>{t(vi, ko)}</option>
                    ))}
                  </select>
                </label>
                <label className={css.field}>
                  {t('Khu vực (VI)', '세부 지역 (VI)')}
                  <input
                    disabled={locked}
                    value={extended.district}
                    placeholder={t('VD: Ngũ Hành Sơn / Biển Non Nước', '예: Ngũ Hành Sơn / Non Nước')}
                    onChange={e => setExtended(prev => ({ ...prev, district: e.target.value }))}
                  />
                </label>
                <label className={css.field}>
                  {t('Khu vực (KO)', '세부 지역 (KO)')}
                  <input
                    disabled={locked}
                    value={extended.districtKo ?? ''}
                    placeholder="예: 응우한선 · 논느억 비치"
                    onChange={e => setExtended(prev => ({ ...prev, districtKo: e.target.value }))}
                  />
                </label>
                <label className={`${css.field} ${css.fullSpan}`}>
                  {t('Địa chỉ chi tiết (VI)', '상세 주소 (VI)')}
                  <input
                    disabled={locked}
                    value={extended.address}
                    placeholder={t('Số nhà, tên đường, phường/xã, quận/huyện', '상세 주소 (VI)')}
                    onChange={e => setExtended(prev => ({ ...prev, address: e.target.value }))}
                  />
                </label>
                <label className={`${css.field} ${css.fullSpan}`}>
                  {t('Địa chỉ chi tiết (KO)', '상세 주소 (KO)')}
                  <input
                    disabled={locked}
                    value={extended.addressKo ?? ''}
                    placeholder="예: 다낭 응우한선 쯔엉사 5번지"
                    onChange={e => setExtended(prev => ({ ...prev, addressKo: e.target.value }))}
                  />
                </label>
              </div>

              <div className={css.nearbyBlock}>
                <div className={css.nearbyHeader}>
                  <div>
                    <h3 className={css.nearbyTitle}><MapPin size={15} /> {t('Địa điểm lân cận & kết nối', '주변 주요 명소 및 접근성')}</h3>
                    <p className={css.fieldHint}>
                      {t(
                        'Chỉ nhập khoảng cách/thời gian di chuyển đã xác thực.',
                        '검증된 거리 및 소요 시간만 입력하세요.',
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    className={sharedCss.secondaryBtn}
                    disabled={locked || (extended.nearbyPlaces?.length ?? 0) >= 20}
                    onClick={() => {
                      const nextItem: AccommodationNearbyPlaceDraft = {
                        id: `nearby-${Date.now().toString(36)}`,
                        nameVi: '', nameKo: '', category: 'landmark',
                        distanceKm: null, travelMinutes: null, travelMode: 'drive',
                        latitude: '', longitude: '',
                      };
                      setExtended(prev => ({ ...prev, nearbyPlaces: [...(prev.nearbyPlaces ?? []), nextItem] }));
                    }}
                  >
                    <Plus size={14} /> {t('Thêm địa điểm', '명소 추가')}
                  </button>
                </div>
                {(extended.nearbyPlaces?.length ?? 0) > 0 && (
                  <div className={css.nearbyList}>
                    {(extended.nearbyPlaces ?? []).map((place, idx) => (
                      <div key={place.id || idx} className={css.nearbyRow}>
                        <div className={css.nearbyGrid}>
                          <label className={css.field}>
                            {t('Tên địa điểm (VI)', '명소명 (VI)')}
                            <input
                              disabled={locked}
                              value={place.nameVi}
                              placeholder={t('VD: Sân bay Quốc tế Đà Nẵng', '예: 다낭 국제공항')}
                              onChange={e => setExtended(prev => ({
                                ...prev,
                                nearbyPlaces: (prev.nearbyPlaces ?? []).map((p, i) => i === idx ? { ...p, nameVi: e.target.value } : p),
                              }))}
                            />
                          </label>
                          <label className={css.field}>
                            {t('Tên địa điểm (KO)', '명소명 (KO)')}
                            <input
                              disabled={locked}
                              value={place.nameKo}
                              placeholder="예: 다낭 국제공항"
                              onChange={e => setExtended(prev => ({
                                ...prev,
                                nearbyPlaces: (prev.nearbyPlaces ?? []).map((p, i) => i === idx ? { ...p, nameKo: e.target.value } : p),
                              }))}
                            />
                          </label>
                          <label className={css.field}>
                            {t('Phân loại', '분류')}
                            <select
                              disabled={locked}
                              value={place.category}
                              onChange={e => setExtended(prev => ({
                                ...prev,
                                nearbyPlaces: (prev.nearbyPlaces ?? []).map((p, i) => i === idx ? { ...p, category: e.target.value as NearbyPlaceCategory } : p),
                              }))}
                            >
                              {NEARBY_CATEGORY_OPTIONS.map(([id, vi, ko]) => (
                                <option key={id} value={id}>{t(vi, ko)}</option>
                              ))}
                            </select>
                          </label>
                          <label className={css.field}>
                            {t('Khoảng cách (km)', '거리 (km)')}
                            <input
                              type="number"
                              step="0.1"
                              min="0"
                              disabled={locked}
                              value={place.distanceKm ?? ''}
                              placeholder="1.5"
                              onChange={e => {
                                const v = e.target.value === '' ? null : Number(e.target.value);
                                setExtended(prev => ({
                                  ...prev,
                                  nearbyPlaces: (prev.nearbyPlaces ?? []).map((p, i) => i === idx ? { ...p, distanceKm: Number.isFinite(v) ? v : null } : p),
                                }));
                              }}
                            />
                          </label>
                          <label className={css.field}>
                            {t('Thời gian (phút)', '소요 시간 (분)')}
                            <input
                              type="number"
                              min="1"
                              disabled={locked}
                              value={place.travelMinutes ?? ''}
                              placeholder="15"
                              onChange={e => {
                                const v = e.target.value === '' ? null : Number(e.target.value);
                                setExtended(prev => ({
                                  ...prev,
                                  nearbyPlaces: (prev.nearbyPlaces ?? []).map((p, i) => i === idx ? { ...p, travelMinutes: Number.isFinite(v) ? v : null } : p),
                                }));
                              }}
                            />
                          </label>
                          <label className={css.field}>
                            {t('Phương thức', '이동 수단')}
                            <select
                              disabled={locked}
                              value={place.travelMode ?? ''}
                              onChange={e => setExtended(prev => ({
                                ...prev,
                                nearbyPlaces: (prev.nearbyPlaces ?? []).map((p, i) => i === idx ? { ...p, travelMode: (e.target.value || null) as NearbyTravelMode | null } : p),
                              }))}
                            >
                              <option value="">{t('Không chọn', '미지정')}</option>
                              <option value="drive">{t('Ô tô', '차량')}</option>
                              <option value="walk">{t('Đi bộ', '도보')}</option>
                            </select>
                          </label>
                        </div>
                        <button
                          type="button"
                          className={css.nearbyRemoveBtn}
                          disabled={locked}
                          aria-label={t('Xóa địa điểm', '명소 삭제')}
                          onClick={() => setExtended(prev => ({
                            ...prev,
                            nearbyPlaces: (prev.nearbyPlaces ?? []).filter((_, i) => i !== idx),
                          }))}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className={css.protoBanner} role="note">
                <Info size={16} />
                <div>
                  {t(
                    'Bấm Lưu thay đổi để ghi thông tin phân loại, địa chỉ và nội dung VI/KO vào hồ sơ.',
                    '변경사항 저장을 눌러 분류, 주소 및 VI/KO 콘텐츠를 저장하세요.',
                  )}
                </div>
              </div>
            </section>

            <section className={css.moduleCard} aria-label={t('Nội dung giới thiệu', '소개 콘텐츠')}>
              <div className={css.moduleHead}>
                <div>
                  <h2><FileText size={18} /> {t('Nội dung giới thiệu VI / KO', 'VI / KO 소개 콘텐츠')}</h2>
                  <p className={css.moduleDesc}>
                    {t(
                      'Tên hiển thị, mô tả ngắn, mô tả chi tiết (Rich Text), điểm nổi bật, đánh giá độ hoàn thiện và xem trước trực tiếp.',
                      '표시명, 짧은 설명, 상세 설명(리치 텍스트), 주요 특징, 완성도 점검 및 실시간 미리보기를 관리합니다.',
                    )}
                  </p>
                </div>
              </div>
              <ProductContentEditor
                productId={record?.id}
                category="accommodation"
                fields={fields}
                highlights={highlights}
                locked={locked}
                onFieldsChange={patch => setFields(prev => ({ ...prev, ...patch }))}
                onHighlightsChange={onHighlightsChange}
              />
            </section>
          </>}

          {/* Module 2: Hình ảnh & Video (Unified Accommodation Media Workspace) */}
          {activeModule === 'media' && (<>
            <MixedMediaOrder items={album} locked={locked} onChange={reorderAlbum} />
            <AccommodationMediaWorkspace
              gallery={gallery}
              videos={videos}
              coverUrl={effectiveCover}
              coverRequired={record?.publication === 'published' && record.salesStatus === 'open'}
              locked={locked}
              onGalleryChange={changeGallery}
              onVideosChange={changeVideos}
              onSelectCover={setCoverChoice}
              onAttachAssets={handleAttachAssets}
              onUploadingChange={uploading => setMediaUploads(uploading ? 1 : 0)}
              onAddVideo={handleAddVideo}
            />
          </>)}

          {/* Module 3: Hạng phòng */}
          {activeModule === 'rooms' && (
            <AccommodationRoomsManager
              rooms={rooms}
              locked={locked}
              onRoomsChange={setRooms}
              onOpenRates={roomId => {
                setSelectedRateRoomId(roomId ?? '');
                setActiveModule('rates');
              }}
            />
          )}

          {/* Module 4: Bảng giá & phụ thu (ACC-A05 PA3 Hybrid Pricing Workspace Prototype) */}
          {activeModule === 'rates' && (
            <AccommodationPricingWorkspace
              rooms={rooms.length ? rooms : INITIAL_DEMO_ROOMS}
              plans={ratePlans}
              rules={pricingRules}
              surcharges={surcharges}
              policyItems={content.filter(c => c.kind === 'policy')}
              initialRoomFilter={selectedRateRoomId}
              onPlansChange={setRatePlans}
              onRulesChange={setPricingRules}
              onSurchargesChange={setSurcharges}
              onOpenPolicies={() => setActiveModule('policies')}
            />
          )}

          {/* Module 5: Tiện ích & dịch vụ (PA3 Hybrid Amenities Workspace Prototype) */}
          {activeModule === 'amenities' && (
            <AccommodationAmenitiesWorkspace
              amenities={propertyAmenities}
              rooms={rooms.length ? rooms : INITIAL_DEMO_ROOMS}
              plans={ratePlans}
              surcharges={surcharges}
              locked={locked}
              onAmenitiesChange={propertyAmenities => setExtended(prev => ({ ...prev, propertyAmenities }))}
              onOpenRooms={() => setActiveModule('rooms')}
              onOpenRates={() => setActiveModule('rates')}
            />
          )}

          {/* Module 6: Chính sách & FAQ */}
          {activeModule === 'policies' && (
            <PoliciesFaqModule
              extended={extended}
              onExtendedChange={patch => setExtended(prev => ({ ...prev, ...patch }))}
              content={content}
              onContentChange={setContent}
              locked={locked}
            />
          )}

          {/* Module 7: Nhà cung cấp */}
          {activeModule === 'supplier' && (
            <SupplierModule
              extended={extended}
              onExtendedChange={patch => setExtended(prev => ({ ...prev, ...patch }))}
              locked={locked}
            />
          )}

          {/* Module 8: Hiển thị website */}
          {activeModule === 'website' && (
            <WebsiteModule
              openIssue={key=>setActiveModule(['cover','cover-alt','media'].includes(key)?'media':key==='pricing'?'rates':'info')}
              record={record}
              fields={fields}
              coverUrl={effectiveCover}
              hasAttachedMedia={hasAttachedMedia}
              mediaRightsStatus={extended.mediaRightsStatus ?? 'verified'}
              onMediaRightsChange={mediaRightsStatus => setExtended(prev => ({ ...prev, mediaRightsStatus }))}
              placements={placements}
              onPlacementsChange={setPlacements}
              dirty={dirty}
              locked={locked}
            />
          )}
        </div>
      </div>

      {/* Unsaved Changes Leave Warning */}
      {leaveConfirm && (
        <Modal
          title={t('Rời trang khi chưa lưu?', '저장하지 않고 나가시겠습니까?')}
          description={t('Các thay đổi chưa lưu sẽ bị mất nếu bạn quay lại danh sách.', '목록으로 돌아가면 저장되지 않은 변경사항이 사라집니다.')}
          close={() => setLeaveConfirm(false)}
        >
          <div className={sharedCss.dialogActions}>
            <button type="button" onClick={() => setLeaveConfirm(false)}>{t('Ở lại chỉnh sửa', '계속 편집')}</button>
            <button type="button" className={css.dangerBtn} onClick={() => navigate('/products/accommodation')}>
              {t('Rời trang', '나가기')}
            </button>
          </div>
        </Modal>
      )}

      {/* Publish / Unpublish Confirmation */}
      {publishConfirm && (
        <Modal
          title={publishConfirm === 'publish' ? t('Công khai cơ sở lưu trú', '숙소 공개') : t('Gỡ công khai cơ sở lưu trú', '숙소 비공개 전환')}
          description={displayTitle}
          close={() => { if (!busy) setPublishConfirm(null); }}
        >
          <p>
            {publishConfirm === 'publish'
              ? extended.mediaRightsStatus === 'demo-licensed'
                ? t('Công khai thông tin theo các vị trí đã cấu hình. Trạng thái bán vẫn đóng.', '설정된 위치에 숙소 정보를 공개합니다. 판매 상태는 마감으로 유지됩니다.')
                : t('Công khai cơ sở lưu trú và nhận yêu cầu báo giá, không hiển thị giá phòng.', '숙소를 공개하고 객실 요금 표시 없이 견적 문의를 받습니다.')
              : t('Cơ sở lưu trú sẽ được ẩn khỏi Customer Website nhưng dữ liệu vẫn được giữ nguyên.', '고객 웹사이트에서 숨겨지며 데이터는 유지됩니다.')}
          </p>
          <div className={sharedCss.dialogActions}>
            <button type="button" disabled={busy} onClick={() => setPublishConfirm(null)}>{t('Hủy', '취소')}</button>
            <button type="button" className={css.primarySaveBtn} disabled={busy} onClick={() => void runPublication(publishConfirm)}>
              {publishConfirm === 'publish' ? t('Xác nhận công khai', '공개 확인') : t('Xác nhận gỡ', '비공개 확인')}
            </button>
          </div>
        </Modal>
      )}

      {/* Archive Draft Confirmation */}
      {archiveConfirm && (
        <Modal
          title={t('Lưu trữ bản nháp', '초안 보관')}
          description={displayTitle}
          close={() => { if (!busy) setArchiveConfirm(false); }}
        >
          <p>{t('Bản nháp này sẽ chuyển sang trạng thái Lưu trữ và khóa chỉnh sửa.', '이 초안은 보관 상태로 전환되며 편집이 잠깁니다.')}</p>
          <div className={sharedCss.dialogActions}>
            <button type="button" disabled={busy} onClick={() => setArchiveConfirm(false)}>{t('Hủy', '취소')}</button>
            <button type="button" className={css.dangerBtn} disabled={busy} onClick={() => void save(true)}>
              {t('Xác nhận lưu trữ', '보관 확인')}
            </button>
          </div>
        </Modal>
      )}
    </div></MediaScope.Provider>
  );
}
