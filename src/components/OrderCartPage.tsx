import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  Send,
  MessageCircle,
  PackageCheck,
  ArrowLeft,
  ImagePlus,
  CheckCircle2,
  Clock,
  AlertCircle,
  ShieldCheck,
  LogIn,
  Upload,
  PhoneCall,
  ChevronLeft,
} from 'lucide-react';
import { signInWithPopup, User } from 'firebase/auth';
import { Lang, TRANSLATIONS } from '../i18n/translations';
import { HeroToAboutWave, BottomWhiteWave, ScribbleDivider } from './Ornaments';
import { auth, googleProvider, isAdminUser } from '../lib/firebase';
import {
  ArtworkCategory,
  ArtworkRecord,
  BUILT_IN_ARTWORKS,
  buildWhatsappHref,
  ChatMessageRecord,
  ChatThreadRecord,
  compressImageFileToDataUrl,
  createArtworkSubmission,
  createOrderRecord,
  getDeterministicChatId,
  isValidImageString,
  normalizeWhatsappInput,
  sendArtworkChatMessage,
  subscribeApprovedArtworks,
  subscribeChatMessages,
  subscribeParticipantChats,
  subscribeUserArtworks,
} from '../lib/artworksService';

export type ShopCategory = 'All' | 'Homemade' | 'Watercolour' | 'Abstract';
type Currency = 'USD' | 'TZS' | 'KES';

interface CartEntry {
  product: ArtworkRecord;
  qty: number;
}

interface OrderRecord {
  orderId: string;
  customerName: string;
  totalText: string;
  status: string;
}

interface OrderCartPageProps {
  lang: Lang;
  user: User | null;
  authReady: boolean;
  onNavigateHome: (scrollTo?: 'about' | 'partners') => void;
  onNavigateAdmin: () => void;
}

function formatMoney(usd: number, currency: Currency): string {
  if (currency === 'TZS') {
    return `TZS ${Math.round(usd * 2650).toLocaleString('en-US')}`;
  }
  if (currency === 'KES') {
    return `KES ${Math.round(usd * 130).toLocaleString('en-US')}`;
  }
  return `$ ${usd.toFixed(2)} USD`;
}

