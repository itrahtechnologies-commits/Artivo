import React from 'react';
import { ArtivoLogoMark, ScribbleDivider } from './Ornaments';
import { Lang, TRANSLATIONS } from '../i18n/translations';
import { ActiveModal } from './Header';

interface FooterProps {
  lang: Lang;
  onNavigateHome: (scrollTo?: 'about' | 'partners') => void;
  onNavigateAdmin: () => void;
  onOpenModal: (modal: ActiveModal) => void;
}

export function Footer({ lang, onNavigateHome, onNavigateAdmin, onOpenModal }: FooterProps) {
  const t = TRANSLATIONS[lang];

  return (
    <footer className="w-full bg-white text-[#36312E] pt-10 pb-10 lg:pt-12 lg:pb-12">
      <div className="max-w-[1160px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#E8D4C2]">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <button
              type="button"
              onClick={() => onNavigateHome()}
              className="inline-flex items-center gap-2.5 group cursor-pointer text-left"
            >
              <ArtivoLogoMark className="w-[34px] h-[21px] transition-transform duration-200 group-hover:scale-105" />
              <div>
                <span className="font-serif text-[20px] leading-tight tracking-[0.04em] font-bold text-[#36312E] block">
                  <span className="text-[#C91E3E]">A</span>RTIVO
                </span>
              </div>
            </button>

            <div className="mt-4 mb-4">
              <ScribbleDivider color="#D9826C" className="w-[140px] h-[18px]" />
            </div>

            <p className="text-[14px] leading-[1.7] text-[#5C5551] max-w-[360px]">
              {t.footer.tagline}
            </p>
          </div>

          {/* Quick Links Column */}
          <div className="md:col-span-4">
            <h3 className="font-serif font-bold text-[17px] text-[#36312E] mb-4">
              {t.footer.linksTitle}
            </h3>
            <ul className="space-y-2.5 text-[13.5px] text-[#5C5551]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHome('about')}
                  className="hover:text-[#36312E] transition-colors cursor-pointer"
                >
                  {t.nav.aboutIntro}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenModal('courses')}
                  className="hover:text-[#36312E] transition-colors cursor-pointer"
                >
                  {t.nav.marketplace}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenModal('testimonials')}
                  className="hover:text-[#36312E] transition-colors cursor-pointer"
                >
                  {t.nav.users}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenModal('blog')}
                  className="hover:text-[#36312E] transition-colors cursor-pointer"
                >
                  {t.nav.security}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenModal('contacts')}
                  className="hover:text-[#36312E] transition-colors cursor-pointer"
                >
                  {t.nav.contacts}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onNavigateAdmin}
                  className="hover:text-[#36312E] transition-colors cursor-pointer"
                >
                  {t.nav.admin}
                </button>
              </li>
            </ul>
          </div>

          {/* Contact & Social Column */}
          <div className="md:col-span-3">
            <h3 className="font-serif font-bold text-[17px] text-[#36312E] mb-4">
              {t.footer.contactTitle}
            </h3>
            <div className="space-y-2.5 text-[13.5px] text-[#5C5551]">
              <a
                href={`mailto:${t.email}`}
                className="block hover:text-[#36312E] transition-colors"
              >
                {t.email}
              </a>
              <p>{t.footer.currencies}</p>
            </div>

            <div className="flex items-center mt-5">
              <button
                type="button"
                onClick={() => onOpenModal('social-whatsapp')}
                aria-label="ARTIVO WhatsApp"
                title="WhatsApp"
                className="w-8 h-8 rounded-full bg-[#25D366] hover:bg-[#1BA952] text-white flex items-center justify-center transition-colors duration-200 cursor-pointer shadow-xs"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
                  <path d="M12.04 2C6.51 2 2 6.48 2 12c0 1.93.55 3.79 1.59 5.4L2.5 21.5l4.23-1.08A10.02 10.02 0 0 0 12.04 22C17.56 22 22 17.52 22 12S17.56 2 12.04 2Zm5.84 14.2c-.25.7-1.45 1.34-2 1.42-.52.08-1.18.11-1.91-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5-4.38-5.15-4.58-.15-.2-1.23-1.63-1.23-3.11 0-1.48.78-2.2 1.05-2.5.28-.3.6-.38.8-.38h.58c.19 0 .44-.07.69.53.25.6.86 2.1.94 2.25.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.53-.15.15-.31.31-.13.61.18.3.79 1.3 1.7 2.11 1.17 1.04 2.15 1.36 2.45 1.51.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.68-.15.28.1 1.75.83 2.05.98.3.15.5.23.58.35.07.13.07.73-.18 1.43Z" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[12.5px] text-[#7D746E]">
          <p>{t.footer.copyright}</p>
          <p>{t.modals.contactRegionVal}</p>
        </div>
      </div>
    </footer>
  );
}
