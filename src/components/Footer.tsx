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
