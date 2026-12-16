import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Lang, TRANSLATIONS } from '../i18n/translations';
import { ScribbleDivider } from './Ornaments';

interface PartnersCarouselProps {
  lang: Lang;
  onSelectPartner: (cardId: 'tzs' | 'oda') => void;
}

export function PartnersCarousel({ lang, onSelectPartner }: PartnersCarouselProps) {
  const [swapped, setSwapped] = useState(false);
  const t = TRANSLATIONS[lang].cards;

  const cards: Array<{
    id: 'tzs' | 'oda';
    label: string;
    renderArtisticCard: () => React.ReactNode;
  }> = [
    {
      id: 'tzs',
      label: t.tzs.name,
      renderArtisticCard: () => (
        <div className="relative w-full h-full flex items-center justify-between px-5 py-4 overflow-hidden">
          {/* Rich Watercolor organic wash & brush stroke backdrop */}
          <svg
            viewBox="0 0 260 120"
            className="absolute inset-0 w-full h-full pointer-events-none select-none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M-10,18 C35,-5 82,28 118,12 C152,-3 205,10 240,42 C268,68 250,118 205,122 L-10,122 Z"
              fill="#FBE2CA"
              opacity="0.9"
            />
            <path
              d="M178,18 C196,8 224,14 236,34 C246,50 232,76 208,78 C184,80 164,56 168,36 C170,26 172,21 178,18 Z"
              fill="#D6882A"
              opacity="0.28"
            />
            <circle cx="222" cy="24" r="2.4" fill="#36312E" opacity="0.45" />
            <circle cx="233" cy="31" r="1.8" fill="#C91E3E" opacity="0.65" />
            <circle cx="215" cy="34" r="1.6" fill="#36312E" opacity="0.35" />
          </svg>

          {/* Left: Artistic Palette & Currency Typography */}
          <div className="relative z-10 text-left">
            <span className="text-[10.5px] font-bold tracking-[0.16em] text-[#B26418] block">
              {t.tzsKicker}
            </span>
            <div className="font-serif font-bold text-[21px] sm:text-[23px] leading-tight text-[#36312E] mt-1 tracking-tight">
              <span>TZS</span>
              <span className="text-[#D9826C] mx-1.5">&middot;</span>
              <span>KES</span>
              <span className="text-[#D9826C] mx-1.5">&middot;</span>
              <span className="text-[#5C5551] font-semibold text-[18px]">USD</span>
            </div>
            <ScribbleDivider color="#D9826C" className="w-[105px] h-[12px] mt-1.5" />
          </div>

          {/* Right: Hand-crafted Painter Palette Emblem */}
          <div className="relative z-10 shrink-0 w-12 h-12 rounded-full bg-white border-2 border-[#D9826C] flex items-center justify-center shadow-xs group-hover:rotate-6 transition-transform duration-200">
            <svg
              viewBox="0 0 36 36"
              className="w-7 h-7"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M18 5C10.8 5 5 10.6 5 17.5C5 23.8 10 29 16.5 29C18.2 29 19.3 27.9 19.3 26.5C19.3 25.7 19 25 18.6 24.4C18.2 23.8 18.5 23 19.3 23H22.2C26.9 23 30.5 19.5 30.5 15.2C30.5 9.5 24.9 5 18 5Z"
                stroke="#36312E"
                strokeWidth="1.5"
                fill="#FFEFE0"
              />
              <circle cx="12" cy="14" r="2.1" fill="#C91E3E" />
              <circle cx="17.5" cy="10.8" r="2.1" fill="#E08624" />
              <circle cx="23.2" cy="13.8" r="2.1" fill="#D9826C" />
              <circle cx="11.8" cy="20.2" r="1.9" fill="#36312E" />
            </svg>
          </div>
        </div>
      ),
    },
    {
      id: 'oda',
      label: t.oda.name,
      renderArtisticCard: () => (
        <div className="relative w-full h-full flex items-center justify-between px-5 py-4 overflow-hidden">
          {/* Rich peach brushstroke backdrop */}
          <svg
            viewBox="0 0 260 120"
            className="absolute inset-0 w-full h-full pointer-events-none select-none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M270,12 C220,-8 168,28 128,16 C88,4 38,24 12,56 C-12,86 14,120 64,122 L270,122 Z"
              fill="#FBE2CA"
              opacity="0.92"
            />
            <path
              d="M28,22 C44,10 72,16 82,36 C92,56 76,82 52,82 C28,82 14,60 18,40 C20,30 23,25 28,22 Z"
              fill="#D9826C"
              opacity="0.34"
            />
            <circle cx="42" cy="26" r="2.2" fill="#C91E3E" opacity="0.55" />
            <circle cx="31" cy="36" r="1.7" fill="#36312E" opacity="0.4" />
          </svg>

          {/* Left: Artistic Brush & Order Typography */}
          <div className="relative z-10 text-left">
            <span className="text-[10.5px] font-bold tracking-[0.16em] text-[#C91E3E] block">
              {t.odaKicker}
            </span>
            <div className="font-serif font-bold text-[21px] sm:text-[23px] leading-tight text-[#36312E] mt-1 tracking-tight">
              {t.odaTitle}
            </div>
            <ScribbleDivider color="#36312E" className="w-[105px] h-[12px] mt-1.5 opacity-85" />
          </div>

          {/* Right: Hand-drawn Studio Bag Emblem */}
          <div className="relative z-10 shrink-0 w-12 h-12 rounded-full bg-[#D9826C] border-2 border-white flex items-center justify-center shadow-sm group-hover:-rotate-6 transition-transform duration-200">
            <svg
              viewBox="0 0 36 36"
              className="w-6 h-6 text-white"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M9 13.5H27L25.5 27.5H10.5L9 13.5Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path
                d="M14 13.5V11C14 8.8 15.8 7 18 7C20.2 7 22 8.8 22 11V13.5"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              <path
                d="M14.5 20.5H21.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      ),
    },
  ];

  const orderedCards = swapped ? [cards[1], cards[0]] : cards;

  return (
    <section id="partners" className="w-full bg-white pt-2 pb-12 lg:pt-4 lg:pb-16">
      <div className="max-w-[1260px] mx-auto px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
        <button
          type="button"
          onClick={() => setSwapped((s) => !s)}
          aria-label={t.prevLabel}
          className="p-2 text-[#5C5551] hover:text-[#36312E] transition-colors cursor-pointer shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9826C]"
        >
          <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 stroke-[1.9]" />
        </button>

        <div className="flex-1 flex justify-center">
          <div className="w-full max-w-[660px] grid grid-cols-1 sm:grid-cols-2 gap-6">
            {orderedCards.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => onSelectPartner(card.id)}
                aria-label={card.label}
                className="group relative bg-white rounded-[26px_14px_26px_14px] border-2 border-[#D9826C] hover:border-[#C46A54] shadow-[0_14px_30px_-12px_rgba(54,49,46,0.2)] hover:-translate-y-0.5 h-[116px] sm:h-[122px] transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#36312E] overflow-hidden"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[5px] rounded-[21px_10px_21px_10px] border border-[#D9826C]/55"
                />
                {card.renderArtisticCard()}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSwapped((s) => !s)}
          aria-label={t.nextLabel}
          className="p-2 text-[#5C5551] hover:text-[#36312E] transition-colors cursor-pointer shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9826C]"
        >
          <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 stroke-[1.9]" />
        </button>
      </div>
    </section>
  );
}
