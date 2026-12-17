import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Header, ActiveModal } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { HeroToAboutWave, BottomWhiteWave } from './components/Ornaments';
import { AboutSection } from './components/AboutSection';
import { PartnersCarousel } from './components/PartnersCarousel';
import { Footer } from './components/Footer';
import { InteractiveModals } from './components/InteractiveModals';
import { OrderCartPage } from './components/OrderCartPage';
import { AdminPage } from './components/AdminPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { auth } from './lib/firebase';
import { Lang } from './i18n/translations';

export default function App() {
  const [lang, setLang] = useState<Lang>('en');
  const [page, setPage] = useState<'home' | 'shop' | 'admin'>('home');
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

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

  const handleNavigateAdmin = () => {
    setActiveModal(null);
    setPage('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateShop = () => {
    setActiveModal(null);
    setPage('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLearnMore = () => {
    const aboutEl = document.getElementById('about');
    if (aboutEl) {
      aboutEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-white text-[#36312E]">
        <Header
          lang={lang}
          currentPage={page}
          onChangeLang={setLang}
          onNavigateHome={handleNavigateHome}
          onNavigateAdmin={handleNavigateAdmin}
          onOpenModal={handleOpenModal}
        />

        <main className="flex-1">
          {page === 'shop' ? (
            <OrderCartPage
              lang={lang}
              user={user}
              authReady={authReady}
              onNavigateHome={handleNavigateHome}
              onNavigateAdmin={handleNavigateAdmin}
            />
          ) : page === 'admin' ? (
            <AdminPage
              lang={lang}
              user={user}
              authReady={authReady}
              onNavigateShop={handleNavigateShop}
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
          onNavigateAdmin={handleNavigateAdmin}
          onOpenModal={handleOpenModal}
        />

        <InteractiveModals
          lang={lang}
          activeModal={activeModal}
          onClose={() => setActiveModal(null)}
          onSwitchModal={handleOpenModal}
        />
      </div>
    </ErrorBoundary>
  );
}
