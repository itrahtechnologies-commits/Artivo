import React, { useState } from 'react';
import { X, Plus, Minus, Trash2, Send, MessageCircle, PackageCheck, ArrowLeft } from 'lucide-react';
import { Lang } from '../i18n/translations';
import { HeroToAboutWave, BottomWhiteWave, ScribbleDivider } from './Ornaments';

export type ShopCategory = 'All' | 'Homemade' | 'Watercolour' | 'Abstract';
type Currency = 'USD' | 'TZS' | 'KES';

interface ArtworkProduct {
  id: string;
  title: string;
  subtitle: string;
  subtitleSw: string;
  category: Exclude<ShopCategory, 'All'>;
  priceUsd: number;
  compareAtUsd: number;
  image: string;
  artist: string;
  descriptionEn: string;
  descriptionSw: string;
}

const SHOP_PRODUCTS: ArtworkProduct[] = [
  {
    id: 'conceptual-art',
    title: 'Conceptual Art',
    subtitle: 'Mixed media on resin canvas',
    subtitleSw: 'Mchanganyiko wa rangi kwenye turubai',
    category: 'Watercolour',
    priceUsd: 399,
    compareAtUsd: 480,
    image: '/assets/images/shop-conceptual.jpg',
    artist: 'Amina Hassan · Dar es Salaam',
    descriptionEn:
      'Sunlit harbour watercolour framed in natural oak, combining expressive brushwork with warm architectural tones.',
    descriptionSw:
      'Mchoro wa rangi za maji wenye mwanga wa jua kwenye fremu ya mbao asilia, ukiunganisha uhalisia na utulivu.',
  },
  {
    id: 'contemporary-art',
    title: 'Contemporary Art',
    subtitle: 'Mixed media on resin canvas',
    subtitleSw: 'Mchanganyiko wa rangi kwenye turubai',
    category: 'Homemade',
    priceUsd: 399,
    compareAtUsd: 480,
    image: '/assets/images/shop-contemporary.jpg',
    artist: 'Neema Mushi · Arusha',
    descriptionEn:
      'Layered mountain horizon textured with gold-leaf accents and earth pigments, mounted in a clean white gallery frame.',
    descriptionSw:
      'Mandhari ya milima iliyochorwa kwa rangi za udongo na dhahabu, ikiwa ndani ya fremu nyeupe ya kisasa.',
  },
  {
    id: 'geometric-art',
    title: 'Geometric Art',
    subtitle: 'Mixed media on resin canvas',
    subtitleSw: 'Mchanganyiko wa rangi kwenye turubai',
    category: 'Abstract',
    priceUsd: 350,
    compareAtUsd: 400,
    image: '/assets/images/shop-geometric.jpg',
    artist: 'Brian Ochieng · Nairobi',
    descriptionEn:
      'Vibrant botanical portrait blending teal, ochre, and organic floral forms sealed on archival resin canvas.',
    descriptionSw:
      'Taswira ya kisasa yenye mchanganyiko wa rangi angavu za kijani, dhahabu na maumbo ya kijiometri.',
  },
];

interface CartEntry {
  product: ArtworkProduct;
  qty: number;
}

interface ChatMessage {
  id: string;
  sender: 'buyer' | 'artist';
  text: string;
  time: string;
}

interface OrderRecord {
  orderId: string;
  customerName: string;
  totalText: string;
  status: string;
}

interface OrderCartPageProps {
  lang: Lang;
  onNavigateHome: (scrollTo?: 'about' | 'partners') => void;
}

function formatMoney(usd: number, currency: Currency): string {
  if (currency === 'TZS') {
    return `TZS ${(usd * 2650).toLocaleString('en-US')}`;
  }
  if (currency === 'KES') {
    return `KES ${(usd * 130).toLocaleString('en-US')}`;
  }
  return `$ ${usd.toFixed(2)} USD`;
}

