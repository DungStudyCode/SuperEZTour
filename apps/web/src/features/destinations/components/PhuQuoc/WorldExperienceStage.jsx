import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronDown,
  Compass,
  Landmark,
  MapPin,
  Sparkles,
  Utensils,
} from 'lucide-react';
import {
  createManagedRafLoop,
  getResponsiveImageProps,
  useRenderingTier,
} from '../../../../core/performance';
import { getPhuQuocMedia, getPhuQuocMediaSrc } from '../../data/media/phu-quoc.media';
import { getDestinationItineraryPath } from '../../data/destinationRoutes.config';
import { marketplaceEnabled, marketplacePath } from '../../../../pages/Marketplace/paths';
import PremiumProductCard from '../../../commerce/components/PremiumProductCard';
import {
  buildCleanFishCanvases,
  createFishSimulation,
  stepFishSimulation,
} from './livingOceanEngine';
import { drawWorldAtmosphereFrame } from './worldAtmosphereEngine';
import './WorldExperienceStage.css';

gsap.registerPlugin(ScrollTrigger);

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;
const PHU_QUOC_SERVICES_HREF = getDestinationItineraryPath('phu-quoc');

const WORLD_UI = Object.freeze({
  ko: {
    backToMap: '지도로 돌아가기',
    toGateway: '서비스 게이트웨이',
    audienceLabel: '추천 여행객',
    navAttractions: '명소',
    navExperiences: '체험',
    navCulinary: '미식',
    navServices: '서비스',
    attractionsTitle: '주요 명소 탐색',
    whatToDo: '여기서 즐길 수 있는 것',
    tip: '여행 팁',
    experiencesTitle: '이곳만의 몰입형 체험',
    culinaryTitle: '섬의 미식 스토리',
    culinaryNote: '상설 식당이 없는 해역은 투어 일정 내 선상 또는 인근 거점 식사로 안내됩니다.',
    ingredients: '주요 재료',
    taste: '특징적인 풍미',
    enjoy: '즐기는 방법',
    allergy: '참고 · 유의 재료',
    area: '만날 수 있는 권역',
    servicesTitle: '이 세계와 연결된 실시간 상품',
    servicesSubtitle: '공개 카탈로그와 실시간으로 연동되어 현재 예약 가능한 상품만 표시합니다.',
    fallbackTitle: '이 권역에 맞춘 맞춤 여정을 상담해 보세요',
    fallbackBody:
      '현재 이 권역에 직접 연결된 공개 상품을 정리 중입니다. 전체 서비스 목록을 확인하거나 1:1 상담으로 일정에 맞는 구성을 제안받으실 수 있습니다.',
    allServices: '푸꾸옥 전체 서비스',
    consultBtn: '1:1 맞춤 상담',
    memorialBadge: '역사 · 추모 공간',
    returnBannerTitle: '진주 섬의 여정은 계속됩니다',
    returnBannerBody: '지도로 돌아가 아직 둘러보지 않은 지역과 남부 섬들을 자유롭게 탐색하세요.',
    connectedTitle: '함께 이어가기 좋은 세계',
    jumpHere: '바로 들어가기',
    controls: {
      'hon-thom': ['안토이 출발', '바다 위 횡단', '혼톰 도착'],
      'hon-mong-tay': ['수평선 접근', '산호 해역', '해변 상륙'],
      'hon-gam-ghi': ['수면 위', '수면 아래 진입', '산호 성역'],
      'bac-dao': ['낮의 숲', '노을 빛', '밤의 축제'],
      'trung-tam-tay': ['노을 해안', '저녁 거리', '야시장의 온기'],
      'nam-dao': ['낮의 바다', '골든아워', '밤의 조명'],
      'dong-dao': ['새벽 바다', '아침 안개', '어촌의 낮'],
      'hon-may-rut': ['고요한 파도', '야자수 그늘', '황금빛 오후'],
    },
    mediaNote:
      '※ 일부 배경 이미지는 각 권역의 분위기를 이해하기 돕기 위해 기존 푸꾸옥 보유 자산 또는 에디토리얼 시각화를 활용했습니다.',
    loadingCatalog: '실시간 서비스 목록을 불러오는 중입니다…',
    motionLabel: {
      'dong-dao': '새벽 물안개와 동해안 수평선 드리프트',
      'nam-dao': '해수면 부상 · 아치형 조망 · 엄숙한 추모 전환',
      'hon-thom': '안토이 출발 해상 케이블카 비행 시점',
      'hon-mong-tay': '터쿼이즈 조리개 개방과 수평선 접근',
      'hon-gam-ghi': '수면 진입부터 산호 성역까지의 수중 하강',
      'hon-may-rut': '느린 오후 파도와 황금빛 해안 파노라마',
    },
  },
  vi: {
    backToMap: 'Quay lại bản đồ',
    toGateway: 'Cổng dịch vụ',
    audienceLabel: 'Phù hợp với',
    navAttractions: 'Điểm tham quan',
    navExperiences: 'Trải nghiệm',
    navCulinary: 'Ẩm thực',
    navServices: 'Dịch vụ',
    attractionsTitle: 'Khám phá điểm nhấn',
    whatToDo: 'Có thể làm gì tại đây',
    tip: 'Lưu ý hữu ích',
    experiencesTitle: 'Trải nghiệm đặc trưng',
    culinaryTitle: 'Câu chuyện ẩm thực bản địa',
    culinaryNote:
      'Với các đảo nhỏ không có nhà hàng cố định, bữa ăn thường được sắp xếp trên tàu hoặc tại điểm dừng lân cận trong hành trình tour.',
    ingredients: 'Nguyên liệu chính',
    taste: 'Hương vị đặc trưng',
    enjoy: 'Cách thưởng thức',
    allergy: 'Lưu ý dị ứng / nguyên liệu',
    area: 'Khu vực thưởng thức',
    servicesTitle: 'Dịch vụ thực tế gắn liền với khu vực này',
    servicesSubtitle: 'Kết nối trực tiếp danh mục công khai hiện hành — không dữ liệu ảo.',
    fallbackTitle: 'Nhận gợi ý hành trình phù hợp cho khu vực này',
    fallbackBody:
      'Hiện chưa có sản phẩm riêng khớp trực tiếp với khu vực này. Bạn có thể xem toàn bộ dịch vụ Phú Quốc hoặc liên hệ tư vấn hành trình riêng.',
    allServices: 'Xem toàn bộ dịch vụ',
    consultBtn: 'Tư vấn hành trình riêng',
    memorialBadge: 'Không gian lịch sử tưởng niệm',
    returnBannerTitle: 'Hành trình Đảo Ngọc vẫn còn tiếp tục',
    returnBannerBody: 'Quay lại bản đồ để tự do chọn vùng hoặc hòn đảo tiếp theo bạn muốn khám phá.',
    connectedTitle: 'Tiếp tục khám phá vùng lân cận',
    jumpHere: 'Bước vào',
    controls: {
      'hon-thom': ['Ga An Thới', 'Giữa đại dương', 'Đáp Hòn Thơm'],
      'hon-mong-tay': ['Tiếp cận từ xa', 'Vùng nước ngọc', 'Cập bãi cát'],
      'hon-gam-ghi': ['Mặt biển', 'Xuyên làn nước', 'Rạn san hô'],
      'bac-dao': ['Rừng xanh ban ngày', 'Chạng vạng', 'Đêm ánh sáng'],
      'trung-tam-tay': ['Hoàng hôn bờ Tây', 'Phố lên đèn', 'Chợ đêm ấm áp'],
      'nam-dao': ['Biển xanh ban ngày', 'Giờ vàng', 'Ánh sáng đêm'],
      'dong-dao': ['Biển sớm', 'Sương mai', 'Nhịp làng chài'],
      'hon-may-rut': ['Sóng nhẹ', 'Bóng dừa nghiêng', 'Nắng chiều vàng'],
    },
    mediaNote:
      '※ Một số hình ảnh tái sử dụng kho tư liệu Phú Quốc đã đăng ký hoặc minh họa biên tập nhằm tái hiện không khí từng vùng.',
    loadingCatalog: 'Đang tải danh mục dịch vụ thực tế…',
    motionLabel: {
      'dong-dao': 'Sương mai & chuyển động đường chân trời bờ Đông',
      'nam-dao': 'Mặt biển vươn mở · khung vòm Cầu Hôn · tưởng niệm tĩnh lặng',
      'hon-thom': 'Hành trình bay trên tuyến cáp treo vượt biển An Thới – Hòn Thơm',
      'hon-mong-tay': 'Mở khẩu độ nước ngọc bích & tiến gần bãi cát nguyên sơ',
      'hon-gam-ghi': 'Lặn sâu xuyên mặt biển xuống vương quốc san hô',
      'hon-may-rut': 'Nhịp sóng dịu êm & hoàng hôn đảo nhỏ chậm rãi',
    },
  },
});

