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
  | 'social-instagram'
  | 'social-pinterest'
  | 'social-youtube'
  | { type: 'partner'; cardId: 'tzs' | 'oda' };

interface HeaderProps {
  lang: Lang;
  currentPage?: 'home' | 'shop';
  onChangeLang: (lang: Lang) => void;
  onNavigateHome: (scrollTo?: 'about' | 'partners') => void;
  onOpenModal: (modal: ActiveModal) => void;
}

export function Header({
  lang,
  currentPage = 'home',
  onChangeLang,
  onNavigateHome,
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
              className="text-[13px] text-[#7B7673] hover:text-[#555352] transition-colors whitespace-nowrap"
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
            <ArtivoLogoMark className="w-[38px] h-[23px] mb-0.5 transition-transform duration-200 group-hover:scale-105" />
            <span className="font-serif text-[20px] sm:text-[22px] leading-tight tracking-[0.04em] text-[#555352] font-bold whitespace-nowrap">
              <span className="text-[#CE2846]">A</span>RTIVO
            </span>
            <span className="text-[9.5px] tracking-[0.22em] text-[#B0ABA8] mt-1 whitespace-nowrap">
              {t.brandSubtitle}
            </span>
          </button>

          {/* Right: Language Toggle + Social Icons + Mobile Menu Toggle */}
          <div className="flex-1 flex items-center justify-end gap-2.5 sm:gap-3">
            {/* Kiswahili / English Switcher */}
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center rounded-full bg-[#FFEFE0] p-0.5 border border-[#EBB8A6]/70"
            >
              <button
                type="button"
                onClick={() => onChangeLang('sw')}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                  lang === 'sw'
                    ? 'bg-[#E7B9A9] text-white'
                    : 'text-[#7B7673] hover:text-[#555352]'
                }`}
              >
                SW
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('en')}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                  lang === 'en'
                    ? 'bg-[#E7B9A9] text-white'
                    : 'text-[#7B7673] hover:text-[#555352]'
                }`}
              >
                EN
              </button>
            </div>

            <div className="hidden sm:flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onOpenModal('social-instagram')}
                aria-label="ARTIVO Instagram"
                className="w-7 h-7 rounded-full bg-[#E7B9A9] hover:bg-[#DCAA99] text-white flex items-center justify-center transition-colors duration-200 cursor-pointer"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </button>

              <button
                type="button"
                onClick={() => onOpenModal('social-pinterest')}
                aria-label="ARTIVO Pinterest"
                className="w-7 h-7 rounded-full bg-[#E7B9A9] hover:bg-[#DCAA99] text-white flex items-center justify-center transition-colors duration-200 cursor-pointer"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor">
                  <path d="M12 3C7.03 3 3 6.84 3 11.57c0 3.45 2.04 6.42 4.97 7.66-.07-.65-.13-1.65.03-2.36.14-.64.94-3.98.94-3.98s-.24-.48-.24-1.19c0-1.12.65-1.95 1.46-1.95.69 0 1.02.52 1.02 1.14 0 .69-.44 1.73-.67 2.69-.19.8.4 1.46 1.2 1.46 1.44 0 2.55-1.52 2.55-3.71 0-1.94-1.39-3.3-3.38-3.3-2.3 0-3.65 1.73-3.65 3.51 0 .7.27 1.44.6 1.85.07.08.08.15.06.23-.06.25-.2.8-.22.91-.04.14-.12.17-.27.1-1.01-.47-1.64-1.95-1.64-3.14 0-2.55 1.86-4.9 5.35-4.9 2.81 0 4.99 2 4.99 4.68 0 2.79-1.76 5.04-4.2 5.04-.82 0-1.59-.43-1.85-.93l-.5 1.92c-.18.7-.67 1.58-.99 2.12.75.23 1.54.36 2.36.36 4.97 0 9-3.84 9-8.57C21 6.84 16.97 3 12 3z" />
                </svg>
              </button>

              <button
                type="button"
                onClick={() => onOpenModal('social-youtube')}
                aria-label="ARTIVO YouTube"
                className="w-7 h-7 rounded-full bg-[#E7B9A9] hover:bg-[#DCAA99] text-white flex items-center justify-center transition-colors duration-200 cursor-pointer"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor">
                  <path d="M19.8 7.2a2.5 2.5 0 0 0-1.76-1.77C16.48 5 12 5 12 5s-4.48 0-6.04.43A2.5 2.5 0 0 0 4.2 7.2C3.78 8.77 3.78 12 3.78 12s0 3.23.42 4.8a2.5 2.5 0 0 0 1.76 1.77C7.52 19 12 19 12 19s4.48 0 6.04-.43a2.5 2.5 0 0 0 1.76-1.77c.42-1.57.42-4.8.42-4.8s0-3.23-.42-4.8ZM10.2 15V9l5.2 3-5.2 3Z" />
                </svg>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? t.modals.close : 'Menu'}
              className="md:hidden p-2 text-[#555352] hover:text-[#E7B9A9] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Navigation Row (Desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center justify-center gap-8 mt-6 pb-2 text-[13.5px] font-medium text-[#555352]"
        >
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setAboutOpen((v) => !v)}
              aria-expanded={aboutOpen}
              className="inline-flex items-center gap-1 hover:text-[#DCAA99] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t.nav.about}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${aboutOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {aboutOpen && (
              <div className="absolute left-0 top-full mt-2 w-48 rounded-xl bg-white border border-[#EFE6DD] shadow-md py-1.5 z-50">
                <button
                  type="button"
                  onClick={() => goSection('about')}
                  className="w-full text-left px-4 py-2 text-[13px] text-[#555352] hover:bg-[#FFEFE0] transition-colors cursor-pointer"
                >
                  {t.nav.aboutIntro}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAboutOpen(false);
                    onOpenModal('coaches');
                  }}
                  className="w-full text-left px-4 py-2 text-[13px] text-[#555352] hover:bg-[#FFEFE0] transition-colors cursor-pointer"
                >
                  {t.nav.aboutObjectives}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAboutOpen(false);
                    onOpenModal('video');
                  }}
                  className="w-full text-left px-4 py-2 text-[13px] text-[#555352] hover:bg-[#FFEFE0] transition-colors cursor-pointer"
                >
                  {t.nav.aboutFilm}
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => goSection('partners')}
            className="hover:text-[#DCAA99] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.nav.features}
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('courses')}
            className={`hover:text-[#DCAA99] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentPage === 'shop' ? 'text-[#B87C38] underline underline-offset-4' : ''
            }`}
          >
            {t.nav.marketplace}
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('testimonials')}
            className="hover:text-[#DCAA99] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.nav.users}
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('blog')}
            className="hover:text-[#DCAA99] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.nav.security}
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('contacts')}
            className="hover:text-[#DCAA99] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.nav.contacts}
          </button>
        </nav>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 pt-4 pb-3 border-t border-[#F3E8DE] flex flex-col gap-2 text-[14px] font-medium text-[#555352]">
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
            <a
              href={`mailto:${t.email}`}
              className="py-2 px-2 text-[13px] text-[#7B7673]"
            >
              {t.email}
            </a>
          </div>
        )}
      </div>
    </header>
  );
}