export function OrderCartPage({
  lang,
  onNavigateHome,
}: OrderCartPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<ShopCategory>('All');
  const [currency, setCurrency] = useState<Currency>('USD');
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<ArtworkProduct | null>(null);

  // Checkout state
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerAddress, setBuyerAddress] = useState('');
  const [checkoutError, setCheckoutError] = useState('');
  const [placedOrders, setPlacedOrders] = useState<OrderRecord[]>([]);

  // Live Artist Chat state
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      sender: 'artist',
      text:
        lang === 'sw'
          ? 'Karibu ARTIVO! Niulize kuhusu ukubwa wa fremu, bei kwa TZS/KES, au usafirishaji wa kazi yoyote.'
          : 'Welcome to ARTIVO! Feel free to ask about frame sizing, TZS/KES pricing, or shipping for any artwork.',
      time: '10:15',
    },
  ]);

  const totalItems = cart.reduce((acc, item) => acc + item.qty, 0);
  const subtotalUsd = cart.reduce((acc, item) => acc + item.product.priceUsd * item.qty, 0);

  const visibleProducts =
    selectedCategory === 'All'
      ? SHOP_PRODUCTS
      : SHOP_PRODUCTS.filter((p) => p.category === selectedCategory);

  const addToCart = (product: ArtworkProduct) => {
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

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim()) {
      setCheckoutError(lang === 'sw' ? 'Weka jina lako kamili.' : 'Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail.trim())) {
      setCheckoutError(lang === 'sw' ? 'Weka barua pepe sahihi.' : 'Please enter a valid email.');
      return;
    }
    if (!buyerAddress.trim()) {
      setCheckoutError(lang === 'sw' ? 'Weka mji au anwani ya usafirishaji.' : 'Please enter delivery city or address.');
      return;
    }

    const orderId = `#ART-${Math.floor(1000 + Math.random() * 9000)}`;
    setPlacedOrders((prev) => [
      {
        orderId,
        customerName: buyerName.trim(),
        totalText: formatMoney(subtotalUsd, currency),
        status: lang === 'sw' ? 'Imethibitishwa · Inaandaliwa' : 'Confirmed · Preparing Shipment',
      },
      ...prev,
    ]);
    setCart([]);
    setBuyerName('');
    setBuyerEmail('');
    setBuyerAddress('');
    setCheckoutError('');
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'buyer',
      text: chatInput.trim(),
      time: timeStr,
    };
    setMessages((prev) => [...prev, userMsg]);
    setChatInput('');

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          sender: 'artist',
          text:
            lang === 'sw'
              ? 'Asante kwa ujumbe wako! Kazi hii inapatikana tayari ikiwa na fremu na inaweza kutumwa ndani ya saa 48.'
              : 'Thanks for reaching out! This piece is currently in stock with its gallery frame and ships within 48 hours.',
          time: timeStr,
        },
      ]);
    }, 450);
  };

  return (
    <div className="w-full bg-white text-[#555352]">
      {/* White Top Shop Intro Band (matches Homepage Hero canvas) */}
      <section className="w-full bg-white pt-6 pb-8 lg:pt-8 lg:pb-10">
        <div className="max-w-[1160px] mx-auto px-6 lg:px-10">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <button
              type="button"
              onClick={() => onNavigateHome()}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#7B7673] hover:text-[#555352] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{lang === 'sw' ? 'Rudi Nyumbani' : 'Back to Home'}</span>
            </button>

            {/* Currency + Chat + Cart Action Strip */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#FFEFE0] border border-[#EBB8A6]/70">
                {(['USD', 'TZS', 'KES'] as Currency[]).map((cur) => (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setCurrency(cur)}
                    className={`px-2.5 py-1 text-[11.5px] font-semibold rounded-full transition-colors cursor-pointer ${
                      currency === cur
                        ? 'bg-[#E7B9A9] text-white'
                        : 'text-[#7B7673] hover:text-[#555352]'
                    }`}
                  >
                    {cur}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setChatOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#FFEFE0] hover:bg-[#EBB8A6]/45 text-[#555352] text-[13px] font-medium px-4 py-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#B87C38]" />
                <span>{lang === 'sw' ? 'Chati' : 'Chat'}</span>
              </button>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="inline-flex items-center gap-2 rounded-full bg-[#E7B9A9] hover:bg-[#DCAA99] text-white text-[13px] font-medium px-5 py-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{lang === 'sw' ? 'Kikapu' : 'Cart'}</span>
                <span className="w-5 h-5 rounded-full bg-[#555352] text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
                  {totalItems}
                </span>
              </button>
            </div>
          </div>

          {/* Heading + Category Filter Row */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="font-serif font-black text-[46px] sm:text-[58px] leading-[0.98] tracking-[-0.025em] text-[#555352]">
                {lang === 'sw' ? 'Duka & Oda' : 'Shop'}
              </h1>
              <ScribbleDivider color="#E7B9A9" className="w-[185px] h-[22px] mt-3" />
            </div>

            <div className="flex flex-wrap items-center gap-4 sm:gap-5 text-[13px] pb-1">
              <span className="text-[#85807D]">
                {lang === 'sw' ? 'Chagua kundi:' : 'Shop by category:'}
              </span>
              {(['All', 'Homemade', 'Watercolour', 'Abstract'] as ShopCategory[]).map((cat) => {
                const isActive = selectedCategory === cat;
                const label =
                  cat === 'All'
                    ? lang === 'sw'
                      ? 'Zote'
                      : 'All'
                    : cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'font-bold text-[#555352] underline decoration-[#E7B9A9] decoration-2 underline-offset-4'
                        : 'font-medium text-[#7B7673] hover:text-[#555352]'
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

      {/* Organic Wave Transition matching Homepage */}
      <HeroToAboutWave />

      {/* Warm Peach Blush Gallery Band (matches Homepage About Section #FFEFE0) */}
      <section className="w-full bg-[#FFEFE0] pt-10 pb-14 lg:pt-14 lg:pb-16">
        <div className="max-w-[1160px] mx-auto px-6 lg:px-10">
          <div id="shop-grid" className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12">
            {visibleProducts.map((product) => (
              <article key={product.id} className="group flex flex-col">
                {/* Artwork Photo Frame with White Studio Mat & Peach Hairline */}
                <div className="relative aspect-[296/338] w-full bg-white p-3 border border-[#EBB8A6]/75 shadow-[0_20px_44px_-14px_rgba(85,83,82,0.22)] transition-transform duration-200 group-hover:-translate-y-1">
                  <button
                    type="button"
                    onClick={() => setActiveProduct(product)}
                    aria-label={product.title}
                    className="w-full h-full block overflow-hidden cursor-pointer"
                  >
                    <img
                      src={product.image}
                      alt={product.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>

                  {/* Hover Quick Actions */}
                  <div className="absolute inset-x-3 bottom-3 p-3 bg-gradient-to-t from-[#3B3633]/80 via-[#3B3633]/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => addToCart(product)}
                      className="flex-1 py-2 px-3 rounded-full bg-[#E7B9A9] hover:bg-[#DCAA99] text-white text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {lang === 'sw' ? '+ Weka Kwenye Kikapu' : '+ Add to Cart'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveProduct(product);
                        setChatOpen(true);
                      }}
                      aria-label={lang === 'sw' ? 'Zungumza na msanii' : 'Chat with artist'}
                      className="p-2 rounded-full bg-white text-[#555352] hover:bg-[#FFEFE0] transition-colors cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Clean 3-Line Editorial Metadata */}
                <div className="mt-5">
                  <p className="text-[12px] text-[#7B7673]">
                    {lang === 'sw' ? product.subtitleSw : product.subtitle}
                  </p>

                  <button
                    type="button"
                    onClick={() => setActiveProduct(product)}
                    className="text-left block mt-1 cursor-pointer"
                  >
                    <h2 className="font-serif font-bold text-[23px] sm:text-[25px] leading-tight tracking-[-0.015em] text-[#555352] group-hover:text-[#B87C38] transition-colors">
                      {product.title}
                    </h2>
                  </button>

                  <div className="mt-1.5 flex items-baseline gap-2.5 text-[13px] tabular-nums">
                    <span className="font-semibold text-[#555352]">
                      {formatMoney(product.priceUsd, currency)}
                    </span>
                    <span className="text-[#A7A29E] line-through">
                      {formatMoney(product.compareAtUsd, currency)}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Matching Bottom White Wave leading into Footer */}
      <BottomWhiteWave />

      {/* PRODUCT DETAIL MODAL */}
      {activeProduct && !chatOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#2E2A28]/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveProduct(null);
          }}
        >
          <div className="bg-white rounded-2xl border border-[#EFE3D7] max-w-[680px] w-full p-6 sm:p-8 relative shadow-2xl grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
            <button
              type="button"
              onClick={() => setActiveProduct(null)}
              aria-label="Close"
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#FFEFE0] hover:bg-[#E7B9A9] text-[#555352] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="aspect-[296/338] w-full overflow-hidden rounded-xl border border-[#EBB8A6]/70 shadow-md">
              <img
                src={activeProduct.image}
                alt={activeProduct.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div>
              <p className="text-[12px] text-[#B87C38] font-medium">{activeProduct.artist}</p>
              <h3 className="font-serif font-bold text-[28px] leading-tight text-[#555352] mt-1">
                {activeProduct.title}
              </h3>
              <ScribbleDivider color="#E7B9A9" className="w-[120px] h-[16px] mt-2 mb-3" />
              <div className="flex items-baseline gap-2.5 text-[14.5px] tabular-nums">
                <span className="font-bold text-[#555352]">
                  {formatMoney(activeProduct.priceUsd, currency)}
                </span>
                <span className="text-[#A7A29E] line-through">
                  {formatMoney(activeProduct.compareAtUsd, currency)}
                </span>
              </div>
              <p className="text-[13.5px] leading-relaxed text-[#7B7673] mt-4">
                {lang === 'sw' ? activeProduct.descriptionSw : activeProduct.descriptionEn}
              </p>

              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    addToCart(activeProduct);
                    setActiveProduct(null);
                    setCartOpen(true);
                  }}
                  className="w-full py-3 rounded-full bg-[#E7B9A9] hover:bg-[#DCAA99] text-white text-[13px] font-semibold transition-colors cursor-pointer"
                >
                  {lang === 'sw' ? 'Weka Kwenye Kikapu & Agiza' : 'Add to Cart & Order'}
                </button>
                <button
                  type="button"
                  onClick={() => setChatOpen(true)}
                  className="w-full py-2.5 rounded-full border border-[#E7B9A9] text-[#555352] hover:bg-[#FFEFE0] text-[13px] font-semibold transition-colors cursor-pointer"
                >
                  {lang === 'sw' ? 'Zungumza na Msanii (Chati)' : 'Message Artist (Chat)'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CART & ORDER CHECKOUT SLIDE-OVER DRAWER */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#2E2A28]/45 flex justify-end"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCartOpen(false);
          }}
        >
          <div className="w-full max-w-[440px] h-full bg-white shadow-2xl border-l border-[#EFE3D7] flex flex-col justify-between p-6 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#F2E6DA]">
                <h2 className="font-serif font-bold text-[26px] text-[#555352]">
                  {lang === 'sw' ? 'Kikapu & Oda' : 'Cart & Order'}
                </h2>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  aria-label="Close cart"
                  className="w-9 h-9 rounded-full bg-[#FFEFE0] hover:bg-[#E7B9A9] text-[#555352] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {cart.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-[14px] text-[#7B7673]">
                    {lang === 'sw'
                      ? 'Kikapu chako hakina kazi kwa sasa.'
                      : 'Your cart is currently empty.'}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[#F2E6DA] mt-2">
                  {cart.map(({ product, qty }) => (
                    <div key={product.id} className="py-4 flex gap-3.5 items-center">
                      <img
                        src={product.image}
                        alt={product.title}
                        referrerPolicy="no-referrer"
                        className="w-16 h-20 object-cover rounded-lg border border-[#EBB8A6]/60 shrink-0 shadow-xs"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-serif font-bold text-[16px] text-[#555352] truncate">
                          {product.title}
                        </h4>
                        <p className="text-[12.5px] text-[#7B7673] tabular-nums mt-0.5">
                          {formatMoney(product.priceUsd, currency)}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            type="button"
                            onClick={() => updateQty(product.id, -1)}
                            aria-label="Decrease quantity"
                            className="w-6 h-6 rounded-full border border-[#EBB8A6] flex items-center justify-center hover:bg-[#FFEFE0] cursor-pointer"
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
                            className="w-6 h-6 rounded-full border border-[#EBB8A6] flex items-center justify-center hover:bg-[#FFEFE0] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        aria-label="Remove item"
                        className="p-1.5 text-[#7B7673] hover:text-[#CE2846] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Recent Confirmed Orders */}
              {placedOrders.length > 0 && (
                <div className="mt-6 space-y-2">
                  <p className="text-[12px] font-bold tracking-wider text-[#B87C38]">
                    {lang === 'sw' ? 'Oda Zilizothibitishwa' : 'Confirmed Orders'}
                  </p>
                  {placedOrders.map((ord) => (
                    <div
                      key={ord.orderId}
                      className="p-3.5 rounded-xl bg-[#FFEFE0] border border-[#EBB8A6] flex items-start gap-2.5"
                    >
                      <PackageCheck className="w-4 h-4 text-[#B87C38] shrink-0 mt-0.5" />
                      <div className="text-[12.5px]">
                        <p className="font-bold text-[#555352]">
                          {ord.orderId} &middot; {ord.totalText}
                        </p>
                        <p className="text-[#7B7673]">
                          {ord.customerName} — {ord.status}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <form onSubmit={handleCheckout} className="pt-4 border-t border-[#F2E6DA] space-y-3 mt-6">
                <div className="flex items-center justify-between text-[15px] font-bold text-[#555352]">
                  <span>{lang === 'sw' ? 'Jumla:' : 'Subtotal:'}</span>
                  <span className="tabular-nums">{formatMoney(subtotalUsd, currency)}</span>
                </div>

                <input
                  type="text"
                  placeholder={lang === 'sw' ? 'Jina kamili' : 'Full name'}
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5D7C9] text-[13px] focus:outline-none focus:border-[#E7B9A9]"
                />
                <input
                  type="email"
                  placeholder={lang === 'sw' ? 'Barua pepe' : 'Email address'}
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5D7C9] text-[13px] focus:outline-none focus:border-[#E7B9A9]"
                />
                <input
                  type="text"
                  placeholder={lang === 'sw' ? 'Mji / Anwani ya kupokea' : 'Delivery city / address'}
                  value={buyerAddress}
                  onChange={(e) => setBuyerAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5D7C9] text-[13px] focus:outline-none focus:border-[#E7B9A9]"
                />
                {checkoutError && (
                  <p className="text-[12px] text-[#CE2846]">{checkoutError}</p>
                )}
                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-[#E7B9A9] hover:bg-[#DCAA99] text-white text-[13.5px] font-semibold transition-colors cursor-pointer"
                >
                  {lang === 'sw' ? 'Thibitisha Oda' : 'Confirm Order'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* LIVE ARTIST CHAT DRAWER */}
      {chatOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#2E2A28]/45 flex justify-end"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setChatOpen(false);
          }}
        >
          <div className="w-full max-w-[420px] h-full bg-[#FFFDFB] shadow-2xl border-l border-[#EFE3D7] flex flex-col p-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#F2E6DA]">
              <div>
                <h2 className="font-serif font-bold text-[24px] text-[#555352]">
                  {lang === 'sw' ? 'Chati na Msanii' : 'Artist Chat'}
                </h2>
                <p className="text-[12px] text-[#7B7673]">
                  {activeProduct
                    ? `${activeProduct.title} · ${activeProduct.artist}`
                    : 'ARTIVO Studio Support'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                aria-label="Close chat"
                className="w-9 h-9 rounded-full bg-[#FFEFE0] hover:bg-[#E7B9A9] text-[#555352] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === 'buyer' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[82%] px-4 py-2.5 rounded-2xl text-[13px] leading-relaxed ${
                      msg.sender === 'buyer'
                        ? 'bg-[#E7B9A9] text-white'
                        : 'bg-[#FFEFE0] text-[#555352] border border-[#EBB8A6]/60'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[10.5px] text-[#A7A29E] mt-1 tabular-nums">
                    {msg.time}
                  </span>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendChat} className="pt-3 border-t border-[#F2E6DA] flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={lang === 'sw' ? 'Andika ujumbe kwa msanii...' : 'Message the artist...'}
                className="flex-1 px-3.5 py-2.5 rounded-full border border-[#E5D7C9] text-[13px] focus:outline-none focus:border-[#E7B9A9]"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="px-4 rounded-full bg-[#E7B9A9] hover:bg-[#DCAA99] text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