const WORLD_ACCENTS = Object.freeze({
  'bac-dao': { bg: '#0b221e', accent: '#62c49b', gold: '#e7ad68', heroTrack: '210svh' },
  'trung-tam-tay': { bg: '#1a1924', accent: '#f0b673', gold: '#e7ad68', heroTrack: '210svh' },
  'dong-dao': { bg: '#0c232d', accent: '#6dc8c4', gold: '#e7ad68', heroTrack: '215svh' },
  'nam-dao': { bg: '#141c2c', accent: '#e7ad68', gold: '#f1c783', heroTrack: '235svh' },
  'hon-thom': { bg: '#082c3f', accent: '#65c9c3', gold: '#e7ad68', heroTrack: '245svh' },
  'hon-mong-tay': { bg: '#07313d', accent: '#5fd4cb', gold: '#f0c482', heroTrack: '220svh' },
  'hon-gam-ghi': { bg: '#041f32', accent: '#48c3cf', gold: '#e7ad68', heroTrack: '250svh' },
  'hon-may-rut': { bg: '#13262d', accent: '#83d4c4', gold: '#f0be7a', heroTrack: '220svh' },
});

const isMemorialAttraction = (att) =>
  att?.id === 'nha-tu-phu-quoc' ||
  att?.isMemorial ||
  /nhà tù|추모|prison|수용소/i.test(`${att?.title || ''} ${att?.summary || ''}`);

