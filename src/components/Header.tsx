import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { ArtivoLogoMark } from './Ornaments';
import { Lang, TRANSLATIONS } from '../i18n/translations';

export type ActiveModal =
  | null
  | 'video'
  | 'courses'
  | 'testimonials'
  | 'blog'
  | 'contacts'
  | 'coaches'
  | 'social-whatsapp'
  | { type: 'partner'; cardId: 'tzs' | 'oda' };

interface HeaderProps {
  lang: Lang;
  currentPage?: 'home' | 'shop' | 'admin';
  onChangeLang: (lang: Lang) => void;
  onNavigateHome: (scrollTo?: 'about' | 'partners') => void;
  onNavigateAdmin: () => void;
  onOpenModal: (modal: ActiveModal) => void;
}

export function Header({
  lang,
  currentPage = 'home',
  onChangeLang,
  onNavigateHome,
  onNavigateAdmin,
  onOpenModal,
}: HeaderProps) {
  const [aboutOpen, setAboutOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setAboutOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const goSection = (id: 'about' | 'partners') => {
    setAboutOpen(false);
    setMobileMenuOpen(false);
    onNavigateHome(id);
  };

  return (
    <header className="w-full bg-white relative z-30">
      <div className="max-w-[1220px] mx-auto px-6 lg:px-10 pt-5 pb-3">
        {/* Top Row: Email | Centered Logo | Language Switch + Social Circles */}
        <div className="flex items-center justify-between gap-4">
          {/* Left: Email */}
          <div className="flex-1 hidden md:flex items-center">
            <a
              href={`mailto:${t.email}`}
              className="text-[13px] font-medium text-[#5C5551] hover:text-[#36312E] transition-colors whitespace-nowrap"
            >
              {t.email}
            </a>
          </div>

          {/* Center: ARTIVO Logo Mark + Wordmark */}
          <button
            type="button"
            onClick={() => onNavigateHome()}
            className="flex flex-col items-center text-center group mx-auto md:mx-0 shrink-0 cursor-pointer"
          >
            <ArtivoLogoMark className="w-[40px] h-[24px] mb-0.5 transition-transform duration-200 group-hover:scale-105" />
            <span className="font-serif text-[21px] sm:text-[23px] leading-tight tracking-[0.04em] text-[#36312E] font-bold whitespace-nowrap">
              <span className="text-[#C91E3E]">A</span>RTIVO
            </span>
          </button>

          {/* Right: Language Toggle + Social Icons + Mobile Menu Toggle */}
          <div className="flex-1 flex items-center justify-end gap-2.5 sm:gap-3">
            {/* Language Switcher: EN · SW · IT · FR */}
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center rounded-full bg-[#FFE8D4] p-0.5 border border-[#D9826C]/50"
            >
              {(['en', 'sw', 'it', 'fr'] as Lang[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLang(code)}
                  className={`px-2 py-1 text-[10.5px] font-bold rounded-full transition-colors cursor-pointer whitespace-nowrap uppercase ${
                    lang === code
                      ? 'bg-[#D9826C] text-white shadow-xs'
                      : 'text-[#5C5551] hover:text-[#36312E]'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            <div className="flex items-center">
              <button
                type="button"
                onClick={() => onOpenModal('social-whatsapp')}
                aria-label="ARTIVO WhatsApp"
                title="WhatsApp"
                className="w-7 h-7 rounded-full bg-[#25D366] hover:bg-[#1BA952] text-white flex items-center justify-center transition-colors duration-200 cursor-pointer shadow-xs"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
                  <path d="M12.04 2C6.51 2 2 6.48 2 12c0 1.93.55 3.79 1.59 5.4L2.5 21.5l4.23-1.08A10.02 10.02 0 0 0 12.04 22C17.56 22 22 17.52 22 12S17.56 2 12.04 2Zm5.84 14.2c-.25.7-1.45 1.34-2 1.42-.52.08-1.18.11-1.91-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5-4.38-5.15-4.58-.15-.2-1.23-1.63-1.23-3.11 0-1.48.78-2.2 1.05-2.5.28-.3.6-.38.8-.38h.58c.19 0 .44-.07.69.53.25.6.86 2.1.94 2.25.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.53-.15.15-.31.31-.13.61.18.3.79 1.3 1.7 2.11 1.17 1.04 2.15 1.36 2.45 1.51.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.68-.15.28.1 1.75.83 2.05.98.3.15.5.23.58.35.07.13.07.73-.18 1.43Z" />
                </svg>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? t.modals.close : 'Menu'}
              className="md:hidden p-2 text-[#36312E] hover:text-[#D9826C] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Navigation Row (Desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center justify-center gap-8 mt-6 pb-2 text-[13.5px] font-semibold text-[#36312E]"
        >
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setAboutOpen((v) => !v)}
              aria-expanded={aboutOpen}
              className="inline-flex items-center gap-1 hover:text-[#C46A54] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t.nav.about}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${aboutOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {aboutOpen && (
              <div className="absolute left-0 top-full mt-2 w-48 rounded-xl bg-white border border-[#E5CFC0] shadow-md py-1.5 z-50">
                <button
                  type="button"
                  onClick={() => goSection('about')}
                  className="w-full text-left px-4 py-2 text-[13px] text-[#36312E] hover:bg-[#FFEFE0] transition-colors cursor-pointer"
                >
                  {t.nav.aboutIntro}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAboutOpen(false);
                    onOpenModal('coaches');
                  }}
                  className="w-full text-left px-4 py-2 text-[13px] text-[#36312E] hover:bg-[#FFEFE0] transition-colors cursor-pointer"
                >
                  {t.nav.aboutObjectives}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAboutOpen(false);
                    onOpenModal('video');
                  }}
                  className="w-full text-left px-4 py-2 text-[13px] text-[#36312E] hover:bg-[#FFEFE0] transition-colors cursor-pointer"
                >
                  {t.nav.aboutFilm}
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => goSection('partners')}
            className="hover:text-[#C46A54] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.nav.features}
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('courses')}
            className={`hover:text-[#C46A54] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentPage === 'shop' ? 'text-[#C46A54] underline decoration-[#D9826C] decoration-2 underline-offset-4' : ''
            }`}
          >
            {t.nav.marketplace}
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('testimonials')}
            className="hover:text-[#C46A54] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.nav.users}
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('blog')}
            className="hover:text-[#C46A54] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.nav.security}
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('contacts')}
            className="hover:text-[#C46A54] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.nav.contacts}
          </button>
          <button
            type="button"
            onClick={onNavigateAdmin}
            className={`hover:text-[#C46A54] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentPage === 'admin' ? 'text-[#C46A54] underline decoration-[#D9826C] decoration-2 underline-offset-4' : ''
            }`}
          >
            {t.nav.admin}
          </button>
        </nav>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 pt-4 pb-3 border-t border-[#EED9C8] flex flex-col gap-2 text-[14px] font-semibold text-[#36312E]">
            <button
              type="button"
              onClick={() => goSection('about')}
              className="text-left py-2 px-2 hover:bg-[#FFEFE0] rounded-lg cursor-pointer"
            >
              {t.nav.about}
            </button>
            <button
              type="button"
              onClick={() => goSection('partners')}
              className="text-left py-2 px-2 hover:bg-[#FFEFE0] rounded-lg cursor-pointer"
            >
              {t.nav.features}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenModal('courses');
              }}
              className="text-left py-2 px-2 hover:bg-[#FFEFE0] rounded-lg cursor-pointer"
            >
              {t.nav.marketplace}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenModal('testimonials');
              }}
              className="text-left py-2 px-2 hover:bg-[#FFEFE0] rounded-lg cursor-pointer"
            >
              {t.nav.users}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenModal('blog');
              }}
              className="text-left py-2 px-2 hover:bg-[#FFEFE0] rounded-lg cursor-pointer"
            >
              {t.nav.security}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenModal('contacts');
              }}
              className="text-left py-2 px-2 hover:bg-[#FFEFE0] rounded-lg cursor-pointer"
            >
              {t.nav.contacts}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigateAdmin();
              }}
              className="text-left py-2 px-2 hover:bg-[#FFEFE0] rounded-lg cursor-pointer"
            >
              {t.nav.admin}
            </button>
            <a
              href={`mailto:${t.email}`}
              className="py-2 px-2 text-[13px] text-[#5C5551]"
            >
              {t.email}
            </a>
          </div>
        )}
      </div>
    </header>
  );
}
