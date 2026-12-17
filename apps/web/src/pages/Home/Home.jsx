import React, { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import HeroBanner from './sections/HeroBanner/HeroBanner';
import { scheduleScrollTriggerRefresh } from '../../features/destinations/components/DaNang/ViewportLazySection';
import {
  lazyWithRetry,
  ViewportSceneController,
  useRenderingTier,
  releaseResponsiveImageListeners,
} from '../../core/performance';
import './Home.css';

if (typeof window !== 'undefined' && gsap && ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
}

const loadProductCollection = () => import('./sections/ProductCollection/ProductCollection');
const loadDestinationNavigation = () => import('./sections/DestinationNavigation/DestinationNavigation');
const loadSignatureJourneys = () => import('./sections/SignatureJourneys/SignatureJourneys');
const loadTravelStyleDiscovery = () => import('../../features/commerce/TravelStyleDiscovery');
const loadPremiumServices = () => import('./sections/PremiumServices/PremiumServices');
const loadWhyChooseUs = () => import('./sections/WhyChooseUs/WhyChooseUs');
const loadTravelReviews = () => import('./sections/TravelReviews/TravelReviews');

const ProductCollection = lazyWithRetry(loadProductCollection);
const DestinationNavigation = lazyWithRetry(loadDestinationNavigation);
const SignatureJourneys = lazyWithRetry(loadSignatureJourneys);
const TravelStyleDiscovery = lazyWithRetry(loadTravelStyleDiscovery);
const PremiumServices = lazyWithRetry(loadPremiumServices);
const WhyChooseUs = lazyWithRetry(loadWhyChooseUs);
const TravelReviews = lazyWithRetry(loadTravelReviews);

const HOME_SCENE_ORDER = Object.freeze([
  'hero',
  'product-collection',
  'destinations',
  'signature-journeys',
  'travel-styles',
  'travel-services',
  'why-us',
  'traveler-stories',
]);

const Home = ({ onOpenQuoteModal, onSelectDestination }) => {
  const location = useLocation();
  const mainRef = useRef(null);
  const gsapContextsRef = useRef([]);
  const initializedRevealsRef = useRef(new Set());
  const { reducedMotion } = useRenderingTier();

  // Release Blink HTMLImageElement::ViewportChangeListener BEFORE React detaches DOM nodes
  useLayoutEffect(() => {
    const mainEl = mainRef.current;
    return () => {
      releaseResponsiveImageListeners(mainEl);
    };
  }, []);

  // Cleanup all GSAP reveal contexts on route exit
  useEffect(() => {
    const contexts = gsapContextsRef.current;
    const revealed = initializedRevealsRef.current;
    return () => {
      contexts.forEach((ctx) => {
        try {
          ctx.revert?.();
        } catch {
          // Ignore teardown errors
        }
      });
      contexts.length = 0;
      revealed.clear();
    };
  }, []);

  // Attach one-shot GSAP reveals cleanly right after each progressive section resolves
  const handleSectionMounted = useCallback(
    (sectionId) => {
      scheduleScrollTriggerRefresh(160);
      if (reducedMotion || !mainRef.current || initializedRevealsRef.current.has(sectionId)) {
        return;
      }

      if (sectionId === 'destinations') {
        const trigger = mainRef.current.querySelector('#destinations');
        if (!trigger) return;
        initializedRevealsRef.current.add(sectionId);
        const ctx = gsap.context(() => {
          const headerTargets = trigger.querySelectorAll('.cinematic-dest-header, .cinematic-dest-toolbar');
          const cards = trigger.querySelectorAll('.cinematic-dest-card');
          if (headerTargets.length) {
            gsap.from(headerTargets, {
              opacity: 0,
              y: 14,
              stagger: 0.06,
              duration: 0.52,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
              scrollTrigger: { trigger, start: 'top 86%', once: true },
            });
          }
          if (cards.length) {
            gsap.from(cards, {
              opacity: 0,
              y: 18,
              stagger: 0.06,
              duration: 0.56,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
              scrollTrigger: { trigger, start: 'top 86%', once: true },
            });
          }
        }, trigger);
        gsapContextsRef.current.push(ctx);
      } else if (sectionId === 'travel-services') {
        const howSec = mainRef.current.querySelector('#travel-services');
        if (!howSec) return;
        initializedRevealsRef.current.add(sectionId);
        const ctx = gsap.context(() => {
          const stepsList = howSec.querySelector('.how-it-works-steps');
          const tl = gsap.timeline({
            scrollTrigger: { trigger: howSec, start: 'top 84%', once: true },
          });
          const header = howSec.querySelector('.how-it-works-header');
          if (header) {
            tl.from(header, {
              opacity: 0,
              y: 14,
              duration: 0.48,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
            });
          }
          if (stepsList) {
            tl.fromTo(
              stepsList,
              { '--line-scale': 0 },
              { '--line-scale': 1, duration: 0.55, ease: 'power2.out' },
              '-=0.2'
            );
          }
          const visuals = howSec.querySelectorAll('.how-step-visual');
          if (visuals.length) {
            tl.from(
              visuals,
              {
                opacity: 0,
                scale: 0.86,
                duration: 0.44,
                stagger: 0.12,
                ease: 'power2.out',
                clearProps: 'transform,opacity',
              },
              '-=0.45'
            );
          }
          const texts = howSec.querySelectorAll('.how-step-title, .how-step-desc');
          if (texts.length) {
            tl.from(
              texts,
              {
                opacity: 0,
                y: 10,
                duration: 0.38,
                stagger: 0.06,
                ease: 'power2.out',
                clearProps: 'transform,opacity',
              },
              '-=0.3'
            );
          }
          const cta = howSec.querySelector('.how-it-works-cta-wrap');
          if (cta) {
            tl.from(
              cta,
              {
                opacity: 0,
                y: 12,
                duration: 0.42,
                ease: 'power2.out',
                clearProps: 'transform,opacity',
              },
              '-=0.15'
            );
          }
        }, howSec);
        gsapContextsRef.current.push(ctx);
      }
    },
    [reducedMotion]
  );

  // Handle cross-page deep linking with hash (e.g. /#destinations, /#why-us)
  useEffect(() => {
    if (!location.hash) return undefined;
    const id = location.hash.replace('#', '');
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('superez:reveal-destination-sections', {
          detail: { targetId: id },
        })
      );
    }

    const scrollToTarget = () => {
      const el =
        document.querySelector(`[data-scene-controller="${id}"]`) || document.getElementById(id);
      if (!el) return;
      const headerOffset = 80;
      const elementPosition = el.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({
        top: Math.max(0, offsetPosition),
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    };

    const timer1 = setTimeout(scrollToTarget, 160);
    const timer2 = setTimeout(scrollToTarget, 520);
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [location.hash, reducedMotion]);

  return (
    <main ref={mainRef} className="home-page-main">
      {/* 01. Cinematic Hero with Instant Destination Search (Immediate LCP Priority) */}
      <HeroBanner onOpenQuoteModal={onOpenQuoteModal} />

      {/* 02. Core Service Categories (Progressive Near-Fold Discovery) */}
      <ViewportSceneController
        id="product-collection"
        minHeight="680px"
        mobileMinHeight="560px"
        background="#FFFFFF"
        tone="light"
        lookaheadMargin="800px 0px"
        mountMargin="240px 0px"
        preloadChunk={loadProductCollection}
        sceneOrder={HOME_SCENE_ORDER}
        onMount={handleSectionMounted}
      >
        <ProductCollection />
      </ViewportSceneController>

      {/* 03. Destination Discovery & Explore by Region (All 10 Vietnam Destinations) */}
      <ViewportSceneController
        id="destinations"
        minHeight="760px"
        mobileMinHeight="680px"
        background="#F8F5EE"
        tone="light"
        lookaheadMargin="900px 0px"
        mountMargin="260px 0px"
        preloadChunk={loadDestinationNavigation}
        sceneOrder={HOME_SCENE_ORDER}
        onMount={handleSectionMounted}
      >
        <DestinationNavigation
          onOpenQuoteModal={onOpenQuoteModal}
          onSelectDestination={onSelectDestination}
        />
      </ViewportSceneController>

      {/* 04. Signature Private Journeys */}
      <ViewportSceneController
        id="signature-journeys"
        minHeight="720px"
        mobileMinHeight="640px"
        background="#0C1B31"
        tone="dark"
        lookaheadMargin="1100px 0px"
        mountMargin="420px 0px"
        preloadChunk={loadSignatureJourneys}
        sceneOrder={HOME_SCENE_ORDER}
        onMount={handleSectionMounted}
      >
        <SignatureJourneys onOpenQuoteModal={onOpenQuoteModal} />
      </ViewportSceneController>

      {/* 05. Travel Style Discovery */}
      <ViewportSceneController
        id="travel-styles"
        minHeight="480px"
        mobileMinHeight="440px"
        background="#F8F5EE"
        tone="light"
        lookaheadMargin="1000px 0px"
        mountMargin="380px 0px"
        preloadChunk={loadTravelStyleDiscovery}
        sceneOrder={HOME_SCENE_ORDER}
        onMount={handleSectionMounted}
      >
        <TravelStyleDiscovery />
      </ViewportSceneController>

      {/* 06. The Art of Private Travel — Premium Services Editorial Experience */}
      <ViewportSceneController
        id="travel-services"
        minHeight="620px"
        mobileMinHeight="560px"
        background="#FFFFFF"
        tone="light"
        lookaheadMargin="1000px 0px"
        mountMargin="380px 0px"
        preloadChunk={loadPremiumServices}
        sceneOrder={HOME_SCENE_ORDER}
        onMount={handleSectionMounted}
      >
        <PremiumServices onOpenQuoteModal={onOpenQuoteModal} />
      </ViewportSceneController>

      {/* 07. Why Super EZ Tour */}
      <ViewportSceneController
        id="why-us"
        minHeight="680px"
        mobileMinHeight="600px"
        background="#0B192E"
        tone="dark"
        lookaheadMargin="1000px 0px"
        mountMargin="380px 0px"
        preloadChunk={loadWhyChooseUs}
        sceneOrder={HOME_SCENE_ORDER}
        onMount={handleSectionMounted}
      >
        <WhyChooseUs onOpenQuoteModal={onOpenQuoteModal} />
      </ViewportSceneController>

      {/* 08. Traveler Stories & Authentic Customer Reviews */}
      <ViewportSceneController
        id="traveler-stories"
        minHeight="620px"
        mobileMinHeight="540px"
        background="#F8F5EE"
        tone="light"
        lookaheadMargin="1000px 0px"
        mountMargin="380px 0px"
        preloadChunk={loadTravelReviews}
        sceneOrder={HOME_SCENE_ORDER}
        onMount={handleSectionMounted}
      >
        <TravelReviews onOpenQuoteModal={onOpenQuoteModal} />
      </ViewportSceneController>
    </main>
  );
};

export default Home;
