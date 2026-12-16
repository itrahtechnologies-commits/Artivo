import React, { useState } from 'react';
import {
  InkSplatterDecoration,
  MonsteraLeafDecoration,
  ScribbleDivider,
} from './Ornaments';
import { Lang, TRANSLATIONS } from '../i18n/translations';

interface HeroSectionProps {
  lang: Lang;
  onLearnMore: () => void;
}

export function HeroSection({ lang, onLearnMore }: HeroSectionProps) {
  const [backErr, setBackErr] = useState(false);
  const [frontErr, setFrontErr] = useState(false);
  const t = TRANSLATIONS[lang].hero;

  return (
    <section id="top" className="w-full bg-white pt-6 pb-8 lg:pt-10 lg:pb-12 overflow-x-clip">
      <div className="max-w-[1160px] mx-auto px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left: Layered Studio Photo Collage */}
        <div className="lg:col-span-6 flex justify-center lg:justify-start">
          <div className="relative w-full max-w-[565px] aspect-[565/610]">
            <div className="absolute top-0 left-0 w-[69.5%] aspect-[393/474] overflow-hidden bg-[#F7EFE8]">
              {!backErr ? (
                <img
                  src="/assets/images/hero-back.jpg"
                  alt={t.backAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setBackErr(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#F3E4D7] to-[#D9826C]/40 flex items-center justify-center p-6 text-center text-sm text-[#5C5551]">
                  ARTIVO Studio
                </div>
              )}
            </div>

            <InkSplatterDecoration className="absolute top-[2%] right-[13%] w-[24%] pointer-events-none select-none z-10" />

            <MonsteraLeafDecoration className="absolute bottom-[1%] left-[6%] w-[28%] pointer-events-none select-none z-10" />

            <div className="absolute bottom-0 right-0 w-[68%] aspect-[392/473] bg-white p-[10px] sm:p-[13px] z-20">
              <div className="w-full h-full overflow-hidden bg-[#F5EFE9]">
                {!frontErr ? (
                  <img
                    src="/assets/images/hero-front.jpg"
                    alt={t.frontAlt}
                    referrerPolicy="no-referrer"
                    onError={() => setFrontErr(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#FFEFE0] to-[#D9826C]/50 flex items-center justify-center p-6 text-center text-sm text-[#36312E]">
                    ARTIVO Studio
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Hero Headline, Scribble, Copy, CTA */}
        <div className="lg:col-span-6 lg:pl-6 max-w-[490px] mx-auto lg:mx-0">
          <h1
            className="font-serif font-bold text-[#36312E] text-[42px] sm:text-[52px] lg:text-[56px] leading-[1.08] tracking-[-0.015em]"
            style={{ textWrap: 'balance' }}
          >
            {t.titleLine1}
            <br />
            {t.titleLine2}
          </h1>

          <div className="mt-5 mb-6">
            <ScribbleDivider color="#D9826C" className="w-[210px] h-[26px]" />
          </div>

          <p className="text-[15px] sm:text-[15.5px] leading-[1.7] text-[#5C5551] max-w-[435px]">
            {t.description}
          </p>

          <div className="mt-9">
            <button
              type="button"
              onClick={onLearnMore}
              className="inline-flex items-center justify-center rounded-full bg-[#D9826C] hover:bg-[#C46A54] active:scale-[0.98] text-white text-[13.5px] font-semibold px-10 py-3.5 transition-all duration-200 cursor-pointer whitespace-nowrap shadow-sm"
            >
              {t.cta}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
