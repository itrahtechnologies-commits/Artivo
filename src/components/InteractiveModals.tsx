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
      className="fixed inset-0 z-50 bg-[#2E2A28]/50 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-[680px] max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-xl border border-[#EFE3D7] p-6 sm:p-8 text-[#555352]">
        <button
          type="button"
          onClick={onClose}
          aria-label={m.close}
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-[#FFEFE0] hover:bg-[#E7B9A9] text-[#555352] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* VIDEO / SYSTEM OVERVIEW MODAL */}
        {activeModal === 'video' && (
          <div>
            <h3 className="font-serif font-bold text-[28px] leading-tight">
              {m.videoTitle}
            </h3>
            <ScribbleDivider color="#E7B9A9" className="w-[160px] h-[20px] mt-1.5 mb-5" />

            <div className="relative rounded-xl overflow-hidden bg-[#FFEFE0] border border-[#EBB8A6]">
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
                    <p className="text-[12px] text-[#FFEFE0] font-medium">
                      {m.videoChapters[videoChapter].title}
                    </p>
                    <p className="text-[14px] text-white/95 mt-0.5">
                      {m.videoChapters[videoChapter].caption}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setVideoPlaying((p) => !p)}
                    className="w-11 h-11 rounded-full bg-[#E7B9A9] hover:bg-[#DCAA99] text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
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
                      ? 'bg-[#FFEFE0] border-[#E7B9A9] text-[#555352] font-medium'
                      : 'bg-white border-[#EFE6DD] text-[#7B7673] hover:bg-[#FFF8F2]'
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
                <ScribbleDivider color="#E7B9A9" className="w-[160px] h-[20px] mt-1.5" />
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#FFEFE0] rounded-lg border border-[#EBB8A6]">
                {(['TZS', 'KES', 'USD'] as Currency[]).map((cur) => (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setCurrency(cur)}
                    className={`px-2.5 py-1 text-[12px] font-semibold rounded-md transition-colors cursor-pointer ${
                      currency === cur
                        ? 'bg-white text-[#555352] shadow-sm'
                        : 'text-[#7B7673] hover:text-[#555352]'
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
                        ? 'bg-[#FFEFE0]/80 border-[#E7B9A9]'
                        : 'bg-white border-[#EFE6DD] hover:border-[#E7B9A9]/60'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <h4 className="font-serif font-bold text-[17px] text-[#555352]">
                        {art.title}
                      </h4>
                      <span className="font-sans font-semibold text-[14px] text-[#B87C38] tabular-nums shrink-0">
                        {formatPrice(art.usdPrice, currency)}
                      </span>
                    </div>
                    <p className="text-[12.5px] text-[#85807D] mt-1">{art.artist}</p>
                    <p className="text-[13.5px] text-[#6F6B68] leading-relaxed mt-2">
                      {art.description}
                    </p>
                  </button>
                );
              })}
            </div>

            {orderSubmitted ? (
              <div className="rounded-xl bg-[#FFEFE0] border border-[#E7B9A9] p-5 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#B87C38] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[14.5px] text-[#555352]">
                    {m.orderSuccessTitle}
                  </p>
                  <p className="text-[13px] text-[#7B7673] mt-1">
                    {m.orderSuccessDesc.replace('{name}', orderName).replace('{email}', orderEmail)}
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleOrderSubmit} className="space-y-3 pt-2 border-t border-[#F2E6DA]">
                <p className="text-[13.5px] font-semibold text-[#555352]">
                  {m.orderHeading}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder={m.orderNamePlaceholder}
                    value={orderName}
                    onChange={(e) => setOrderName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5D7C9] text-[13.5px] focus:outline-none focus:border-[#E7B9A9]"
                  />
                  <input
                    type="email"
                    placeholder={m.orderEmailPlaceholder}
                    value={orderEmail}
                    onChange={(e) => setOrderEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5D7C9] text-[13.5px] focus:outline-none focus:border-[#E7B9A9]"
                  />
                </div>
                {orderError && (
                  <p className="text-[12.5px] text-[#B4533C]">{orderError}</p>
                )}
                <button
                  type="submit"
                  className="rounded-full bg-[#E7B9A9] hover:bg-[#DCAA99] text-white text-[13.5px] font-medium px-8 py-2.5 transition-colors cursor-pointer"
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
            <ScribbleDivider color="#E7B9A9" className="w-[160px] h-[20px] mt-1.5 mb-6" />

            <div className="space-y-4">
              {m.usersList.map((item) => (
                <div
                  key={item.name}
                  className="p-5 rounded-xl bg-[#FFEFE0]/65 border border-[#F2DFCE]"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="font-serif font-bold text-[18px] text-[#555352]">
                      {item.name}
                    </h4>
                    <span className="text-[12px] text-[#B87C38] font-medium">
                      {item.role}
                    </span>
                  </div>
                  <p className="text-[14px] leading-relaxed text-[#6F6B68] mt-2">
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
            <ScribbleDivider color="#E7B9A9" className="w-[160px] h-[20px] mt-1.5 mb-5" />

            <div className="divide-y divide-[#F2E6DA] mb-6">
              {m.phases.map((item) => (
                <div key={item.phase} className="py-3 first:pt-0">
                  <p className="text-[12px] text-[#B87C38] font-semibold">{item.phase}</p>
                  <p className="text-[14px] text-[#555352] mt-0.5">{item.title}</p>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-[#FFEFE0]/70 border border-[#F2DFCE]">
              <h4 className="font-serif font-bold text-[17px] text-[#555352] mb-2">
                {m.securityHeading}
              </h4>
              <ul className="space-y-1.5 text-[13px] text-[#6F6B68] list-disc pl-5">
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
            <ScribbleDivider color="#E7B9A9" className="w-[160px] h-[20px] mt-1.5 mb-6" />

            <div className="space-y-3">
              {m.objectives.map((obj) => (
                <div
                  key={obj.title}
                  className="p-4 rounded-xl border border-[#EFE3D7] bg-[#FFFBF7]"
                >
                  <h4 className="font-serif font-bold text-[17px] text-[#555352]">
                    {obj.title}
                  </h4>
                  <p className="text-[13.5px] text-[#7B7673] mt-1">{obj.detail}</p>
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
            <ScribbleDivider color="#E7B9A9" className="w-[160px] h-[20px] mt-1.5 mb-5" />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6 text-[13px]">
              <div className="p-3.5 rounded-xl bg-[#FFEFE0]/70">
                <div className="flex items-center gap-1.5 font-semibold text-[#555352]">
                  <MapPin className="w-3.5 h-3.5 text-[#B87C38]" />
                  <span>{m.contactRegionLabel}</span>
                </div>
                <p className="text-[#7B7673] mt-1">{m.contactRegionVal}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#FFEFE0]/70">
                <div className="flex items-center gap-1.5 font-semibold text-[#555352]">
                  <Mail className="w-3.5 h-3.5 text-[#B87C38]" />
                  <span>{m.contactEmailLabel}</span>
                </div>
                <a
                  href={`mailto:${t.email}`}
                  className="text-[#7B7673] hover:text-[#555352] mt-1 block truncate"
                >
                  {t.email}
                </a>
              </div>
              <div className="p-3.5 rounded-xl bg-[#FFEFE0]/70">
                <div className="flex items-center gap-1.5 font-semibold text-[#555352]">
                  <Clock className="w-3.5 h-3.5 text-[#B87C38]" />
                  <span>{m.contactVersionLabel}</span>
                </div>
                <p className="text-[#7B7673] mt-1">{m.contactVersionVal}</p>
              </div>
            </div>

            {contactSubmitted ? (
              <div className="rounded-xl bg-[#FFEFE0] border border-[#E7B9A9] p-5 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#B87C38] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[14.5px] text-[#555352]">
                    {m.contactSuccessTitle.replace('{name}', contactName)}
                  </p>
                  <p className="text-[13px] text-[#7B7673] mt-1">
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
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5D7C9] text-[13.5px] focus:outline-none focus:border-[#E7B9A9]"
                  />
                  <input
                    type="email"
                    placeholder={m.contactEmailPlaceholder}
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5D7C9] text-[13.5px] focus:outline-none focus:border-[#E7B9A9]"
                  />
                </div>
                <textarea
                  rows={3}
                  placeholder={m.contactMsgPlaceholder}
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5D7C9] text-[13.5px] focus:outline-none focus:border-[#E7B9A9]"
                />
                {contactError && (
                  <p className="text-[12.5px] text-[#B4533C]">{contactError}</p>
                )}
                <button
                  type="submit"
                  className="rounded-full bg-[#E7B9A9] hover:bg-[#DCAA99] text-white text-[13.5px] font-medium px-8 py-2.5 transition-colors cursor-pointer"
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
            <p className="text-[12px] text-[#B87C38] font-medium">
              {m.moduleKicker} &middot; {cardDetail.city}
            </p>
            <h3 className="font-serif font-bold text-[28px] leading-tight mt-1">
              {cardDetail.name}
            </h3>
            <ScribbleDivider color="#E7B9A9" className="w-[160px] h-[20px] mt-1.5 mb-5" />

            <p className="text-[13px] font-semibold text-[#555352]">{cardDetail.role}</p>
            <p className="text-[14.5px] leading-relaxed text-[#7B7673] mt-2 mb-5">
              {cardDetail.summary}
            </p>

            <button
              type="button"
              onClick={() => onSwitchModal('courses')}
              className="rounded-full bg-[#E7B9A9] hover:bg-[#DCAA99] text-white text-[13.5px] font-medium px-7 py-2.5 transition-colors cursor-pointer"
            >
              {m.socialCopy.marketBtn}
            </button>
          </div>
        )}

        {/* SOCIAL CHANNEL PREVIEW */}
        {(activeModal === 'social-instagram' ||
          activeModal === 'social-pinterest' ||
          activeModal === 'social-youtube') && (
          <div>
            <h3 className="font-serif font-bold text-[26px] leading-tight">
              {activeModal === 'social-instagram' && m.socialCopy.instagramTitle}
              {activeModal === 'social-pinterest' && m.socialCopy.pinterestTitle}
              {activeModal === 'social-youtube' && m.socialCopy.youtubeTitle}
            </h3>
            <ScribbleDivider color="#E7B9A9" className="w-[150px] h-[20px] mt-1.5 mb-5" />

            <p className="text-[14.5px] leading-relaxed text-[#7B7673] mb-5">
              {activeModal === 'social-instagram' && m.socialCopy.instagramDesc}
              {activeModal === 'social-pinterest' && m.socialCopy.pinterestDesc}
              {activeModal === 'social-youtube' && m.socialCopy.youtubeDesc}
            </p>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onSwitchModal('video')}
                className="rounded-full bg-[#E7B9A9] hover:bg-[#DCAA99] text-white text-[13.5px] font-medium px-7 py-2.5 transition-colors cursor-pointer"
              >
                {m.socialCopy.watchBtn}
              </button>
              <button
                type="button"
                onClick={() => onSwitchModal('courses')}
                className="rounded-full border border-[#E7B9A9] text-[#555352] hover:bg-[#FFEFE0] text-[13.5px] font-medium px-7 py-2.5 transition-colors cursor-pointer"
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
