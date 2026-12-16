import React, { useState } from 'react';
import { ScribbleDivider } from './Ornaments';
import { Lang, TRANSLATIONS } from '../i18n/translations';

interface AboutSectionProps {
  lang: Lang;
  onPlayVideo: () => void;
  onSeeMore: () => void;
}

export function AboutSection({ lang, onPlayVideo, onSeeMore }: AboutSectionProps) {
  const [imgErr, setImgErr] = useState(false);
  const t = TRANSLATIONS[lang].about;

  return (
    <section id="about" className="w-full bg-[#FFEFE0] pt-10 pb-14 lg:pt-14 lg:pb-18">
      <div className="max-w-[1160px] mx-auto px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        {/* Left: About Copy */}
        <div className="lg:col-span-5 max-w-[440px]">
          <h2 className="font-serif font-bold text-[#36312E] text-[38px] sm:text-[42px] leading-[1.12] tracking-[-0.01em]">
            {t.heading}
          </h2>

          <div className="mt-2.5 mb-6">
            <ScribbleDivider color="#36312E" className="w-[195px] h-[24px]" />
          </div>

          <p className="text-[15.5px] font-bold leading-[1.6] text-[#36312E] mb-6">
            {t.lead}
          </p>

          <p className="text-[14.5px] leading-[1.72] text-[#5C5551]">
            {t.body}
          </p>

          <div className="mt-8">
            <button
              type="button"
              onClick={onSeeMore}
              className="inline-flex items-center justify-center rounded-full bg-[#D9826C] hover:bg-[#C46A54] active:scale-[0.98] text-white text-[13.5px] font-semibold px-10 py-3.5 transition-all duration-200 cursor-pointer whitespace-nowrap shadow-sm"
            >
              {t.seeMore}
            </button>
          </div>
        </div>

        {/* Right: Organic Paint-Ringed Video Preview */}
        <div className="lg:col-span-7 flex justify-center lg:justify-end">
          <div className="relative w-full max-w-[575px] aspect-[596/526]">
            {!imgErr ? (
              <img
                src="/assets/images/about-blob.jpg"
                alt={t.imgAlt}
                referrerPolicy="no-referrer"
                onError={() => setImgErr(true)}
                className="w-full h-full object-contain select-none"
              />
            ) : (
              <div className="w-full h-full rounded-[44%] bg-[#D9826C]/40 flex items-center justify-center p-10 text-center text-[#36312E]">
                ARTIVO
              </div>
            )}

            <button
              type="button"
              onClick={onPlayVideo}
              aria-label={t.playLabel}
              className="group absolute left-[52.6%] top-[53.7%] -translate-x-1/2 -translate-y-1/2 w-[13.5%] aspect-square rounded-full flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#D9826C]"
            >
              <span className="w-full h-full rounded-full border-[3.5px] border-white bg-[#D9826C]/25 group-hover:bg-[#D9826C]/50 group-hover:scale-110 transition-all duration-200 flex items-center justify-center shadow-sm">
                <svg
                  viewBox="0 0 24 24"
                  className="w-[46%] h-[46%] text-white translate-x-[6%]"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M7 5.25v13.5L18.5 12 7 5.25z" />
                </svg>
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
