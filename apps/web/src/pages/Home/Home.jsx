import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import HeroBanner from './sections/HeroBanner/HeroBanner';
import ProductCollection from './sections/ProductCollection/ProductCollection';
import DestinationNavigation from './sections/DestinationNavigation/DestinationNavigation';
import SignatureJourneys from './sections/SignatureJourneys/SignatureJourneys';
import TravelStyleDiscovery from '../../features/commerce/TravelStyleDiscovery';
import FeaturedAccommodationPlacement from '../../features/commerce/components/FeaturedAccommodationPlacement';
import PremiumServices from './sections/PremiumServices/PremiumServices';
import WhyChooseUs from './sections/WhyChooseUs/WhyChooseUs';
import TravelReviews from './sections/TravelReviews/TravelReviews';
import './Home.css';

if (typeof window !== 'undefined' && gsap && ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
}

const Home = ({ onOpenQuoteModal, onSelectDestination }) => {
  const location = useLocation();
  const mainRef = useRef(null);

  // Unified One-Shot Scroll Reveal Coordinator (Lenis-compatible, reduced-motion safe, never resets on KO/VI)
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !mainRef.current) return undefined;

    let ctx;
    try {
      ctx = gsap.context(() => {
        const reveal = (triggerSel, targetSel, vars = {}) => {
          const trigger = mainRef.current?.querySelector(triggerSel);
          const targets = trigger ? trigger.querySelectorAll(targetSel) : [];
          if (!trigger || !targets.length) return;
          gsap.from(targets, {
            opacity: 0,
            y: 18,
            duration: 0.56,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger,
              start: 'top 86%',
              once: true,
            },
            ...vars,
          });
        };

        // 03. Product Navigation (#product-collection) manages its own P01 GSAP Timeline (MOTION-03)

        // 04. Destination Discovery — header & cards reveal
        reveal('#destinations', '.cinematic-dest-header, .cinematic-dest-toolbar', { y: 14, stagger: 0.06, duration: 0.52 });
        reveal('#destinations', '.cinematic-dest-card', { y: 18, stagger: 0.06, duration: 0.56 });

        // 05. Signature Journeys (#signature-journeys) manages its own S01 GSAP Timeline + SplitText (MOTION-05)

        // 06. How It Works (3 Steps) — sequential 01 -> 02 -> 03 + connecting line + CTA
        const howSec = mainRef.current?.querySelector('#travel-services');
        if (howSec) {
          const stepsList = howSec.querySelector('.how-it-works-steps');
          const tl = gsap.timeline({
            scrollTrigger: { trigger: howSec, start: 'top 84%', once: true },
          });
          tl.from(howSec.querySelector('.how-it-works-header'), {
            opacity: 0, y: 14, duration: 0.48, ease: 'power2.out', clearProps: 'transform,opacity',
          });
          if (stepsList) {
            tl.fromTo(stepsList, { '--line-scale': 0 }, {
              '--line-scale': 1, duration: 0.55, ease: 'power2.out',
            }, '-=0.2');
          }
          tl.from(howSec.querySelectorAll('.how-step-visual'), {
            opacity: 0, scale: 0.86, duration: 0.44, stagger: 0.12, ease: 'power2.out', clearProps: 'transform,opacity',
          }, '-=0.45')
          .from(howSec.querySelectorAll('.how-step-title, .how-step-desc'), {
            opacity: 0, y: 10, duration: 0.38, stagger: 0.06, ease: 'power2.out', clearProps: 'transform,opacity',
          }, '-=0.3')
          .from(howSec.querySelector('.how-it-works-cta-wrap'), {
            opacity: 0, y: 12, duration: 0.42, ease: 'power2.out', clearProps: 'transform,opacity',
          }, '-=0.15');
        }

        // Note: #traveler-stories (TravelReviews) and #why-us (WhyChooseUs) manage their own GSAP timelines
      }, mainRef);
    } catch (err) {
      console.warn('Home scroll reveal warning:', err);
    }

    return () => {
      if (ctx && typeof ctx.revert === 'function') ctx.revert();
    };
  }, []);

  // Handle cross-page deep linking with hash (e.g. /#destinations)
  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      const el = document.getElementById(id);
      if (el) {
        const timer = setTimeout(() => {
          const headerOffset = 80;
          const elementPosition = el.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth',
          });
        }, 150);
        return () => clearTimeout(timer);
      }
    }
  }, [location.hash]);

  return (
    <main ref={mainRef} className="home-page-main">
      {/* 01. Cinematic Hero with Instant Destination Search */}
      <HeroBanner onOpenQuoteModal={onOpenQuoteModal} />
      <ProductCollection />

      {/* 02. Destination Discovery & Explore by Region (All 10 Vietnam Destinations) */}
      <DestinationNavigation
        onOpenQuoteModal={onOpenQuoteModal}
        onSelectDestination={onSelectDestination}
      />

      {/* 03. Signature Private Journeys (BOBTOUR & Guideman Curated Itineraries) */}
      <SignatureJourneys onOpenQuoteModal={onOpenQuoteModal} />
      <FeaturedAccommodationPlacement placement="homepage" />
      <TravelStyleDiscovery />

      {/* 04. The Art of Private Travel — Premium Services Editorial Experience */}
      <PremiumServices onOpenQuoteModal={onOpenQuoteModal} />

      {/* 06. Why Super EZ Tour (BOBTOUR & Guideman Value Comparison Matrix) */}
      <WhyChooseUs onOpenQuoteModal={onOpenQuoteModal} />

      {/* 07. Traveler Stories & Authentic Customer Reviews */}
      <TravelReviews onOpenQuoteModal={onOpenQuoteModal} />
    </main>
  );
};

export default Home;
