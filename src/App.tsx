import React, { useState, useEffect } from 'react';
import { onIdTokenChanged, User } from 'firebase/auth';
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
    const unsubscribe = onIdTokenChanged(auth, (currentUser) => {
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

        {/* Fixed Bottom-Right Floating WhatsApp Button (Stays Pinned on Scroll) */}
        <button
          type="button"
          onClick={() => handleOpenModal('social-whatsapp')}
          aria-label="ARTIVO WhatsApp"
          title="WhatsApp"
          className="fixed bottom-5 right-5 z-40 w-13 h-13 rounded-full bg-[#25D366] hover:bg-[#1BA952] text-white flex items-center justify-center shadow-lg hover:scale-105 transition-all duration-200 cursor-pointer ring-4 ring-white/85"
        >
          <svg viewBox="0 0 24 24" className="w-7 h-7" fill="currentColor" aria-hidden="true">
            <path d="M12.04 2C6.51 2 2 6.48 2 12c0 1.93.55 3.79 1.59 5.4L2.5 21.5l4.23-1.08A10.02 10.02 0 0 0 12.04 22C17.56 22 22 17.52 22 12S17.56 2 12.04 2Zm5.84 14.2c-.25.7-1.45 1.34-2 1.42-.52.08-1.18.11-1.91-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5-4.38-5.15-4.58-.15-.2-1.23-1.63-1.23-3.11 0-1.48.78-2.2 1.05-2.5.28-.3.6-.38.8-.38h.58c.19 0 .44-.07.69.53.25.6.86 2.1.94 2.25.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.53-.15.15-.31.31-.13.61.18.3.79 1.3 1.7 2.11 1.17 1.04 2.15 1.36 2.45 1.51.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.68-.15.28.1 1.75.83 2.05.98.3.15.5.23.58.35.07.13.07.73-.18 1.43Z" />
          </svg>
        </button>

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
