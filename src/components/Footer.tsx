import React from 'react';
import { ArtivoLogoMark, ScribbleDivider } from './Ornaments';
import { Lang, TRANSLATIONS } from '../i18n/translations';
import { ActiveModal } from './Header';

interface FooterProps {
  lang: Lang;
  onNavigateHome: (scrollTo?: 'about' | 'partners') => void;
  onOpenModal: (modal: ActiveModal) => void;
}

export function Footer({ lang, onNavigateHome, onOpenModal }: FooterProps) {
  const t = TRANSLATIONS[lang];

  return (
    <footer className="w-full bg-white text-[#555352] pt-10 pb-10 lg:pt-12 lg:pb-12">
      <div className="max-w-[1160px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#F2E6DA]">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <button
              type="button"
              onClick={() => onNavigateHome()}
              className="inline-flex items-center gap-2.5 group cursor-pointer text-left"
            >
              <ArtivoLogoMark className="w-[34px] h-[21px] transition-transform duration-200 group-hover:scale-105" />
              <div>
                <span className="font-serif text-[20px] leading-tight tracking-[0.04em] font-bold text-[#555352] block">
                  <span className="text-[#CE2846]">A</span>RTIVO
                </span>
                <span className="text-[9.5px] tracking-[0.2em] text-[#B0ABA8] block">
                  {t.brandSubtitle}
                </span>
              </div>
            </button>

            <div className="mt-4 mb-4">
              <ScribbleDivider color="#E7B9A9" className="w-[140px] h-[18px]" />
            </div>

            <p className="text-[14px] leading-[1.7] text-[#7B7673] max-w-[360px]">
              {t.footer.tagline}
            </p>
          </div>

          {/* Quick Links Column */}
          <div className="md:col-span-4">
            <h3 className="font-serif font-bold text-[17px] text-[#555352] mb-4">
              {t.footer.linksTitle}
            </h3>
            <ul className="space-y-2.5 text-[13.5px] text-[#7B7673]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHome('about')}
                  className="hover:text-[#555352] transition-colors cursor-pointer"
                >
                  {t.nav.aboutIntro}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenModal('courses')}
                  className="hover:text-[#555352] transition-colors cursor-pointer"
                >
                  {t.nav.marketplace}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenModal('testimonials')}
                  className="hover:text-[#555352] transition-colors cursor-pointer"
                >
                  {t.nav.users}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenModal('blog')}
                  className="hover:text-[#555352] transition-colors cursor-pointer"
                >
                  {t.nav.security}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenModal('contacts')}
                  className="hover:text-[#555352] transition-colors cursor-pointer"
                >
                  {t.nav.contacts}
                </button>
              </li>
            </ul>
          </div>

          {/* Contact & Social Column */}
          <div className="md:col-span-3">
            <h3 className="font-serif font-bold text-[17px] text-[#555352] mb-4">
              {t.footer.contactTitle}
            </h3>
            <div className="space-y-2.5 text-[13.5px] text-[#7B7673]">
              <a
                href={`mailto:${t.email}`}
                className="block hover:text-[#555352] transition-colors"
              >
                {t.email}
              </a>
              <p>{t.footer.currencies}</p>
            </div>

            <div className="flex items-center gap-2.5 mt-5">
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
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[12.5px] text-[#9A9490]">
          <p>{t.footer.copyright}</p>
          <p>{t.modals.contactRegionVal}</p>
        </div>
      </div>
    </footer>
  );
}