/**
 * WEB-PQ — Bespoke GSAP ScrollTrigger Cinematic Stage for Worlds 03–08:
 * - 03 Đông đảo: Dawn Mist Coastal Horizontal Drift + Coastal Attractions Reel
 * - 04 Nam đảo: Ocean Surface Rise + Archway Mask Reveal (Cầu Hôn) + Respectful Memorial Hold
 * - 05 Hòn Thơm: Aerial Cable-Car Flyover (Catenary SVG + Gliding Cabin synced to scroll)
 * - 06 Hòn Móng Tay: Boat-Approach Horizon + Turquoise Aperture Lens Reveal
 * - 07 Hòn Gầm Ghì: Surface -> Underwater Dive Descent (real swimming reef fish Canvas!)
 * - 08 Hòn Mây Rút: Slow Golden-Hour Tidal Panorama + Wave Reveal
 */
const WorldExperienceStage = ({
  chapter,
  allChapters = [],
  locale = 'ko',
  phase = 'WORLD_ACTIVE',
  initialSection = 'overview',
  matchedProducts = [],
  catalogLoading = false,
  onReturnToMap,
  onSwitchWorld,
  onExitToGateway,
  onOpenConsultModal,
}) => {
  const ui = WORLD_UI[locale] || WORLD_UI.ko;
  const { reducedMotion, tier, maxDpr } = useRenderingTier();
  const isCompactBudget = tier === 'LITE';

  const stageRef = useRef(null);
  const scrollRef = useRef(null);
  const heroTrackRef = useRef(null);
  const heroHostRef = useRef(null);
  const heroCanvasRef = useRef(null);
  const progressFillRef = useRef(null);
  const attrTrackRef = useRef(null);
  const attrViewportRef = useRef(null);
  const cablePathRef = useRef(null);
  const cableCabinRef = useRef(null);
  const journeyRangeRef = useRef(null);

  const journeyProgressRef = useRef(0.18);
  const manualJourneyRef = useRef(false);
  const memorialRef = useRef(false);
  const fishSimRef = useRef(null);
  const fishSheetsRef = useRef(null);

  const [journeyIdx, setJourneyIdx] = useState(0);
  const [expandedAttractionId, setExpandedAttractionId] = useState(null);
  const [expandedFlavorId, setExpandedFlavorId] = useState(null);

  const copy = chapter?.copy?.[locale] || chapter?.copy?.ko;
  const theme = WORLD_ACCENTS[chapter?.id] || WORLD_ACCENTS['hon-thom'];
  const controlLabels = ui.controls[chapter?.id] || ui.controls['hon-thom'];
  const isCableWorld = chapter?.id === 'hon-thom';
  const isHorizontalAttrWorld =
    ['dong-dao', 'hon-mong-tay', 'hon-gam-ghi', 'hon-may-rut'].includes(chapter?.id) &&
    (copy?.attractions?.length || 0) >= 3;

  const heroMedia = useMemo(
    () => (chapter ? getPhuQuocMedia(chapter.heroMediaId) : null),
    [chapter]
  );
  const heroImgProps = useMemo(
    () => (heroMedia ? getResponsiveImageProps(heroMedia, { preset: 'hero', priority: true }) : null),
    [heroMedia]
  );

  const activeAttraction = useMemo(
    () => (copy?.attractions || []).find((a) => a.id === expandedAttractionId) || null,
    [copy?.attractions, expandedAttractionId]
  );
  const memorialMode = chapter?.id === 'nam-dao' && isMemorialAttraction(activeAttraction);

  useEffect(() => { memorialRef.current = memorialMode; }, [memorialMode]);

  const applyCableCabin = useCallback((p) => {
    const pathEl = cablePathRef.current;
    const cabinEl = cableCabinRef.current;
    if (!pathEl || !cabinEl || typeof pathEl.getTotalLength !== 'function') return;
    const len = pathEl.getTotalLength();
    const pt = pathEl.getPointAtLength(clamp01(p) * len);
    cabinEl.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
  }, []);

  const applyWorldHeroVars = useCallback((p) => {
    const el = heroTrackRef.current;
    if (!el || !chapter) return;
    const t = clamp01(p);
    el.style.setProperty('--wes-p', t.toFixed(4));

    if (chapter.id === 'dong-dao') {
      el.style.setProperty('--wes-cam-scale', lerp(1.04, 1.18, t).toFixed(4));
      el.style.setProperty('--wes-cam-x', `${lerp(-4, 4, t).toFixed(2)}%`);
      el.style.setProperty('--wes-cam-y', `${lerp(8, -14, t).toFixed(1)}px`);
      el.style.setProperty('--wes-wash-op', lerp(0.42, 0.08, t).toFixed(3));
    } else if (chapter.id === 'nam-dao') {
      const open = clamp01(t / 0.42);
      const insetX = lerp(12, 0, open).toFixed(2);
      const insetY = lerp(10, 0, open).toFixed(2);
      const rad = lerp(48, 0, open).toFixed(1);
      el.style.setProperty('--wes-clip', `inset(${insetY}% ${insetX}% ${insetY}% ${insetX}% round ${rad}px)`);
      el.style.setProperty('--wes-cam-scale', lerp(1.16, 1.04, open).toFixed(4));
      el.style.setProperty('--wes-cam-y', `${lerp(20, -18, t).toFixed(1)}px`);
      el.style.setProperty('--wes-wash-op', lerp(0.14, 0.44, t).toFixed(3));
    } else if (chapter.id === 'hon-thom') {
      el.style.setProperty('--wes-cam-scale', lerp(1.02, 1.24, t).toFixed(4));
      el.style.setProperty('--wes-cam-y', `${lerp(18, -32, t).toFixed(1)}px`);
      el.style.setProperty('--wes-cam-x', `${lerp(-2.5, 2.5, t).toFixed(2)}%`);
      applyCableCabin(t);
    } else if (chapter.id === 'hon-mong-tay') {
      const open = clamp01(t / 0.46);
      el.style.setProperty('--wes-clip', `circle(${lerp(28, 150, open).toFixed(1)}% at 50% 48%)`);
      el.style.setProperty('--wes-cam-scale', lerp(1.14, 1.02, open).toFixed(4));
      el.style.setProperty('--wes-cam-x', `${lerp(2, -2, t).toFixed(2)}%`);
    } else if (chapter.id === 'hon-gam-ghi') {
      el.style.setProperty('--wes-cam-scale', lerp(1.02, 1.20, t).toFixed(4));
      el.style.setProperty('--wes-cam-y', `${lerp(-14, 24, t).toFixed(1)}px`);
      el.style.setProperty('--wes-bright', lerp(1.10, 0.78, t).toFixed(3));
      el.style.setProperty('--wes-sat', lerp(1.06, 1.32, t).toFixed(3));
    } else {
      // hon-may-rut — calm golden-hour tidal drift
      const open = clamp01(t / 0.36);
      el.style.setProperty('--wes-clip', `inset(${lerp(6, 0, open).toFixed(2)}% 0% ${lerp(6, 0, open).toFixed(2)}% 0% round ${lerp(28, 0, open).toFixed(1)}px)`);
      el.style.setProperty('--wes-cam-scale', lerp(1.06, 1.16, t).toFixed(4));
      el.style.setProperty('--wes-cam-x', `${lerp(3.5, -3.5, t).toFixed(2)}%`);
      el.style.setProperty('--wes-wash-op', lerp(0.12, 0.48, t).toFixed(3));
    }
    el.style.setProperty('--wes-copy-y', `${lerp(18, -16, clamp01(t / 0.55)).toFixed(1)}px`);
  }, [chapter, applyCableCabin]);

  // Reset scroll & interactive state on world change
  useEffect(() => {
    if (!chapter || !copy) return;
    manualJourneyRef.current = false;
    const initP = chapter.id === 'hon-thom' ? 0.08 : 0.14;
    journeyProgressRef.current = initP;
    setJourneyIdx(0);
    setExpandedAttractionId(copy.attractions?.[0]?.id || null);
    setExpandedFlavorId(copy.flavors?.[0]?.id || null);
    applyWorldHeroVars(initP);

    if (scrollRef.current) {
      if (initialSection && initialSection !== 'overview') {
        const target = scrollRef.current.querySelector(`[data-world-section="${initialSection}"]`);
        if (target) {
          target.scrollIntoView({ behavior: 'auto', block: 'start' });
          return;
        }
      }
      scrollRef.current.scrollTop = 0;
    }
  }, [chapter?.id, initialSection, applyWorldHeroVars]);

  // GSAP ScrollTrigger engine attached to `.pq-world-scroll` (0 wheel lock, 0 React re-render per pixel!)
  useEffect(() => {
    const scroller = scrollRef.current;
    const root = stageRef.current;
    if (!scroller || !root || !chapter) return undefined;

    if (reducedMotion) {
      applyWorldHeroVars(0.5);
      return undefined;
    }

    let lastStep = -1;
    const ctx = gsap.context(() => {
      // Master thin gold progress bar in topbar
      ScrollTrigger.create({
        id: `wes-progress-${chapter.id}`,
        scroller,
        start: 0,
        end: () => Math.max(1, scroller.scrollHeight - scroller.clientHeight),
        scrub: 0.2,
        onUpdate: (self) => {
          if (progressFillRef.current) {
            progressFillRef.current.style.transform = `scaleX(${clamp01(self.progress).toFixed(4)})`;
          }
        },
      });

      // Sticky hero track choreography
      const trackEl = heroTrackRef.current;
      if (trackEl) {
        ScrollTrigger.create({
          id: `wes-hero-${chapter.id}`,
          scroller,
          trigger: trackEl,
          start: 'top top',
          end: () => `+=${Math.max(1, trackEl.offsetHeight - scroller.clientHeight)}`,
          scrub: 0.35,
          onUpdate: (self) => {
            if (manualJourneyRef.current) return;
            const p = clamp01(self.progress);
            journeyProgressRef.current = p;
            applyWorldHeroVars(p);
            if (journeyRangeRef.current) journeyRangeRef.current.value = p.toFixed(2);
            const step = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
            if (step !== lastStep) {
              lastStep = step;
              setJourneyIdx(step);
            }
          },
        });
      }

      // Opposing vertical parallax for Nam đảo attractions + calm reveal for Experiences/Culinary
      const reveals = root.querySelectorAll('.pq-reveal-band');
      reveals.forEach((band, idx) => {
        gsap.fromTo(
          band,
          { opacity: 0.28, y: 28 },
          {
            opacity: 1,
            y: 0,
            ease: 'power2.out',
            scrollTrigger: {
              id: `wes-band-${chapter.id}-${idx}`,
              scroller,
              trigger: band,
              start: 'top 90%',
              end: 'top 42%',
              scrub: 0.4,
            },
          }
        );
      });

      // Horizontal Attractions Reel for coastal / island worlds (dong-dao, hon-mong-tay, hon-gam-ghi, hon-may-rut)
      if (isHorizontalAttrWorld && attrTrackRef.current && attrViewportRef.current) {
        const attrWrap = root.querySelector('.pq-attr-sticky-track');
        if (attrWrap) {
          ScrollTrigger.create({
            id: `wes-attr-reel-${chapter.id}`,
            scroller,
            trigger: attrWrap,
            start: 'top top',
            end: () => `+=${Math.max(1, attrWrap.offsetHeight - scroller.clientHeight)}`,
            scrub: 0.35,
            onUpdate: (self) => {
              const vp = attrViewportRef.current;
              const tr = attrTrackRef.current;
              if (!vp || !tr) return;
              const maxShift = Math.max(0, tr.scrollWidth - vp.clientWidth);
              tr.style.transform = `translate3d(${(-maxShift * clamp01(self.progress)).toFixed(1)}px, 0, 0)`;
            },
          });
        }
      }
    }, root);

    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 140);
    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener('resize', onResize);

    return () => {
      window.clearTimeout(refreshId);
      window.removeEventListener('resize', onResize);
      ctx.revert();
    };
  }, [chapter?.id, reducedMotion, isHorizontalAttrWorld, applyWorldHeroVars]);

  // Lazy load SC04 fish sprites ONLY when entering World 07 (Hon Gam Ghi)!
  useEffect(() => {
    if (chapter?.id !== 'hon-gam-ghi') {
      fishSheetsRef.current = null;
      fishSimRef.current = null;
      return undefined;
    }
    if (!fishSimRef.current) {
      fishSimRef.current = createFishSimulation();
    }
    let cancelled = false;
    const rightImg = new Image();
    const leftImg = new Image();
    rightImg.crossOrigin = 'anonymous';
    leftImg.crossOrigin = 'anonymous';

    let loaded = 0;
    const onLoad = () => {
      loaded += 1;
      if (loaded === 2 && !cancelled) {
        fishSheetsRef.current = buildCleanFishCanvases(rightImg, leftImg);
      }
    };
    rightImg.onload = onLoad;
    leftImg.onload = onLoad;
    rightImg.src = getPhuQuocMediaSrc('underwater-fish-right');
    leftImg.src = getPhuQuocMediaSrc('underwater-fish-left');

    return () => {
      cancelled = true;
    };
  }, [chapter?.id]);

  // Managed rAF loop for the active world's distinct atmosphere engine (respects maxDpr!)
  useEffect(() => {
    const canvas = heroCanvasRef.current;
    const host = heroHostRef.current;
    if (!canvas || !host || !chapter) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let cw = 1;
    let ch = 1;
    let lastTs = performance.now();

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      cw = Math.max(1, Math.round(rect.width));
      ch = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reducedMotion) {
        drawWorldAtmosphereFrame({
          worldId: chapter.id,
          ctx,
          width: cw,
          height: ch,
          timeMs: 1200,
          progress: journeyProgressRef.current,
          isCompactBudget,
          memorialMode: memorialRef.current,
          fishSheets: fishSheetsRef.current,
          fishSim: fishSimRef.current,
        });
      }
    };

    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(host);

    if (reducedMotion) {
      return () => { ro?.disconnect(); };
    }

    const loop = createManagedRafLoop({
      targetEl: host,
      onFrame: (ts) => {
        const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) * 0.001));
        lastTs = ts;
        if (chapter.id === 'hon-gam-ghi' && fishSimRef.current) {
          stepFishSimulation(fishSimRef.current, {
            dt,
            tSec: ts * 0.001,
            progress: 0.1 + journeyProgressRef.current * 0.78,
            isNarrow: cw < 760,
          });
        }
        drawWorldAtmosphereFrame({
          worldId: chapter.id,
          ctx,
          width: cw,
          height: ch,
          timeMs: ts,
          progress: journeyProgressRef.current,
          isCompactBudget,
          memorialMode: memorialRef.current,
          fishSheets: fishSheetsRef.current,
          fishSim: fishSimRef.current,
        });
      },
    });
    loop.start();

    return () => {
      loop.destroy();
      ro?.disconnect();
    };
  }, [chapter?.id, isCompactBudget, reducedMotion, maxDpr]);

  const handleManualJourney = useCallback((val) => {
    const v = clamp01(val);
    manualJourneyRef.current = true;
    journeyProgressRef.current = v;
    applyWorldHeroVars(v);
    if (journeyRangeRef.current) journeyRangeRef.current.value = v.toFixed(2);
    setJourneyIdx(v < 0.34 ? 0 : v < 0.68 ? 1 : 2);
  }, [applyWorldHeroVars]);

  const jumpToSection = useCallback((sectionId) => {
    const target = scrollRef.current?.querySelector(`[data-world-section="${sectionId}"]`);
    target?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  }, [reducedMotion]);

  const connectedWorlds = useMemo(() => {
    if (!chapter?.connectedIds?.length) return [];
    return chapter.connectedIds
      .map((id) => allChapters.find((c) => c.id === id))
      .filter(Boolean);
  }, [allChapters, chapter?.connectedIds]);

  const stageClass =
    phase === 'ENTERING_WORLD'
      ? 'is-entering'
      : phase === 'RETURNING_TO_MAP'
        ? 'is-returning'
        : 'is-active';

  if (!chapter || !copy) return null;

  const renderAttractionCards = (isReel = false) =>
    (copy.attractions || []).map((att) => {
      const isOpen = expandedAttractionId === att.id;
      const isMem = isMemorialAttraction(att);
      const media = getPhuQuocMedia(att.mediaId);
      const imgProps = media
        ? getResponsiveImageProps(media, { preset: 'card', priority: false })
        : null;
      return (
        <article
          key={att.id}
          className={`pq-attraction-card ${isReel ? 'is-reel-card' : ''} ${isOpen ? 'is-open' : ''} ${isMem ? 'is-memorial-card' : ''}`}
        >
          <button
            type="button"
            className="pq-attraction-trigger"
            onClick={() => setExpandedAttractionId(isOpen ? null : att.id)}
            aria-expanded={isOpen}
          >
            <div className="pq-attraction-media">
              {imgProps ? (
                <img
                  src={imgProps.src}
                  srcSet={imgProps.srcSet}
                  sizes={imgProps.sizes}
                  alt={att.title}
                  loading="lazy"
                  decoding="async"
                  style={{ objectPosition: media?.defaultPosition || '50% 50%' }}
                />
              ) : null}
              {isMem ? <span className="pq-memorial-tag">{ui.memorialBadge}</span> : null}
            </div>
            <div className="pq-attraction-summary">
              <h4>{att.title}</h4>
              <p>{att.summary}</p>
            </div>
          </button>

          {isOpen ? (
            <div className="pq-attraction-detail">
              <div>
                <strong>{ui.whatToDo}</strong>
                <p>{att.whatToDo}</p>
              </div>
              {att.tip ? (
                <div>
                  <strong>{ui.tip}</strong>
                  <p>{att.tip}</p>
                </div>
              ) : null}
            </div>
          ) : null}
        </article>
      );
    });

  return (
    <div
      ref={stageRef}
      className={`pq-world-stage pq-world--${chapter.id} ${stageClass} ${memorialMode ? 'is-memorial' : ''} ${reducedMotion ? 'is-reduced' : ''}`}
      data-world-id={chapter.id}
      data-world-motion="cinematic-v2"
      data-render-tier={tier}
      style={{
        '--pq-world-bg': theme.bg,
        '--pq-world-accent': theme.accent,
        '--pq-world-gold': theme.gold,
        '--wes-hero-track': theme.heroTrack,
      }}
    >
      {/* Persistent Slim Top Return / Navigation Bar with live Scroll Progress Hairline */}
      <header className="pq-world-topbar">
        <button type="button" className="pq-world-back-btn" onClick={onReturnToMap}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{ui.backToMap}</span>
        </button>

        <div className="pq-world-topbar-title">
          <span className="pq-world-code">{chapter.code}</span>
          <span>{copy.name}</span>
        </div>

        <button type="button" className="pq-world-exit-btn" onClick={onExitToGateway}>
          <span>{ui.toGateway}</span>
          <ArrowUpRight size={15} aria-hidden="true" />
        </button>
        <div className="pq-world-progress-line" aria-hidden="true">
          <span ref={progressFillRef} style={{ transform: 'scaleX(0)' }} />
        </div>
      </header>

      {/* Scrollable Inner World Container (data-lenis-prevent -> zero page scroll hijacking!) */}
      <div ref={scrollRef} className="pq-world-scroll" data-lenis-prevent>
        {/* A. Pinned Signature Cinematic Arrival Hero (distinct choreography per world!) */}
        <div ref={heroTrackRef} className="pq-world-hero-track" data-world-section="overview">
          <section ref={heroHostRef} className="pq-world-hero pq-world-sticky-hero">
            <div className="pq-world-hero-cam">
              {heroImgProps ? (
                <img
                  src={heroImgProps.src}
                  srcSet={heroImgProps.srcSet}
                  sizes={heroImgProps.sizes}
                  alt={copy.name}
                  className="pq-world-hero-img"
                  style={{ objectPosition: heroMedia?.defaultPosition || '50% 50%' }}
                />
              ) : null}
            </div>

            <div className="pq-world-hero-wash" aria-hidden="true" />
            <canvas ref={heroCanvasRef} className="pq-world-hero-canvas" aria-hidden="true" />

            {/* Bespoke Aerial Catenary Cable-Car SVG strictly for World 05 (Hòn Thơm) */}
            {isCableWorld ? (
              <svg className="pq-cable-overlay" viewBox="0 0 1000 320" preserveAspectRatio="none" aria-hidden="true">
                <path
                  ref={cablePathRef}
                  d="M 40 230 Q 500 58 960 156"
                  fill="none"
                  stroke="rgba(255, 238, 198, 0.56)"
                  strokeWidth="2"
                  strokeDasharray="6 6"
                />
                <g ref={cableCabinRef} transform="translate(120, 195)">
                  <line x1="0" y1="0" x2="0" y2="18" stroke="#f5efe1" strokeWidth="2" />
                  <rect x="-15" y="18" width="30" height="19" rx="5" fill="#e7ad68" stroke="#082c3f" strokeWidth="2" />
                  <rect x="-10" y="22" width="20" height="7" rx="2" fill="#0d4a5d" />
                </g>
              </svg>
            ) : null}

            <div className="pq-world-hero-scrim" aria-hidden="true" />

            <div className="pq-world-hero-content">
              <span className="pq-world-eyebrow">
                {chapter.code} · {copy.subtitle}
              </span>
              <h2 className="pq-world-headline">{copy.headline}</h2>
              <p className="pq-world-intro">{copy.intro}</p>
              {ui.motionLabel[chapter.id] ? (
                <p className="pq-world-motion-caption">{ui.motionLabel[chapter.id]}</p>
              ) : null}

              {/* Interactive Journey / Cable-Car / Tide Controller synced smoothly with Scroll */}
              <div className="pq-world-journey-control">
                <div className="pq-journey-labels">
                  {controlLabels.map((lbl, idx) => (
                    <button
                      key={lbl}
                      type="button"
                      className={journeyIdx === idx ? 'is-active' : ''}
                      onClick={() => handleManualJourney(idx * 0.5)}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
                <input
                  ref={journeyRangeRef}
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  defaultValue="0.14"
                  onChange={(e) => handleManualJourney(Number(e.target.value))}
                  aria-label={copy.subtitle}
                  className="pq-journey-range"
                />
              </div>

              <button
                type="button"
                className="pq-world-scroll-cue"
                onClick={() => jumpToSection('attractions')}
              >
                <span>{ui.navAttractions}</span>
                <ChevronDown size={15} aria-hidden="true" />
              </button>
            </div>
          </section>
        </div>

        {/* B. Identity Strip & Compact World Section Jump Bar */}
        <div className="pq-world-identity-bar">
          <div className="pq-world-audience">
            <Compass size={15} aria-hidden="true" />
            <span>
              <strong>{ui.audienceLabel}:</strong> {copy.audience}
            </span>
          </div>
          <nav className="pq-world-section-nav" aria-label={copy.name}>
            <button type="button" onClick={() => jumpToSection('attractions')}>
              <Landmark size={14} aria-hidden="true" />
              <span>{ui.navAttractions}</span>
            </button>
            <button type="button" onClick={() => jumpToSection('experiences')}>
              <Sparkles size={14} aria-hidden="true" />
              <span>{ui.navExperiences}</span>
            </button>
            <button type="button" onClick={() => jumpToSection('culinary')}>
              <Utensils size={14} aria-hidden="true" />
              <span>{ui.navCulinary}</span>
            </button>
            <button type="button" onClick={() => jumpToSection('commerce')}>
              <MapPin size={14} aria-hidden="true" />
              <span>{ui.navServices}</span>
            </button>
          </nav>
        </div>

        {/* C. Interactive Attraction Discovery (Horizontal Reel for coastal/island worlds; Editorial Grid for Nam đảo & Hòn Thơm) */}
        {isHorizontalAttrWorld ? (
          <div className="pq-attr-sticky-track" data-world-section="attractions">
            <section className="pq-attr-sticky-stage">
              <div className="pq-world-section-head">
                <span className="pq-section-kicker">01 · {ui.navAttractions}</span>
                <h3>{ui.attractionsTitle}</h3>
              </div>
              <div ref={attrViewportRef} className="pq-attr-reel-viewport">
                <div ref={attrTrackRef} className="pq-attr-reel-track">
                  {renderAttractionCards(true)}
                </div>
              </div>
            </section>
          </div>
        ) : (
          <section className="pq-world-section pq-reveal-band" data-world-section="attractions">
            <div className="pq-world-section-head">
              <span className="pq-section-kicker">01 · {ui.navAttractions}</span>
              <h3>{ui.attractionsTitle}</h3>
            </div>
            <div className="pq-attractions-grid">{renderAttractionCards(false)}</div>
          </section>
        )}

        {/* D. Immersive Experiences */}
        <section className="pq-world-section pq-experiences-band pq-reveal-band" data-world-section="experiences">
          <div className="pq-world-section-head">
            <span className="pq-section-kicker">02 · {ui.navExperiences}</span>
            <h3>{ui.experiencesTitle}</h3>
          </div>
          <ol className="pq-experience-list">
            {(copy.experiences || []).map((exp, idx) => (
              <li key={exp.title || idx} className="pq-experience-item">
                <span className="pq-exp-num">{String(idx + 1).padStart(2, '0')}</span>
                <div>
                  <h4>{exp.title}</h4>
                  <p>{exp.detail || exp.summary}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* E. Integrated Culinary Discovery */}
        <section className="pq-world-section pq-reveal-band" data-world-section="culinary">
          <div className="pq-world-section-head">
            <span className="pq-section-kicker">03 · {ui.navCulinary}</span>
            <h3>{ui.culinaryTitle}</h3>
            {chapter.id === 'hon-gam-ghi' ? (
              <p className="pq-section-note">{ui.culinaryNote}</p>
            ) : null}
          </div>

          <div className="pq-flavors-grid">
            {(copy.flavors || []).map((fl) => {
              const isOpen = expandedFlavorId === fl.id;
              const media = getPhuQuocMedia(fl.mediaId);
              const imgProps = media
                ? getResponsiveImageProps(media, { preset: 'card', priority: false })
                : null;
              return (
                <article key={fl.id} className={`pq-flavor-card ${isOpen ? 'is-open' : ''}`}>
                  <button
                    type="button"
                    className="pq-flavor-trigger"
                    onClick={() => setExpandedFlavorId(isOpen ? null : fl.id)}
                    aria-expanded={isOpen}
                  >
                    <div className="pq-flavor-media">
                      {imgProps ? (
                        <img
                          src={imgProps.src}
                          srcSet={imgProps.srcSet}
                          sizes={imgProps.sizes}
                          alt={fl.name}
                          loading="lazy"
                          decoding="async"
                        />
                      ) : null}
                    </div>
                    <div className="pq-flavor-head">
                      <h4>{fl.name}</h4>
                      <p>{fl.summary}</p>
                    </div>
                  </button>

                  {isOpen ? (
                    <dl className="pq-flavor-meta">
                      {fl.ingredients ? (<div><dt>{ui.ingredients}</dt><dd>{fl.ingredients}</dd></div>) : null}
                      {fl.taste ? (<div><dt>{ui.taste}</dt><dd>{fl.taste}</dd></div>) : null}
                      {fl.howToEnjoy ? (<div><dt>{ui.enjoy}</dt><dd>{fl.howToEnjoy}</dd></div>) : null}
                      {fl.allergy ? (<div><dt>{ui.allergy}</dt><dd>{fl.allergy}</dd></div>) : null}
                      {fl.where ? (<div><dt>{ui.area}</dt><dd>{fl.where}</dd></div>) : null}
                    </dl>
                  ) : null}
                </article>
              );
            })}
          </div>
        </section>

        {/* F. Contextual Live Commerce */}
        <section className="pq-world-section pq-commerce-band pq-reveal-band" data-world-section="commerce">
          <div className="pq-world-section-head">
            <span className="pq-section-kicker">04 · {ui.navServices}</span>
            <h3>{ui.servicesTitle}</h3>
            <p className="pq-section-note">{ui.servicesSubtitle}</p>
          </div>

          {catalogLoading ? (
            <p className="pq-catalog-loading">{ui.loadingCatalog}</p>
          ) : matchedProducts.length > 0 ? (
            <div className="pq-world-products-grid">
              {matchedProducts.slice(0, 6).map((item) => (
                <PremiumProductCard
                  key={item.id || item.slug}
                  product={item}
                  locale={locale}
                />
              ))}
            </div>
          ) : (
            <div className="pq-world-commerce-fallback">
              <h4>{ui.fallbackTitle}</h4>
              <p>{ui.fallbackBody}</p>
              <div className="pq-fallback-actions">
                <Link
                  to={marketplaceEnabled ? marketplacePath({ destination: 'phu-quoc' }) : PHU_QUOC_SERVICES_HREF}
                  className="pq-world-btn-primary"
                >
                  {ui.allServices}
                </Link>
                {onOpenConsultModal ? (
                  <button
                    type="button"
                    className="pq-world-btn-secondary"
                    onClick={onOpenConsultModal}
                  >
                    {ui.consultBtn}
                  </button>
                ) : null}
              </div>
            </div>
          )}
        </section>

        {/* G. Connected Worlds & Cinematic Return to Living Island Map */}
        <section className="pq-world-return-band pq-reveal-band">
          {connectedWorlds.length > 0 ? (
            <div className="pq-connected-worlds">
              <span className="pq-section-kicker">{ui.connectedTitle}</span>
              <div className="pq-connected-grid">
                {connectedWorlds.map((cw) => {
                  const cwCopy = cw.copy[locale] || cw.copy.ko;
                  const cwMedia = getPhuQuocMedia(cw.heroMediaId);
                  return (
                    <button
                      key={cw.id}
                      type="button"
                      className="pq-connected-card"
                      onClick={() => onSwitchWorld?.(cw.id)}
                    >
                      {cwMedia ? (
                        <img
                          src={getPhuQuocMediaSrc(cw.heroMediaId)}
                          alt={cwCopy.name}
                          loading="lazy"
                        />
                      ) : null}
                      <div>
                        <span>{cw.code} · {cwCopy.subtitle}</span>
                        <strong>{cwCopy.name}</strong>
                      </div>
                      <ArrowUpRight size={18} aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="pq-return-cta-panel">
            <h3>{ui.returnBannerTitle}</h3>
            <p>{ui.returnBannerBody}</p>
            <div className="pq-return-actions">
              <button type="button" className="pq-world-btn-primary" onClick={onReturnToMap}>
                <ArrowLeft size={16} aria-hidden="true" />
                <span>{ui.backToMap}</span>
              </button>
              <button type="button" className="pq-world-btn-secondary" onClick={onExitToGateway}>
                <span>{ui.toGateway}</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </button>
            </div>
            <p className="pq-world-media-note">{ui.mediaNote}</p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default WorldExperienceStage;
