import React, { useState, useEffect } from 'react';
import { X, Play, Pause, CheckCircle2, MapPin, Mail, Clock } from 'lucide-react';
import { ActiveModal } from './Header';
import { ScribbleDivider } from './Ornaments';
import { Lang, TRANSLATIONS } from '../i18n/translations';

interface InteractiveModalsProps {
  lang: Lang;
  activeModal: ActiveModal;
  onClose: () => void;
  onSwitchModal: (next: ActiveModal) => void;
}

type Currency = 'TZS' | 'KES' | 'USD';

function formatPrice(usd: number, currency: Currency): string {
  if (currency === 'TZS') {
    return `TZS ${(usd * 2650).toLocaleString('en-US')}`;
  }
  if (currency === 'KES') {
    return `KES ${(usd * 130).toLocaleString('en-US')}`;
  }
  return `$${usd.toLocaleString('en-US')} USD`;
}

export function InteractiveModals({
  lang,
  activeModal,
  onClose,
  onSwitchModal,
}: InteractiveModalsProps) {
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [videoChapter, setVideoChapter] = useState(0);
  const [currency, setCurrency] = useState<Currency>('TZS');
  const [selectedArtwork, setSelectedArtwork] = useState('serengeti-dawn');
  const [orderName, setOrderName] = useState('');
  const [orderEmail, setOrderEmail] = useState('');
  const [orderSubmitted, setOrderSubmitted] = useState(false);
  const [orderError, setOrderError] = useState('');

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactError, setContactError] = useState('');

  const t = TRANSLATIONS[lang];
  const m = t.modals;

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (activeModal) {
      window.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
    };
  }, [activeModal, onClose]);

  useEffect(() => {
    setOrderSubmitted(false);
    setOrderError('');
    setContactSubmitted(false);
    setContactError('');
    setVideoPlaying(true);
  }, [activeModal]);

  if (!activeModal) return null;

  const isValidEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());

  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderName.trim()) {
      setOrderError(m.errName);
      return;
    }
    if (!isValidEmail(orderEmail)) {
      setOrderError(m.errEmail);
      return;
    }
    setOrderError('');
    setOrderSubmitted(true);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim()) {
      setContactError(m.errName);
      return;
    }
    if (!isValidEmail(contactEmail)) {
      setContactError(m.errEmail);
      return;
    }
    if (!contactMessage.trim()) {
      setContactError(m.errMsg);
      return;
    }
    setContactError('');
    setContactSubmitted(true);
  };

  const isCardModal = typeof activeModal === 'object' && activeModal.type === 'partner';
  const cardDetail = isCardModal ? t.cards[activeModal.cardId] : null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#24201E]/55 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-[680px] max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-xl border border-[#E8D4C2] p-6 sm:p-8 text-[#36312E]">
        <button
          type="button"
          onClick={onClose}
          aria-label={m.close}
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-[#FFE8D4] hover:bg-[#D9826C] text-[#36312E] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* VIDEO / SYSTEM OVERVIEW MODAL */}
        {activeModal === 'video' && (
          <div>
            <h3 className="font-serif font-bold text-[28px] leading-tight">
              {m.videoTitle}
            </h3>
            <ScribbleDivider color="#D9826C" className="w-[160px] h-[20px] mt-1.5 mb-5" />

            <div className="relative rounded-xl overflow-hidden bg-[#FFEFE0] border border-[#D9826C]">
              <img
                src="/assets/images/about-blob.jpg"
                alt={m.videoTitle}
                referrerPolicy="no-referrer"
                className={`w-full h-[260px] sm:h-[320px] object-cover transition-transform duration-700 ${
                  videoPlaying ? 'scale-[1.03]' : 'scale-100'
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex flex-col justify-end p-5 text-white">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[12px] text-[#FFE8D4] font-medium">
                      {m.videoChapters[videoChapter].title}
                    </p>
                    <p className="text-[14px] text-white/95 mt-0.5">
                      {m.videoChapters[videoChapter].caption}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setVideoPlaying((p) => !p)}
                    className="w-11 h-11 rounded-full bg-[#D9826C] hover:bg-[#C46A54] text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                    aria-label={videoPlaying ? 'Pause' : 'Play'}
                  >
                    {videoPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 translate-x-0.5" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-4">
              {m.videoChapters.map((chap, idx) => (
                <button
                  key={chap.title}
                  type="button"
                  onClick={() => {
                    setVideoChapter(idx);
                    setVideoPlaying(true);
                  }}
                  className={`text-left p-3 rounded-xl border text-[12.5px] transition-colors cursor-pointer ${
                    videoChapter === idx
                      ? 'bg-[#FFE8D4] border-[#D9826C] text-[#36312E] font-medium'
                      : 'bg-white border-[#E8D4C2] text-[#5C5551] hover:bg-[#FFF8F2]'
                  }`}
                >
                  {chap.title}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* MARKETPLACE & MULTI-CURRENCY MODAL */}
        {activeModal === 'courses' && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 pr-10">
              <div>
                <h3 className="font-serif font-bold text-[28px] leading-tight">
                  {m.marketplaceTitle}
                </h3>
                <ScribbleDivider color="#D9826C" className="w-[160px] h-[20px] mt-1.5" />
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#FFE8D4] rounded-lg border border-[#D9826C]">
                {(['TZS', 'KES', 'USD'] as Currency[]).map((cur) => (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setCurrency(cur)}
                    className={`px-2.5 py-1 text-[12px] font-semibold rounded-md transition-colors cursor-pointer ${
                      currency === cur
                        ? 'bg-white text-[#36312E] shadow-sm'
                        : 'text-[#5C5551] hover:text-[#36312E]'
                    }`}
                  >
                    {cur}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 mt-4 mb-6">
              {m.artworks.map((art) => {
                const active = selectedArtwork === art.id;
                return (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => setSelectedArtwork(art.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#FFE8D4]/85 border-[#D9826C]'
                        : 'bg-white border-[#E8D4C2] hover:border-[#D9826C]/70'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <h4 className="font-serif font-bold text-[17px] text-[#36312E]">
                        {art.title}
                      </h4>
                      <span className="font-sans font-semibold text-[14px] text-[#B26418] tabular-nums shrink-0">
                        {formatPrice(art.usdPrice, currency)}
                      </span>
                    </div>
                    <p className="text-[12.5px] text-[#7D746E] mt-1">{art.artist}</p>
                    <p className="text-[13.5px] text-[#5C5551] leading-relaxed mt-2">
                      {art.description}
                    </p>
                  </button>
                );
              })}
            </div>

            {orderSubmitted ? (
              <div className="rounded-xl bg-[#FFE8D4] border border-[#D9826C] p-5 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#B26418] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[14.5px] text-[#36312E]">
                    {m.orderSuccessTitle}
                  </p>
                  <p className="text-[13px] text-[#5C5551] mt-1">
                    {m.orderSuccessDesc.replace('{name}', orderName).replace('{email}', orderEmail)}
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleOrderSubmit} className="space-y-3 pt-2 border-t border-[#E8D4C2]">
                <p className="text-[13.5px] font-semibold text-[#36312E]">
                  {m.orderHeading}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder={m.orderNamePlaceholder}
                    value={orderName}
                    onChange={(e) => setOrderName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D9C0AC] text-[13.5px] focus:outline-none focus:border-[#D9826C]"
                  />
                  <input
                    type="email"
                    placeholder={m.orderEmailPlaceholder}
                    value={orderEmail}
                    onChange={(e) => setOrderEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D9C0AC] text-[13.5px] focus:outline-none focus:border-[#D9826C]"
                  />
                </div>
                {orderError && (
                  <p className="text-[12.5px] text-[#C91E3E]">{orderError}</p>
                )}
                <button
                  type="submit"
                  className="rounded-full bg-[#D9826C] hover:bg-[#C46A54] text-white text-[13.5px] font-medium px-8 py-2.5 transition-colors cursor-pointer"
                >
                  {m.orderSubmit}
                </button>
              </form>
            )}
          </div>
        )}

        {/* TARGET USERS MODAL */}
        {activeModal === 'testimonials' && (
          <div>
            <h3 className="font-serif font-bold text-[28px] leading-tight">
              {m.usersTitle}
            </h3>
            <ScribbleDivider color="#D9826C" className="w-[160px] h-[20px] mt-1.5 mb-6" />

            <div className="space-y-4">
              {m.usersList.map((item) => (
                <div
                  key={item.name}
                  className="p-5 rounded-xl bg-[#FFE8D4]/70 border border-[#E8CBB4]"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="font-serif font-bold text-[18px] text-[#36312E]">
                      {item.name}
                    </h4>
                    <span className="text-[12px] text-[#B26418] font-medium">
                      {item.role}
                    </span>
                  </div>
                  <p className="text-[14px] leading-relaxed text-[#5C5551] mt-2">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* IMPLEMENTATION PLAN & SECURITY MODAL */}
        {activeModal === 'blog' && (
          <div>
            <h3 className="font-serif font-bold text-[28px] leading-tight">
              {m.roadmapTitle}
            </h3>
            <ScribbleDivider color="#D9826C" className="w-[160px] h-[20px] mt-1.5 mb-5" />

            <div className="divide-y divide-[#E8D4C2] mb-6">
              {m.phases.map((item) => (
                <div key={item.phase} className="py-3 first:pt-0">
                  <p className="text-[12px] text-[#B26418] font-semibold">{item.phase}</p>
                  <p className="text-[14px] text-[#36312E] mt-0.5">{item.title}</p>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-[#FFE8D4]/75 border border-[#E8CBB4]">
              <h4 className="font-serif font-bold text-[17px] text-[#36312E] mb-2">
                {m.securityHeading}
              </h4>
              <ul className="space-y-1.5 text-[13px] text-[#5C5551] list-disc pl-5">
                {m.securityItems.map((sec) => (
                  <li key={sec}>{sec}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* PROJECT OBJECTIVES MODAL */}
        {activeModal === 'coaches' && (
          <div>
            <h3 className="font-serif font-bold text-[28px] leading-tight">
              {m.objectivesTitle}
            </h3>
            <ScribbleDivider color="#D9826C" className="w-[160px] h-[20px] mt-1.5 mb-6" />

            <div className="space-y-3">
              {m.objectives.map((obj) => (
                <div
                  key={obj.title}
                  className="p-4 rounded-xl border border-[#E8D4C2] bg-[#FFF8F1]"
                >
                  <h4 className="font-serif font-bold text-[17px] text-[#36312E]">
                    {obj.title}
                  </h4>
                  <p className="text-[13.5px] text-[#5C5551] mt-1">{obj.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CONTACTS MODAL */}
        {activeModal === 'contacts' && (
          <div>
            <h3 className="font-serif font-bold text-[28px] leading-tight">
              {m.contactsTitle}
            </h3>
            <ScribbleDivider color="#D9826C" className="w-[160px] h-[20px] mt-1.5 mb-5" />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6 text-[13px]">
              <div className="p-3.5 rounded-xl bg-[#FFE8D4]/75 border border-[#E8D4C2]">
                <div className="flex items-center gap-1.5 font-semibold text-[#36312E]">
                  <MapPin className="w-3.5 h-3.5 text-[#B26418]" />
                  <span>{m.contactRegionLabel}</span>
                </div>
                <p className="text-[#5C5551] mt-1">{m.contactRegionVal}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#FFE8D4]/75 border border-[#E8D4C2]">
                <div className="flex items-center gap-1.5 font-semibold text-[#36312E]">
                  <Mail className="w-3.5 h-3.5 text-[#B26418]" />
                  <span>{m.contactEmailLabel}</span>
                </div>
                <a
                  href={`mailto:${t.email}`}
                  className="text-[#5C5551] hover:text-[#36312E] mt-1 block truncate"
                >
                  {t.email}
                </a>
              </div>
              <div className="p-3.5 rounded-xl bg-[#FFE8D4]/75 border border-[#E8D4C2]">
                <div className="flex items-center gap-1.5 font-semibold text-[#36312E]">
                  <Clock className="w-3.5 h-3.5 text-[#B26418]" />
                  <span>{m.contactVersionLabel}</span>
                </div>
                <p className="text-[#5C5551] mt-1">{m.contactVersionVal}</p>
              </div>
            </div>

            {contactSubmitted ? (
              <div className="rounded-xl bg-[#FFE8D4] border border-[#D9826C] p-5 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#B26418] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[14.5px] text-[#36312E]">
                    {m.contactSuccessTitle.replace('{name}', contactName)}
                  </p>
                  <p className="text-[13px] text-[#5C5551] mt-1">
                    {m.contactSuccessDesc.replace('{email}', contactEmail)}
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder={m.contactNamePlaceholder}
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D9C0AC] text-[13.5px] focus:outline-none focus:border-[#D9826C]"
                  />
                  <input
                    type="email"
                    placeholder={m.contactEmailPlaceholder}
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D9C0AC] text-[13.5px] focus:outline-none focus:border-[#D9826C]"
                  />
                </div>
                <textarea
                  rows={3}
                  placeholder={m.contactMsgPlaceholder}
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D9C0AC] text-[13.5px] focus:outline-none focus:border-[#D9826C]"
                />
                {contactError && (
                  <p className="text-[12.5px] text-[#C91E3E]">{contactError}</p>
                )}
                <button
                  type="submit"
                  className="rounded-full bg-[#D9826C] hover:bg-[#C46A54] text-white text-[13.5px] font-medium px-8 py-2.5 transition-colors cursor-pointer"
                >
                  {m.contactSubmit}
                </button>
              </form>
            )}
          </div>
        )}

        {/* CARD DETAIL MODAL (TZS / ODA) */}
        {isCardModal && cardDetail && (
          <div>
            <p className="text-[12px] text-[#B26418] font-medium">
              {m.moduleKicker} &middot; {cardDetail.city}
            </p>
            <h3 className="font-serif font-bold text-[28px] leading-tight mt-1">
              {cardDetail.name}
            </h3>
            <ScribbleDivider color="#D9826C" className="w-[160px] h-[20px] mt-1.5 mb-5" />

            <p className="text-[13px] font-semibold text-[#36312E]">{cardDetail.role}</p>
            <p className="text-[14.5px] leading-relaxed text-[#5C5551] mt-2 mb-5">
              {cardDetail.summary}
            </p>

            <button
              type="button"
              onClick={() => onSwitchModal('courses')}
              className="rounded-full bg-[#D9826C] hover:bg-[#C46A54] text-white text-[13.5px] font-medium px-7 py-2.5 transition-colors cursor-pointer"
            >
              {m.socialCopy.marketBtn}
            </button>
          </div>
        )}

        {/* WHATSAPP PREVIEW */}
        {activeModal === 'social-whatsapp' && (
          <div>
            <h3 className="font-serif font-bold text-[26px] leading-tight">
              {m.socialCopy.whatsappTitle}
            </h3>
            <ScribbleDivider color="#D9826C" className="w-[150px] h-[20px] mt-1.5 mb-5" />

            <p className="text-[14.5px] leading-relaxed text-[#5C5551] mb-5">
              {m.socialCopy.whatsappDesc}
            </p>

            <div className="flex flex-wrap gap-3">
              <a
                href={`https://wa.me/?text=${encodeURIComponent('Hello ARTIVO')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#25D366] hover:bg-[#1BA952] text-white text-[13.5px] font-medium px-7 py-2.5 transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
                  <path d="M12.04 2C6.51 2 2 6.48 2 12c0 1.93.55 3.79 1.59 5.4L2.5 21.5l4.23-1.08A10.02 10.02 0 0 0 12.04 22C17.56 22 22 17.52 22 12S17.56 2 12.04 2Zm5.84 14.2c-.25.7-1.45 1.34-2 1.42-.52.08-1.18.11-1.91-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5-4.38-5.15-4.58-.15-.2-1.23-1.63-1.23-3.11 0-1.48.78-2.2 1.05-2.5.28-.3.6-.38.8-.38h.58c.19 0 .44-.07.69.53.25.6.86 2.1.94 2.25.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.53-.15.15-.31.31-.13.61.18.3.79 1.3 1.7 2.11 1.17 1.04 2.15 1.36 2.45 1.51.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.68-.15.28.1 1.75.83 2.05.98.3.15.5.23.58.35.07.13.07.73-.18 1.43Z" />
                </svg>
                <span>{m.socialCopy.whatsappBtn}</span>
              </a>
              <button
                type="button"
                onClick={() => onSwitchModal('courses')}
                className="rounded-full border border-[#D9826C] text-[#36312E] hover:bg-[#FFE8D4] text-[13.5px] font-medium px-7 py-2.5 transition-colors cursor-pointer"
              >
                {m.socialCopy.marketBtn}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
