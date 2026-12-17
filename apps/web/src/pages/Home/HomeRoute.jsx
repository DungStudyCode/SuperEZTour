import React from 'react';
import Header from '../../components/layout/Header/Header';
import Home from './Home';
import { useConsultation } from '../../context/ConsultationContext';
import { lazyWithRetry, ViewportSceneController } from '../../core/performance';

const loadFooter = () => import('../../components/layout/Footer/Footer');
const Footer = lazyWithRetry(loadFooter);

const HomeRoute = () => {
  const { openNewConsultation } = useConsultation();

  return (
    <>
      <Header hideScrollProgress onOpenQuoteModal={(opts) => openNewConsultation(opts || { source: 'navbar' })} />
      <Home
        onOpenQuoteModal={openNewConsultation}
        onSelectDestination={(destId) =>
          openNewConsultation({ source: 'destination-card', destinationId: destId })
        }
      />
      <ViewportSceneController
        id="site-footer"
        minHeight="360px"
        mobileMinHeight="420px"
        background="#061426"
        tone="dark"
        lookaheadMargin="1000px 0px"
        mountMargin="500px 0px"
        preloadChunk={loadFooter}
      >
        <Footer onOpenQuoteModal={(opts) => openNewConsultation(opts || { source: 'footer' })} />
      </ViewportSceneController>
    </>
  );
};

export default HomeRoute;
