import React, { useState } from 'react';
import { Header, ActiveModal } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { HeroToAboutWave, BottomWhiteWave } from './components/Ornaments';
import { AboutSection } from './components/AboutSection';
import { PartnersCarousel } from './components/PartnersCarousel';
import { Footer } from './components/Footer';
import { InteractiveModals } from './components/InteractiveModals';
import { OrderCartPage } from './components/OrderCartPage';
import { Lang } from './i18n/translations';

export default function App() {
  const [lang, setLang] = useState<Lang>('sw');
  const [page, setPage] = useState<'home' | 'shop'>('home');
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);

  const handleOpenModal = (next: ActiveModal) => {
    if (next === 'courses') {
      setActiveModal(null);
      setPage('shop');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setActiveModal(next);
  };

  const handleSelectCard = (cardId: 'tzs' | 'oda') => {
    if (cardId === 'oda') {
      setActiveModal(null);
      setPage('shop');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setActiveModal({ type: 'partner', cardId });
  };

  const handleNavigateHome = (scrollTo?: 'about' | 'partners') => {
    setPage('home');
    if (scrollTo) {
      setTimeout(() => {
        document.getElementById(scrollTo)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLearnMore = () => {
    const aboutEl = document.getElementById('about');
    if (aboutEl) {
      aboutEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#555352]">
      <Header
        lang={lang}
        currentPage={page}
        onChangeLang={setLang}
        onNavigateHome={handleNavigateHome}
        onOpenModal={handleOpenModal}
      />

      <main className="flex-1">
        {page === 'shop' ? (
          <OrderCartPage
            lang={lang}
            onNavigateHome={handleNavigateHome}
          />
        ) : (
          <>
            <HeroSection lang={lang} onLearnMore={handleLearnMore} />

            <PartnersCarousel
              lang={lang}
              onSelectPartner={handleSelectCard}
            />

            <HeroToAboutWave />

            <AboutSection
              lang={lang}
              onPlayVideo={() => setActiveModal('video')}
              onSeeMore={() => setActiveModal('coaches')}
            />

            <BottomWhiteWave />
          </>
        )}
      </main>

      <Footer
        lang={lang}
        onNavigateHome={handleNavigateHome}
        onOpenModal={handleOpenModal}
      />

      <InteractiveModals
        lang={lang}
        activeModal={activeModal}
        onClose={() => setActiveModal(null)}
        onSwitchModal={handleOpenModal}
      />
    </div>
  );
}
