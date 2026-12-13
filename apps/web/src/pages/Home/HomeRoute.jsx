import React from 'react';
import Header from '../../components/layout/Header/Header';
import Footer from '../../components/layout/Footer/Footer';
import Home from './Home';
import { useConsultation } from '../../context/ConsultationContext';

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
      <Footer onOpenQuoteModal={(opts) => openNewConsultation(opts || { source: 'footer' })} />
    </>
  );
};

export default HomeRoute;