function formatMsgTime(ms: number): string {
  const d = new Date(ms);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function OrderCartPage({
  lang,
  user,
  authReady,
  onNavigateHome,
  onNavigateAdmin,
}: OrderCartPageProps) {
  const s = TRANSLATIONS[lang].shop;

  const [selectedCategory, setSelectedCategory] = useState<ShopCategory>('All');
  const [currency, setCurrency] = useState<Currency>('USD');
  const [approvedFromDb, setApprovedFromDb] = useState<ArtworkRecord[]>([]);
  const [myPosts, setMyPosts] = useState<ArtworkRecord[]>([]);

  const [cart, setCart] = useState<CartEntry[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [postOpen, setPostOpen] = useState(false);
  const [myPostsOpen, setMyPostsOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<ArtworkRecord | null>(null);

  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerAddress, setBuyerAddress] = useState('');
  const [checkoutError, setCheckoutError] = useState('');
  const [placedOrders, setPlacedOrders] = useState<OrderRecord[]>([]);

  // Real-time Firestore Chat state
  const [chatThreads, setChatThreads] = useState<ChatThreadRecord[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessageRecord[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatSending, setChatSending] = useState(false);
  const [chatError, setChatError] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Post Artwork form state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [postTitle, setPostTitle] = useState('');
  const [postArtist, setPostArtist] = useState('');
  const [postWhatsapp, setPostWhatsapp] = useState('');
  const [postCategory, setPostCategory] = useState<ArtworkCategory>('Homemade');
  const [postPriceUsd, setPostPriceUsd] = useState('220');
  const [postCompareUsd, setPostCompareUsd] = useState('280');
  const [postImageDataUrl, setPostImageDataUrl] = useState<string>('');
  const [postFileName, setPostFileName] = useState<string>('');
  const [fileCompressing, setFileCompressing] = useState(false);
  const [postDescription, setPostDescription] = useState('');
  const [postError, setPostError] = useState('');
  const [postSubmitting, setPostSubmitting] = useState(false);
  const [postSuccess, setPostSuccess] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  // Subscribe to approved artworks visible to all customers
  useEffect(() => {
    const unsubscribe = subscribeApprovedArtworks(
      (items) => setApprovedFromDb(items),
      (err) => console.error('Failed to load approved artworks:', err)
    );
    return unsubscribe;
  }, []);

  // Subscribe to signed-in user's own posted artworks (pending / approved / rejected)
  useEffect(() => {
    if (!authReady || !user?.uid) {
      setMyPosts([]);
      return;
    }
    const unsubscribe = subscribeUserArtworks(
      user.uid,
      (items) => setMyPosts(items),
      (err) => console.error('Failed to load user artworks:', err)
    );
    return unsubscribe;
  }, [authReady, user?.uid]);

  // Subscribe to all chat threads where user is buyer OR poster (artist)
  useEffect(() => {
    if (!authReady || !user?.uid) {
      setChatThreads([]);
      return;
    }
    const unsubscribe = subscribeParticipantChats(
      user.uid,
      (threads) => setChatThreads(threads),
      (err) => console.error('Failed to load chat threads:', err)
    );
    return unsubscribe;
  }, [authReady, user?.uid]);

  // Subscribe to messages for the active chat thread
  useEffect(() => {
    if (!authReady || !user?.uid || !activeChatId) {
      setChatMessages([]);
      return;
    }
    const existingThread = chatThreads.find((t) => t.id === activeChatId);
    if (!existingThread) {
      setChatMessages([]);
      return;
    }
    const unsubscribe = subscribeChatMessages(
      activeChatId,
      (msgs) => setChatMessages(msgs),
      (err) => console.error('Failed to load messages:', err)
    );
    return unsubscribe;
  }, [authReady, user?.uid, activeChatId, chatThreads]);

  // Scroll to bottom of messages
  useEffect(() => {
    if (chatOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages.length, chatOpen]);

  // Pre-fill buyer name/email when signed in
  useEffect(() => {
    if (user) {
      if (!buyerName && user.displayName) setBuyerName(user.displayName);
      if (!buyerEmail && user.email) setBuyerEmail(user.email);
    }
  }, [user, buyerName, buyerEmail]);

  const getProductDescription = (product: ArtworkRecord): string => {
    if (
      product.isBuiltIn &&
      (product.id === 'conceptual-art' ||
        product.id === 'contemporary-art' ||
        product.id === 'geometric-art')
    ) {
      return s.descriptions[product.id];
    }
    return product.description || s.productSubtitle;
  };

  // Approved artworks from Firestore + curated built-in studio artworks
  const allProducts: ArtworkRecord[] = [...approvedFromDb, ...BUILT_IN_ARTWORKS];

  const totalItems = cart.reduce((acc, item) => acc + item.qty, 0);
  const subtotalUsd = cart.reduce((acc, item) => acc + item.product.priceUsd * item.qty, 0);

  const visibleProducts =
    selectedCategory === 'All'
      ? allProducts
      : allProducts.filter((p) => p.category === selectedCategory);

  const addToCart = (product: ArtworkRecord) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { product, qty: 1 }];
    });
  };

  const updateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim() || buyerName.trim().length < 2) {
      setCheckoutError(s.errName);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail.trim())) {
      setCheckoutError(s.errEmail);
      return;
    }
    if (!buyerAddress.trim() || buyerAddress.trim().length < 2) {
      setCheckoutError(s.errAddress);
      return;
    }

    const orderId = `#ART-${Math.floor(1000 + Math.random() * 9000)}`;
    const totalText = formatMoney(subtotalUsd, currency);
    const itemsSummary = cart.map((c) => `${c.product.title} (x${c.qty})`).join(', ');

    if (user && user.emailVerified) {
      try {
        await createOrderRecord(user, {
          orderCode: orderId,
          customerName: buyerName.trim(),
          customerEmail: buyerEmail.trim(),
          deliveryAddress: buyerAddress.trim(),
          currency,
          totalText,
          itemsSummary,
        });
      } catch (err) {
        console.error('Order save failed:', err);
      }
    }

    setPlacedOrders((prev) => [
      {
        orderId,
        customerName: buyerName.trim(),
        totalText,
        status: s.orderStatus,
      },
      ...prev,
    ]);
    setCart([]);
    setBuyerName(user?.displayName || '');
    setBuyerEmail(user?.email || '');
    setBuyerAddress('');
    setCheckoutError('');
  };

  const openChatForProduct = (product: ArtworkRecord) => {
    setActiveProduct(product);
    setChatError('');
    if (user?.uid) {
      setActiveChatId(getDeterministicChatId(product.id, user.uid));
    } else {
      setActiveChatId(null);
    }
    setChatOpen(true);
  };

  const openChatInbox = () => {
    setActiveProduct(null);
    setChatError('');
    setActiveChatId(null);
    setChatOpen(true);
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !user) return;

    const targetChatId =
      activeChatId ||
      (activeProduct ? getDeterministicChatId(activeProduct.id, user.uid) : null);

    if (!targetChatId) return;

    const existingThread = chatThreads.find((t) => t.id === targetChatId);

    setChatSending(true);
    setChatError('');
    try {
      await sendArtworkChatMessage({
        user,
        chatId: targetChatId,
        artwork: activeProduct || undefined,
        existingThread,
        text: chatInput,
      });
      setActiveChatId(targetChatId);
      setChatInput('');
    } catch (err) {
      console.error('Send message failed:', err);
      setChatError(s.chatSendFailed);
    } finally {
      setChatSending(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setPostError('');
    setChatError('');
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (chatOpen && activeProduct && cred.user?.uid) {
        setActiveChatId(getDeterministicChatId(activeProduct.id, cred.user.uid));
      }
    } catch (err) {
      console.error('Sign-in failed:', err);
      setPostError(s.errPostFailed);
    } finally {
      setSigningIn(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPostError('');
    setFileCompressing(true);
    try {
      const compressed = await compressImageFileToDataUrl(file);
      setPostImageDataUrl(compressed);
      setPostFileName(file.name);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg === 'INVALID_FILE_TYPE' || msg === 'DECODE_FAILED') {
        setPostError(s.errFileType);
      } else {
        setPostError(s.errFileSize);
      }
    } finally {
      setFileCompressing(false);
      e.target.value = '';
    }
  };

  const handleSubmitArtwork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (postTitle.trim().length < 2) {
      setPostError(s.errTitle);
      return;
    }
    if (postArtist.trim().length < 2) {
      setPostError(s.errArtist);
      return;
    }
    const normalizedWhatsapp = normalizeWhatsappInput(postWhatsapp);
    if (normalizedWhatsapp === 'INVALID') {
      setPostError(s.errWhatsapp);
      return;
    }
    const parsedPrice = Number(postPriceUsd);
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setPostError(s.errPrice);
      return;
    }
    const parsedCompare = Number(postCompareUsd);
    const compareVal =
      Number.isFinite(parsedCompare) && parsedCompare >= parsedPrice
        ? parsedCompare
        : parsedPrice;

    if (!isValidImageString(postImageDataUrl)) {
      setPostError(s.errImage);
      return;
    }
    if (postDescription.trim().length < 5) {
      setPostError(s.errDesc);
      return;
    }

    setPostSubmitting(true);
    setPostError('');
    try {
      await createArtworkSubmission(user, {
        title: postTitle,
        artist: postArtist,
        category: postCategory,
        priceUsd: parsedPrice,
        compareAtUsd: compareVal,
        imageUrl: postImageDataUrl,
        whatsappUrl: normalizedWhatsapp,
        description: postDescription,
      });
      setPostSuccess(true);
      setPostTitle('');
      setPostArtist('');
      setPostWhatsapp('');
      setPostPriceUsd('220');
      setPostCompareUsd('280');
      setPostImageDataUrl('');
      setPostFileName('');
      setPostDescription('');
    } catch (err) {
      console.error('Artwork submission failed:', err);
      setPostError(s.errPostFailed);
    } finally {
      setPostSubmitting(false);
    }
  };

  const openPostModal = () => {
    setPostSuccess(false);
    setPostError('');
    setPostOpen(true);
  };

  const parsedPreviewPrice = Number(postPriceUsd);
  const currentThread = activeChatId
    ? chatThreads.find((t) => t.id === activeChatId) || null
    : null;
  const currentChatWhatsapp =
    currentThread?.artistWhatsappUrl || activeProduct?.whatsappUrl || '';
  const currentChatTitle =
    currentThread?.artworkTitle || activeProduct?.title || s.chatTitle;
  const currentChatSubtitle = currentThread
    ? currentThread.artistId === user?.uid && currentThread.buyerId !== user?.uid
      ? `${currentThread.buyerName} · ${currentThread.artworkTitle}`
      : `${currentThread.artistName} · ${s.chatDirectLabel}`
    : activeProduct
      ? `${activeProduct.ownerName || activeProduct.artist} · ${s.chatDirectLabel}`
      : s.chatInboxTab;

  return (
    <div className="w-full bg-white text-[#36312E]">
      {/* White Top Shop Intro Band */}
      <section className="w-full bg-white pt-6 pb-8 lg:pt-8 lg:pb-10">
        <div className="max-w-[1160px] mx-auto px-6 lg:px-10">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <button
              type="button"
              onClick={() => onNavigateHome()}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#5C5551] hover:text-[#36312E] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{s.backHome}</span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#FFE8D4] border border-[#D9826C]/70">
                {(['USD', 'TZS', 'KES'] as Currency[]).map((cur) => (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setCurrency(cur)}
                    className={`px-2.5 py-1 text-[11.5px] font-semibold rounded-full transition-colors cursor-pointer ${
                      currency === cur
                        ? 'bg-[#D9826C] text-white shadow-xs'
                        : 'text-[#5C5551] hover:text-[#36312E]'
                    }`}
                  >
                    {cur}
                  </button>
                ))}
              </div>

              {/* Post Artwork Button */}
              <button
                type="button"
                onClick={openPostModal}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#36312E] hover:bg-[#B26418] text-white text-[13px] font-semibold px-4 py-2 transition-colors cursor-pointer whitespace-nowrap shadow-xs"
              >
                <ImagePlus className="w-3.5 h-3.5" />
                <span>{s.postArtworkBtn}</span>
              </button>

              {user && (
                <button
                  type="button"
                  onClick={() => setMyPostsOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FFE8D4] hover:bg-[#D9826C]/30 border border-[#D9826C]/60 text-[#36312E] text-[12.5px] font-semibold px-3.5 py-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{s.mySubmissionsBtn}</span>
                  {myPosts.length > 0 && (
                    <span className="w-5 h-5 rounded-full bg-[#B26418] text-white text-[10.5px] font-bold flex items-center justify-center tabular-nums">
                      {myPosts.length}
                    </span>
                  )}
                </button>
              )}

              {isAdminUser(user) && (
                <button
                  type="button"
                  onClick={onNavigateAdmin}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FFE8D4] hover:bg-[#D9826C] text-[#36312E] hover:text-white border border-[#D9826C] text-[12.5px] font-semibold px-3.5 py-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{s.openAdminHint}</span>
                </button>
              )}

              <button
                type="button"
                onClick={openChatInbox}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#FFE8D4] hover:bg-[#D9826C]/30 border border-[#D9826C]/45 text-[#36312E] text-[13px] font-medium px-4 py-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#B26418]" />
                <span>{s.chatLabel}</span>
                {chatThreads.length > 0 && (
                  <span className="w-5 h-5 rounded-full bg-[#B26418] text-white text-[10.5px] font-bold flex items-center justify-center tabular-nums">
                    {chatThreads.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="inline-flex items-center gap-2 rounded-full bg-[#D9826C] hover:bg-[#C46A54] text-white text-[13px] font-medium px-5 py-2 transition-colors cursor-pointer whitespace-nowrap shadow-[0_6px_16px_-6px_rgba(217,130,108,0.65)]"
              >
                <span>{s.cartLabel}</span>
                <span className="w-5 h-5 rounded-full bg-[#36312E] text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
                  {totalItems}
                </span>
              </button>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="font-serif font-black text-[46px] sm:text-[58px] leading-[0.98] tracking-[-0.025em] text-[#36312E]">
                {s.heading}
              </h1>
              <ScribbleDivider color="#D9826C" className="w-[185px] h-[22px] mt-3" />
            </div>

            <div className="flex flex-wrap items-center gap-4 sm:gap-5 text-[13px] pb-1">
              <span className="text-[#7D746E]">{s.categoryLabel}</span>
              {(['All', 'Homemade', 'Watercolour', 'Abstract'] as ShopCategory[]).map((cat) => {
                const isActive = selectedCategory === cat;
                const label = cat === 'All' ? s.allCategory : cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'font-bold text-[#36312E] underline decoration-[#D9826C] decoration-2 underline-offset-4'
                        : 'font-medium text-[#5C5551] hover:text-[#36312E]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <HeroToAboutWave />

      {/* Warm Peach Blush Gallery Band */}
      <section className="w-full bg-[#FFEFE0] pt-10 pb-14 lg:pt-14 lg:pb-16">
        <div className="max-w-[1160px] mx-auto px-6 lg:px-10">
          <div id="shop-grid" className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12">
            {visibleProducts.map((product) => (
              <article key={product.id} className="group flex flex-col">
                <div className="relative aspect-[296/338] w-full bg-white p-3 border border-[#D9826C]/70 shadow-[0_22px_46px_-14px_rgba(54,49,46,0.28)] transition-transform duration-200 group-hover:-translate-y-1">
                  <button
                    type="button"
                    onClick={() => setActiveProduct(product)}
                    aria-label={product.title}
                    className="w-full h-full block overflow-hidden cursor-pointer"
                  >
                    <img
                      src={product.imageUrl}
                      alt={product.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>

                  <div className="absolute inset-x-3 bottom-3 p-3 bg-gradient-to-t from-[#24201E]/85 via-[#24201E]/45 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => addToCart(product)}
                      className="flex-1 py-2 px-3 rounded-full bg-[#D9826C] hover:bg-[#C46A54] text-white text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {s.addToCart}
                    </button>
                    <button
                      type="button"
                      onClick={() => openChatForProduct(product)}
                      aria-label={s.chatArtistAria}
                      className="p-2 rounded-full bg-white text-[#36312E] hover:bg-[#FFE8D4] transition-colors cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4" />
                    </button>
                    {product.whatsappUrl && (
                      <a
                        href={buildWhatsappHref(product.whatsappUrl, product.title)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={s.whatsappBtn}
                        className="p-2 rounded-full bg-[#25D366] hover:bg-[#1BA952] text-white transition-colors"
                      >
                        <PhoneCall className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="mt-5">
                  <p className="text-[12px] text-[#5C5551]">
                    {product.isBuiltIn ? s.productSubtitle : product.artist}
                  </p>

                  <button
                    type="button"
                    onClick={() => setActiveProduct(product)}
                    className="text-left block mt-1 cursor-pointer"
                  >
                    <h2 className="font-serif font-bold text-[23px] sm:text-[25px] leading-tight tracking-[-0.015em] text-[#36312E] group-hover:text-[#B26418] transition-colors">
                      {product.title}
                    </h2>
                  </button>

                  <div className="mt-1.5 flex items-baseline justify-between gap-2 text-[13px] tabular-nums">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-semibold text-[#36312E]">
                        {formatMoney(product.priceUsd, currency)}
                      </span>
                      {product.compareAtUsd > product.priceUsd && (
                        <span className="text-[#7D746E] line-through">
                          {formatMoney(product.compareAtUsd, currency)}
                        </span>
                      )}
                    </div>

                    {product.whatsappUrl && (
                      <a
                        href={buildWhatsappHref(product.whatsappUrl, product.title)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#1B8A44] hover:text-[#146C34] transition-colors"
                      >
                        <PhoneCall className="w-3 h-3" />
                        <span>{s.whatsappShort}</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <BottomWhiteWave />

      {/* POST ARTWORK MODAL (WITH DEVICE FILE UPLOAD & WHATSAPP NUMBER) */}
      {postOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#24201E]/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPostOpen(false);
          }}
        >
          <div className="bg-white rounded-2xl border border-[#E8D4C2] max-w-[660px] w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 relative shadow-2xl">
            <button
              type="button"
              onClick={() => setPostOpen(false)}
              aria-label="Close"
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#FFE8D4] hover:bg-[#D9826C] text-[#36312E] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h2 className="font-serif font-bold text-[28px] leading-tight text-[#36312E] pr-10">
              {s.postModalTitle}
            </h2>
            <ScribbleDivider color="#D9826C" className="w-[155px] h-[18px] mt-1.5 mb-3" />
            <p className="text-[13.5px] text-[#5C5551] leading-relaxed mb-5">
              {s.postModalSubtitle}
            </p>

            {!user ? (
              <div className="p-6 rounded-xl bg-[#FFEFE0] border border-[#D9826C]/70 text-center space-y-4">
                <p className="text-[14px] text-[#36312E] font-medium">
                  {s.signInPrompt}
                </p>
                {postError && (
                  <p className="text-[12.5px] text-[#C91E3E]">{postError}</p>
                )}
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={signingIn}
                  className="inline-flex items-center gap-2 rounded-full bg-[#D9826C] hover:bg-[#C46A54] disabled:opacity-60 text-white text-[13.5px] font-semibold px-7 py-2.5 transition-colors cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{s.signInGoogleBtn}</span>
                </button>
              </div>
            ) : postSuccess ? (
              <div className="p-6 rounded-xl bg-[#FFE8D4] border border-[#D9826C] space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#B26418] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-serif font-bold text-[19px] text-[#36312E]">
                      {s.postSuccessTitle}
                    </h3>
                    <p className="text-[13.5px] text-[#5C5551] mt-1 leading-relaxed">
                      {s.postSuccessDesc}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setPostSuccess(false)}
                    className="rounded-full bg-[#D9826C] hover:bg-[#C46A54] text-white text-[13px] font-semibold px-6 py-2 transition-colors cursor-pointer"
                  >
                    {s.postArtworkBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPostOpen(false);
                      setMyPostsOpen(true);
                    }}
                    className="rounded-full border border-[#D9826C] text-[#36312E] hover:bg-white text-[13px] font-semibold px-6 py-2 transition-colors cursor-pointer"
                  >
                    {s.mySubmissionsBtn}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitArtwork} className="space-y-4">
                <div className="flex items-center justify-between px-3.5 py-2 rounded-lg bg-[#FFEFE0] border border-[#E8D4C2] text-[12px] text-[#5C5551]">
                  <span>
                    {s.signedInAs}{' '}
                    <strong className="text-[#36312E]">
                      {user.displayName || user.email}
                    </strong>
                  </span>
                </div>

                {/* Image Upload from Device Files */}
                <div>
                  <label className="block text-[12px] font-semibold text-[#36312E] mb-1.5">
                    {s.fieldImageLabel}
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  <div className="rounded-xl border-2 border-dashed border-[#D9826C]/70 bg-[#FFEFE0]/55 p-4 flex flex-col sm:flex-row items-center gap-4">
                    {postImageDataUrl ? (
                      <div className="w-24 h-28 rounded-lg overflow-hidden border border-[#D9826C] bg-white shrink-0 shadow-xs">
                        <img
                          src={postImageDataUrl}
                          alt={postFileName || 'Artwork preview'}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-20 h-20 rounded-xl bg-white border border-[#E8D4C2] flex items-center justify-center text-[#B26418] shrink-0">
                        <Upload className="w-7 h-7" />
                      </div>
                    )}

                    <div className="flex-1 text-center sm:text-left">
                      <p className="text-[12.5px] font-medium text-[#36312E]">
                        {fileCompressing
                          ? s.fileCompressing
                          : postImageDataUrl
                            ? `${s.fileReady}${postFileName ? ` (${postFileName})` : ''}`
                            : s.noFileSelected}
                      </p>
                      <button
                        type="button"
                        disabled={fileCompressing}
                        onClick={() => fileInputRef.current?.click()}
                        className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#36312E] hover:bg-[#D9826C] text-white text-[12.5px] font-semibold px-4 py-2 transition-colors cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>
                          {postImageDataUrl ? s.changeFileBtn : s.chooseFileBtn}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[12px] font-semibold text-[#36312E] mb-1">
                      {s.fieldTitle}
                    </label>
                    <input
                      type="text"
                      value={postTitle}
                      onChange={(e) => setPostTitle(e.target.value)}
                      placeholder={s.fieldTitlePlaceholder}
                      maxLength={120}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#D9C0AC] text-[13px] focus:outline-none focus:border-[#D9826C]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#36312E] mb-1">
                      {s.fieldArtist}
                    </label>
                    <input
                      type="text"
                      value={postArtist}
                      onChange={(e) => setPostArtist(e.target.value)}
                      placeholder={s.fieldArtistPlaceholder}
                      maxLength={100}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#D9C0AC] text-[13px] focus:outline-none focus:border-[#D9826C]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#36312E] mb-1">
                    {s.fieldWhatsapp}
                  </label>
                  <input
                    type="tel"
                    value={postWhatsapp}
                    onChange={(e) => setPostWhatsapp(e.target.value)}
                    placeholder={s.fieldWhatsappPlaceholder}
                    maxLength={24}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D9C0AC] text-[13px] focus:outline-none focus:border-[#D9826C]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-[12px] font-semibold text-[#36312E] mb-1">
                      {s.fieldCategory}
                    </label>
                    <select
                      value={postCategory}
                      onChange={(e) => setPostCategory(e.target.value as ArtworkCategory)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#D9C0AC] bg-white text-[13px] focus:outline-none focus:border-[#D9826C]"
                    >
                      <option value="Homemade">Homemade</option>
                      <option value="Watercolour">Watercolour</option>
                      <option value="Abstract">Abstract</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#36312E] mb-1">
                      {s.fieldPriceUsd}
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={postPriceUsd}
                      onChange={(e) => setPostPriceUsd(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#D9C0AC] text-[13px] focus:outline-none focus:border-[#D9826C]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#36312E] mb-1">
                      {s.fieldCompareUsd}
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={postCompareUsd}
                      onChange={(e) => setPostCompareUsd(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#D9C0AC] text-[13px] focus:outline-none focus:border-[#D9826C]"
                    />
                  </div>
                </div>

                {Number.isFinite(parsedPreviewPrice) && parsedPreviewPrice > 0 && (
                  <p className="text-[11.5px] font-semibold text-[#B26418] tabular-nums">
                    TZS {Math.round(parsedPreviewPrice * 2650).toLocaleString('en-US')} · KES{' '}
                    {Math.round(parsedPreviewPrice * 130).toLocaleString('en-US')}
                  </p>
                )}

                <div>
                  <label className="block text-[12px] font-semibold text-[#36312E] mb-1">
                    {s.fieldDesc}
                  </label>
                  <textarea
                    rows={3}
                    value={postDescription}
                    onChange={(e) => setPostDescription(e.target.value)}
                    placeholder={s.fieldDescPlaceholder}
                    maxLength={1000}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D9C0AC] text-[13px] focus:outline-none focus:border-[#D9826C]"
                  />
                </div>

                {postError && (
                  <p className="text-[12.5px] font-medium text-[#C91E3E]">{postError}</p>
                )}

                <button
                  type="submit"
                  disabled={postSubmitting || fileCompressing}
                  className="w-full py-3 rounded-full bg-[#D9826C] hover:bg-[#C46A54] disabled:opacity-60 text-white text-[13.5px] font-semibold transition-colors cursor-pointer"
                >
                  {postSubmitting ? s.submittingBtn : s.submitArtworkBtn}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MY SUBMITTED ARTWORKS STATUS MODAL */}
      {myPostsOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#24201E]/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMyPostsOpen(false);
          }}
        >
          <div className="bg-white rounded-2xl border border-[#E8D4C2] max-w-[620px] w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 relative shadow-2xl">
            <button
              type="button"
              onClick={() => setMyPostsOpen(false)}
              aria-label="Close"
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#FFE8D4] hover:bg-[#D9826C] text-[#36312E] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h2 className="font-serif font-bold text-[26px] text-[#36312E] pr-10">
              {s.myPostsTitle}
            </h2>
            <ScribbleDivider color="#D9826C" className="w-[140px] h-[16px] mt-1.5 mb-5" />

            {myPosts.length === 0 ? (
              <p className="text-[14px] text-[#5C5551] py-6">{s.noPostsYet}</p>
            ) : (
              <div className="space-y-3">
                {myPosts.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl bg-[#FFEFE0]/65 border border-[#E8D4C2] flex gap-3.5 items-center"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-16 h-20 object-cover rounded-lg border border-[#D9826C]/60 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-serif font-bold text-[17px] text-[#36312E] truncate">
                        {item.title}
                      </h3>
                      <p className="text-[12px] text-[#5C5551]">
                        {item.artist} · {formatMoney(item.priceUsd, currency)}
                      </p>
                      <div className="mt-1.5 inline-flex items-center gap-1.5 text-[11.5px] font-semibold">
                        {item.status === 'approved' && (
                          <span className="inline-flex items-center gap-1 text-[#2E6B47] bg-[#E5F4EB] px-2.5 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {s.statusApproved}
                          </span>
                        )}
                        {item.status === 'pending' && (
                          <span className="inline-flex items-center gap-1 text-[#B26418] bg-[#FFE8D4] px-2.5 py-0.5 rounded-full">
                            <Clock className="w-3.5 h-3.5" />
                            {s.statusPending}
                          </span>
                        )}
                        {item.status === 'rejected' && (
                          <span className="inline-flex items-center gap-1 text-[#C91E3E] bg-[#FCE8EC] px-2.5 py-0.5 rounded-full">
                            <AlertCircle className="w-3.5 h-3.5" />
                            {s.statusRejected}
                          </span>
                        )}
                      </div>
                      {item.reviewNote && (
                        <p className="text-[12px] text-[#5C5551] mt-1">
                          {item.reviewNote}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* PRODUCT DETAIL MODAL */}
      {activeProduct && !chatOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#24201E]/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveProduct(null);
          }}
        >
          <div className="bg-white rounded-2xl border border-[#E8D4C2] max-w-[680px] w-full p-6 sm:p-8 relative shadow-2xl grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
            <button
              type="button"
              onClick={() => setActiveProduct(null)}
              aria-label="Close"
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#FFE8D4] hover:bg-[#D9826C] text-[#36312E] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="aspect-[296/338] w-full overflow-hidden rounded-xl border border-[#D9826C]/70 shadow-md">
              <img
                src={activeProduct.imageUrl}
                alt={activeProduct.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div>
              <p className="text-[12px] text-[#B26418] font-medium">{activeProduct.artist}</p>
              <h3 className="font-serif font-bold text-[28px] leading-tight text-[#36312E] mt-1">
                {activeProduct.title}
              </h3>
              <ScribbleDivider color="#D9826C" className="w-[120px] h-[16px] mt-2 mb-3" />
              <div className="flex items-baseline gap-2.5 text-[14.5px] tabular-nums">
                <span className="font-bold text-[#36312E]">
                  {formatMoney(activeProduct.priceUsd, currency)}
                </span>
                {activeProduct.compareAtUsd > activeProduct.priceUsd && (
                  <span className="text-[#7D746E] line-through">
                    {formatMoney(activeProduct.compareAtUsd, currency)}
                  </span>
                )}
              </div>
              <p className="text-[13.5px] leading-relaxed text-[#5C5551] mt-4">
                {getProductDescription(activeProduct)}
              </p>

              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    addToCart(activeProduct);
                    setActiveProduct(null);
                    setCartOpen(true);
                  }}
                  className="w-full py-3 rounded-full bg-[#D9826C] hover:bg-[#C46A54] text-white text-[13px] font-semibold transition-colors cursor-pointer"
                >
                  {s.addAndOrder}
                </button>
                <button
                  type="button"
                  onClick={() => openChatForProduct(activeProduct)}
                  className="w-full py-2.5 rounded-full border border-[#D9826C] text-[#36312E] hover:bg-[#FFE8D4] text-[13px] font-semibold transition-colors cursor-pointer"
                >
                  {s.messageArtist}
                </button>
                {activeProduct.whatsappUrl && (
                  <a
                    href={buildWhatsappHref(activeProduct.whatsappUrl, activeProduct.title)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 rounded-full bg-[#25D366] hover:bg-[#1BA952] text-white text-[13px] font-semibold transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <PhoneCall className="w-4 h-4" />
                    <span>{s.whatsappBtn}</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CART & ORDER CHECKOUT DRAWER */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#24201E]/50 flex justify-end"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCartOpen(false);
          }}
        >
          <div className="w-full max-w-[440px] h-full bg-white shadow-2xl border-l border-[#E8D4C2] flex flex-col justify-between p-6 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#E8D4C2]">
                <h2 className="font-serif font-bold text-[26px] text-[#36312E]">
                  {s.cartTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  aria-label="Close cart"
                  className="w-9 h-9 rounded-full bg-[#FFE8D4] hover:bg-[#D9826C] text-[#36312E] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {cart.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-[14px] text-[#5C5551]">{s.emptyCart}</p>
                </div>
              ) : (
                <div className="divide-y divide-[#E8D4C2] mt-2">
                  {cart.map(({ product, qty }) => (
                    <div key={product.id} className="py-4 flex gap-3.5 items-center">
                      <img
                        src={product.imageUrl}
                        alt={product.title}
                        referrerPolicy="no-referrer"
                        className="w-16 h-20 object-cover rounded-lg border border-[#D9826C]/60 shrink-0 shadow-xs"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-serif font-bold text-[16px] text-[#36312E] truncate">
                          {product.title}
                        </h4>
                        <p className="text-[12.5px] text-[#5C5551] tabular-nums mt-0.5">
                          {formatMoney(product.priceUsd, currency)}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            type="button"
                            onClick={() => updateQty(product.id, -1)}
                            aria-label="Decrease quantity"
                            className="w-6 h-6 rounded-full border border-[#D9826C] flex items-center justify-center hover:bg-[#FFE8D4] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-[12.5px] font-semibold tabular-nums px-1">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(product.id, 1)}
                            aria-label="Increase quantity"
                            className="w-6 h-6 rounded-full border border-[#D9826C] flex items-center justify-center hover:bg-[#FFE8D4] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        aria-label="Remove item"
                        className="p-1.5 text-[#5C5551] hover:text-[#C91E3E] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {placedOrders.length > 0 && (
                <div className="mt-6 space-y-2">
                  <p className="text-[12px] font-bold tracking-wider text-[#B26418]">
                    {s.confirmedOrders}
                  </p>
                  {placedOrders.map((ord) => (
                    <div
                      key={ord.orderId}
                      className="p-3.5 rounded-xl bg-[#FFE8D4] border border-[#D9826C] flex items-start gap-2.5"
                    >
                      <PackageCheck className="w-4 h-4 text-[#B26418] shrink-0 mt-0.5" />
                      <div className="text-[12.5px]">
                        <p className="font-bold text-[#36312E]">
                          {ord.orderId} &middot; {ord.totalText}
                        </p>
                        <p className="text-[#5C5551]">
                          {ord.customerName} — {ord.status}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <form onSubmit={handleCheckout} className="pt-4 border-t border-[#E8D4C2] space-y-3 mt-6">
                <div className="flex items-center justify-between text-[15px] font-bold text-[#36312E]">
                  <span>{s.subtotal}</span>
                  <span className="tabular-nums">{formatMoney(subtotalUsd, currency)}</span>
                </div>

                <input
                  type="text"
                  placeholder={s.namePlaceholder}
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D9C0AC] text-[13px] focus:outline-none focus:border-[#D9826C]"
                />
                <input
                  type="email"
                  placeholder={s.emailPlaceholder}
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D9C0AC] text-[13px] focus:outline-none focus:border-[#D9826C]"
                />
                <input
                  type="text"
                  placeholder={s.addressPlaceholder}
                  value={buyerAddress}
                  onChange={(e) => setBuyerAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D9C0AC] text-[13px] focus:outline-none focus:border-[#D9826C]"
                />
                {checkoutError && (
                  <p className="text-[12px] text-[#C91E3E]">{checkoutError}</p>
                )}
                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-[#D9826C] hover:bg-[#C46A54] text-white text-[13.5px] font-semibold transition-colors cursor-pointer"
                >
                  {s.confirmOrder}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* LIVE BUYER-TO-POSTER CHAT & WHATSAPP DRAWER */}
      {chatOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#24201E]/50 flex justify-end"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setChatOpen(false);
          }}
        >
          <div className="w-full max-w-[430px] h-full bg-[#FFFDFB] shadow-2xl border-l border-[#E8D4C2] flex flex-col p-6">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E8D4C2]">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  {activeChatId && chatThreads.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveChatId(null);
                        setActiveProduct(null);
                      }}
                      aria-label={s.chatInboxTab}
                      className="p-1 rounded-full bg-[#FFE8D4] hover:bg-[#D9826C] text-[#36312E] hover:text-white transition-colors cursor-pointer shrink-0"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  )}
                  <h2 className="font-serif font-bold text-[22px] text-[#36312E] truncate">
                    {activeChatId ? currentChatTitle : s.chatTitle}
                  </h2>
                </div>
                <p className="text-[12px] text-[#5C5551] truncate mt-0.5">
                  {activeChatId ? currentChatSubtitle : s.chatInboxTab}
                </p>

                {currentChatWhatsapp && activeChatId && (
                  <a
                    href={buildWhatsappHref(currentChatWhatsapp, currentChatTitle)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#25D366] hover:bg-[#1BA952] text-white text-[11.5px] font-semibold px-3 py-1 transition-colors"
                  >
                    <PhoneCall className="w-3 h-3" />
                    <span>{s.whatsappBtn}</span>
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={() => setChatOpen(false)}
                aria-label="Close chat"
                className="w-9 h-9 rounded-full bg-[#FFE8D4] hover:bg-[#D9826C] text-[#36312E] hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!user ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center px-4 space-y-4">
                <MessageCircle className="w-10 h-10 text-[#D9826C]" />
                <p className="text-[14px] text-[#36312E] font-medium leading-relaxed">
                  {s.chatSignInPrompt}
                </p>
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={signingIn}
                  className="inline-flex items-center gap-2 rounded-full bg-[#D9826C] hover:bg-[#C46A54] text-white text-[13px] font-semibold px-6 py-2.5 transition-colors cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{s.signInGoogleBtn}</span>
                </button>
                {activeProduct?.whatsappUrl && (
                  <a
                    href={buildWhatsappHref(activeProduct.whatsappUrl, activeProduct.title)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#25D366] hover:bg-[#1BA952] text-white text-[13px] font-semibold px-6 py-2.5 transition-colors"
                  >
                    <PhoneCall className="w-4 h-4" />
                    <span>{s.whatsappBtn}</span>
                  </a>
                )}
              </div>
            ) : !activeChatId ? (
              /* Inbox List (both Customer inquiries and Poster replies!) */
              <div className="flex-1 overflow-y-auto py-4 space-y-3">
                {chatThreads.length === 0 ? (
                  <div className="py-12 text-center px-4">
                    <p className="text-[13.5px] text-[#5C5551] leading-relaxed">
                      {s.chatNoThreads}
                    </p>
                  </div>
                ) : (
                  chatThreads.map((thread) => {
                    const isUserPoster =
                      thread.artistId === user.uid && thread.buyerId !== user.uid;
                    const partnerName = isUserPoster
                      ? thread.buyerName
                      : thread.artistName;
                    return (
                      <button
                        key={thread.id}
                        type="button"
                        onClick={() => setActiveChatId(thread.id)}
                        className="w-full text-left p-3.5 rounded-xl bg-white hover:bg-[#FFEFE0] border border-[#E8D4C2] hover:border-[#D9826C] flex items-center gap-3 transition-colors cursor-pointer"
                      >
                        <img
                          src={thread.artworkImageUrl}
                          alt={thread.artworkTitle}
                          className="w-12 h-14 object-cover rounded-lg border border-[#D9826C]/60 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline justify-between gap-2">
                            <p className="font-serif font-bold text-[15.5px] text-[#36312E] truncate">
                              {thread.artworkTitle}
                            </p>
                            <span className="text-[10.5px] text-[#7D746E] tabular-nums shrink-0">
                              {formatMsgTime(thread.updatedAtMs)}
                            </span>
                          </div>
                          <p className="text-[11.5px] font-semibold text-[#B26418] truncate">
                            {partnerName}
                          </p>
                          <p className="text-[12.5px] text-[#5C5551] truncate mt-0.5">
                            {thread.lastMessage}
                          </p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            ) : (
              /* Active Live Conversation */
              <>
                <div className="flex-1 overflow-y-auto py-4 space-y-3">
                  {chatMessages.length === 0 ? (
                    <div className="py-10 text-center px-4">
                      <p className="text-[13px] text-[#5C5551] leading-relaxed">
                        {s.chatStartPrompt.replace(
                          '{artist}',
                          currentThread?.artistName ||
                            activeProduct?.ownerName ||
                            activeProduct?.artist ||
                            'ARTIVO'
                        )}
                      </p>
                    </div>
                  ) : (
                    chatMessages.map((msg) => {
                      const isMine = msg.senderId === user.uid;
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                        >
                          <span className="text-[10.5px] font-semibold text-[#7D746E] mb-0.5 px-1">
                            {msg.senderName}
                          </span>
                          <div
                            className={`max-w-[82%] px-4 py-2.5 rounded-2xl text-[13px] leading-relaxed ${
                              isMine
                                ? 'bg-[#D9826C] text-white'
                                : 'bg-[#FFE8D4] text-[#36312E] border border-[#D9826C]/60'
                            }`}
                          >
                            {msg.text}
                          </div>
                          <span className="text-[10.5px] text-[#7D746E] mt-1 tabular-nums">
                            {formatMsgTime(msg.createdAtMs)}
                          </span>
                        </div>
                      );
                    })
                  )}
                  <div ref={chatEndRef} />
                </div>

                {chatError && (
                  <p className="text-[12px] text-[#C91E3E] pb-1.5">{chatError}</p>
                )}

                <form
                  onSubmit={handleSendChat}
                  className="pt-3 border-t border-[#E8D4C2] flex gap-2"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder={s.chatPlaceholder}
                    maxLength={1000}
                    className="flex-1 px-3.5 py-2.5 rounded-full border border-[#D9C0AC] text-[13px] focus:outline-none focus:border-[#D9826C]"
                  />
                  <button
                    type="submit"
                    disabled={chatSending}
                    aria-label="Send message"
                    className="px-4 rounded-full bg-[#D9826C] hover:bg-[#C46A54] disabled:opacity-60 text-white flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
