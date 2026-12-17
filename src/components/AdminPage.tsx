import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  AlertCircle,
  Trash2,
  Lock,
  Eye,
  EyeOff,
  LogOut,
  PackageCheck,
  RotateCcw,
  MailCheck,
  KeyRound,
} from 'lucide-react';
import {
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  User,
} from 'firebase/auth';
import { Lang, TRANSLATIONS } from '../i18n/translations';
import { HeroToAboutWave, BottomWhiteWave, ScribbleDivider } from './Ornaments';
import { ADMIN_EMAIL, auth, isAdminUser } from '../lib/firebase';
import {
  ArtworkRecord,
  ArtworkStatus,
  deleteArtworkRecord,
  moderateArtworkStatus,
  OrderFirestoreRecord,
  OrderStatus,
  subscribeAdminOrders,
  subscribeAllArtworksForAdmin,
  updateOrderStatus,
} from '../lib/artworksService';

type AdminTab = 'pending' | 'approved' | 'rejected' | 'all' | 'orders';

interface AdminPageProps {
  lang: Lang;
  user: User | null;
  authReady: boolean;
  onNavigateShop: () => void;
}

export function AdminPage({
  lang,
  user,
  authReady,
  onNavigateShop,
}: AdminPageProps) {
  const a = TRANSLATIONS[lang].admin;

  const [refreshTick, setRefreshTick] = useState(0);
  const currentUser = auth.currentUser ?? user;
  const isAdminEmailPendingVerification =
    Boolean(currentUser) &&
    currentUser?.email === ADMIN_EMAIL &&
    currentUser?.emailVerified === false;
  const adminAuthorized = isAdminUser(currentUser);

  const [tab, setTab] = useState<AdminTab>('pending');
  const [artworks, setArtworks] = useState<ArtworkRecord[]>([]);
  const [orders, setOrders] = useState<OrderFirestoreRecord[]>([]);
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  // Password-only Admin Sign-In State
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [verifySent, setVerifySent] = useState(false);

  useEffect(() => {
    if (!authReady || !adminAuthorized) {
      setArtworks([]);
      setOrders([]);
      return;
    }

    const unsubArtworks = subscribeAllArtworksForAdmin(
      (items) => setArtworks(items),
      (err) => console.error('Admin artworks fetch failed:', err)
    );
    const unsubOrders = subscribeAdminOrders(
      (items) => setOrders(items),
      (err) => console.error('Admin orders fetch failed:', err)
    );

    return () => {
      unsubArtworks();
      unsubOrders();
    };
  }, [authReady, adminAuthorized, refreshTick]);

  const handlePasswordSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');

    if (!password.trim()) {
      setAuthError(a.errPasswordRequired);
      return;
    }

    setAuthLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, ADMIN_EMAIL, password);
      await cred.user.getIdToken(true);
      setPassword('');
      setRefreshTick((v) => v + 1);
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: string }).code || '')
          : '';
      if (code === 'auth/operation-not-allowed') {
        setAuthError(a.errProviderDisabled.replace('{email}', ADMIN_EMAIL));
      } else if (code === 'auth/too-many-requests') {
        setAuthError(a.errTooManyRequests);
      } else {
        setAuthError(a.errWrongPassword.replace('{email}', ADMIN_EMAIL));
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSendPasswordReset = async () => {
    setAuthError('');
    setAuthNotice('');
    setAuthLoading(true);
    try {
      await sendPasswordResetEmail(auth, ADMIN_EMAIL);
      setAuthNotice(a.resetPassSent.replace('{email}', ADMIN_EMAIL));
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: string }).code || '')
          : '';
      if (code === 'auth/operation-not-allowed') {
        setAuthError(a.errProviderDisabled.replace('{email}', ADMIN_EMAIL));
      } else {
        setAuthError(a.errWrongPassword.replace('{email}', ADMIN_EMAIL));
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSendVerification = async () => {
    if (!auth.currentUser) return;
    setAuthError('');
    setAuthLoading(true);
    try {
      await sendEmailVerification(auth.currentUser);
      setVerifySent(true);
    } catch {
      setAuthError(a.errTooManyRequests);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleCheckVerification = async () => {
    if (!auth.currentUser) return;
    setAuthLoading(true);
    try {
      await auth.currentUser.reload();
      await auth.currentUser.getIdToken(true);
      setRefreshTick((v) => v + 1);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleModerate = async (artworkId: string, status: ArtworkStatus) => {
    setBusyId(artworkId);
    try {
      const note = notesById[artworkId] ?? '';
      await moderateArtworkStatus(artworkId, status, note);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (artworkId: string) => {
    setBusyId(artworkId);
    try {
      await deleteArtworkRecord(artworkId);
    } finally {
      setBusyId(null);
    }
  };

  const handleOrderUpdate = async (orderId: string, status: OrderStatus) => {
    setBusyId(orderId);
    try {
      await updateOrderStatus(orderId, status);
    } finally {
      setBusyId(null);
    }
  };

  const pendingCount = artworks.filter((x) => x.status === 'pending').length;
  const approvedCount = artworks.filter((x) => x.status === 'approved').length;
  const rejectedCount = artworks.filter((x) => x.status === 'rejected').length;

  const filteredArtworks =
    tab === 'all'
      ? artworks
      : artworks.filter((x) => x.status === tab);

  return (
    <div className="w-full bg-white text-[#36312E]">
      {/* White Top Header Band */}
      <section className="w-full bg-white pt-6 pb-8 lg:pt-8 lg:pb-10">
        <div className="max-w-[1160px] mx-auto px-6 lg:px-10">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <button
              type="button"
              onClick={onNavigateShop}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#5C5551] hover:text-[#36312E] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{a.backShop}</span>
            </button>

            {adminAuthorized && currentUser && (
              <div className="flex items-center gap-3">
                <span className="text-[12.5px] text-[#5C5551] hidden sm:inline">
                  {a.signedInBadge}{' '}
                  <strong className="text-[#36312E]">{currentUser.email}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => signOut(auth)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FFE8D4] hover:bg-[#D9826C] text-[#36312E] hover:text-white border border-[#D9826C]/60 text-[12.5px] font-semibold px-4 py-1.5 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{a.signOutBtn}</span>
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="font-serif font-black text-[42px] sm:text-[52px] leading-[0.98] tracking-[-0.025em] text-[#36312E]">
                {a.heading}
              </h1>
              <ScribbleDivider color="#D9826C" className="w-[185px] h-[22px] mt-3" />
              <p className="text-[14.5px] text-[#5C5551] mt-3 max-w-[600px] leading-relaxed">
                {a.subtitle}
              </p>
            </div>

            {adminAuthorized && (
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'pending', label: `${a.tabPending} (${pendingCount})` },
                    { id: 'approved', label: `${a.tabApproved} (${approvedCount})` },
                    { id: 'rejected', label: `${a.tabRejected} (${rejectedCount})` },
                    { id: 'all', label: a.tabAll },
                    { id: 'orders', label: `${a.tabOrders} (${orders.length})` },
                  ] as const
                ).map((item) => {
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id)}
                      className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#D9826C] text-white shadow-xs'
                          : 'bg-[#FFE8D4] text-[#36312E] hover:bg-[#D9826C]/30'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      <HeroToAboutWave />

      {/* Warm Blush Admin Workspace Band */}
      <section className="w-full bg-[#FFEFE0] pt-10 pb-16 lg:pt-12 lg:pb-20">
        <div className="max-w-[1160px] mx-auto px-6 lg:px-10">
          {isAdminEmailPendingVerification ? (
            <div className="max-w-[540px] mx-auto bg-white rounded-2xl border border-[#D9826C]/70 p-8 text-center shadow-lg">
              <div className="w-12 h-12 rounded-full bg-[#FFE8D4] text-[#B26418] flex items-center justify-center mx-auto mb-4">
                <MailCheck className="w-6 h-6" />
              </div>
              <h2 className="font-serif font-bold text-[26px] text-[#36312E]">
                {a.verifyTitle}
              </h2>
              <p className="text-[14px] text-[#5C5551] mt-2 leading-relaxed">
                {a.verifyDesc.replace('{email}', ADMIN_EMAIL)}
              </p>

              {verifySent && (
                <p className="mt-4 rounded-xl bg-[#E5F4EB] border border-[#2E6B47]/30 px-4 py-2.5 text-[12.5px] text-[#2E6B47]">
                  {a.verifySentNote.replace('{email}', ADMIN_EMAIL)}
                </p>
              )}

              {authError && (
                <p className="mt-3 text-[12.5px] text-[#C91E3E]">{authError}</p>
              )}

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={handleSendVerification}
                  disabled={authLoading}
                  className="rounded-full bg-[#D9826C] hover:bg-[#C46A54] disabled:opacity-60 text-white text-[13px] font-semibold px-6 py-2.5 transition-colors cursor-pointer"
                >
                  {a.sendVerifyBtn}
                </button>
                <button
                  type="button"
                  onClick={handleCheckVerification}
                  disabled={authLoading}
                  className="rounded-full border border-[#D9826C] text-[#36312E] hover:bg-[#FFE8D4] text-[13px] font-semibold px-6 py-2.5 transition-colors cursor-pointer"
                >
                  {a.checkVerifyBtn}
                </button>
                <button
                  type="button"
                  onClick={() => signOut(auth)}
                  className="rounded-full text-[#7D746E] hover:text-[#36312E] text-[12.5px] font-semibold px-4 py-2.5 cursor-pointer"
                >
                  {a.signOutBtn}
                </button>
              </div>
            </div>
          ) : !adminAuthorized ? (
            <div className="max-w-[480px] mx-auto bg-white rounded-2xl border border-[#D9826C]/70 p-8 shadow-lg">
              <div className="w-12 h-12 rounded-full bg-[#FFE8D4] text-[#B26418] flex items-center justify-center mx-auto mb-4">
                <Lock className="w-6 h-6" />
              </div>
              <h2 className="font-serif font-bold text-[26px] text-[#36312E] text-center">
                {a.signInTitle}
              </h2>
              <p className="text-[14px] text-[#5C5551] mt-2 leading-relaxed text-center">
                {a.signInDesc}
              </p>

              {currentUser && currentUser.email && currentUser.email !== ADMIN_EMAIL && (
                <p className="mt-4 rounded-xl bg-[#FFE8D4]/75 border border-[#E8CBB4] px-3.5 py-2 text-[12px] text-[#5C5551] text-center">
                  {a.currentUserNote.replace('{email}', currentUser.email)}
                </p>
              )}

              <form onSubmit={handlePasswordSignIn} className="mt-6 space-y-4">
                <div>
                  <label className="block text-[12px] font-semibold text-[#5C5551] mb-1.5">
                    {a.passwordLabel}
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={a.passwordPlaceholder}
                      autoComplete="current-password"
                      className="w-full pl-4 pr-11 py-3 rounded-xl border border-[#D9C0AC] text-[14px] text-[#36312E] focus:outline-none focus:border-[#D9826C]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? a.hidePasswordAria : a.showPasswordAria}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#7D746E] hover:text-[#36312E] cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {authError && (
                  <p className="rounded-xl bg-[#FCE8EC] border border-[#C91E3E]/25 px-3.5 py-2.5 text-[12.5px] text-[#C91E3E]">
                    {authError}
                  </p>
                )}

                {authNotice && (
                  <p className="rounded-xl bg-[#E5F4EB] border border-[#2E6B47]/25 px-3.5 py-2.5 text-[12.5px] text-[#2E6B47]">
                    {authNotice}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#D9826C] hover:bg-[#C46A54] disabled:opacity-60 text-white text-[14px] font-semibold px-7 py-3 transition-colors cursor-pointer"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>{authLoading ? a.signingInBtn : a.signInBtn}</span>
                </button>
              </form>

              <div className="mt-5 pt-4 border-t border-[#E8D4C2] text-center">
                <button
                  type="button"
                  onClick={handleSendPasswordReset}
                  disabled={authLoading}
                  className="text-[12px] font-medium text-[#B26418] hover:text-[#36312E] underline underline-offset-4 cursor-pointer"
                >
                  {a.resetPassBtn}
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Summary Metrics */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-white rounded-xl border border-[#D9826C]/65 p-4 shadow-xs">
                  <p className="text-[12px] font-semibold text-[#5C5551]">{a.statPending}</p>
                  <p className="font-serif font-black text-[30px] text-[#B26418] mt-1 tabular-nums">
                    {pendingCount}
                  </p>
                </div>
                <div className="bg-white rounded-xl border border-[#D9826C]/65 p-4 shadow-xs">
                  <p className="text-[12px] font-semibold text-[#5C5551]">{a.statApproved}</p>
                  <p className="font-serif font-black text-[30px] text-[#2E6B47] mt-1 tabular-nums">
                    {approvedCount}
                  </p>
                </div>
                <div className="bg-white rounded-xl border border-[#D9826C]/65 p-4 shadow-xs">
                  <p className="text-[12px] font-semibold text-[#5C5551]">{a.statRejected}</p>
                  <p className="font-serif font-black text-[30px] text-[#C91E3E] mt-1 tabular-nums">
                    {rejectedCount}
                  </p>
                </div>
                <div className="bg-white rounded-xl border border-[#D9826C]/65 p-4 shadow-xs">
                  <p className="text-[12px] font-semibold text-[#5C5551]">{a.statOrders}</p>
                  <p className="font-serif font-black text-[30px] text-[#36312E] mt-1 tabular-nums">
                    {orders.length}
                  </p>
                </div>
              </div>

              {tab === 'orders' ? (
                orders.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-[#E8D4C2] p-10 text-center text-[#5C5551]">
                    {a.emptyOrders}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((ord) => (
                      <div
                        key={ord.id}
                        className="bg-white rounded-2xl border border-[#D9826C]/60 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <PackageCheck className="w-4 h-4 text-[#B26418]" />
                            <span className="font-serif font-bold text-[19px] text-[#36312E]">
                              {ord.orderCode}
                            </span>
                            <span className="text-[12px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFE8D4] text-[#B26418] uppercase">
                              {ord.status}
                            </span>
                            <span className="text-[14px] font-bold text-[#36312E] tabular-nums">
                              {ord.totalText}
                            </span>
                          </div>
                          <p className="text-[13px] text-[#36312E] font-medium">
                            {ord.customerName} · {ord.customerEmail} · {ord.deliveryAddress}
                          </p>
                          <p className="text-[12.5px] text-[#5C5551]">{ord.itemsSummary}</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {ord.status !== 'confirmed' && (
                            <button
                              type="button"
                              disabled={busyId === ord.id}
                              onClick={() => handleOrderUpdate(ord.id, 'confirmed')}
                              className="rounded-full bg-[#D9826C] hover:bg-[#C46A54] text-white text-[12px] font-semibold px-4 py-2 transition-colors cursor-pointer"
                            >
                              {a.markConfirmed}
                            </button>
                          )}
                          {ord.status !== 'shipped' && (
                            <button
                              type="button"
                              disabled={busyId === ord.id}
                              onClick={() => handleOrderUpdate(ord.id, 'shipped')}
                              className="rounded-full bg-[#36312E] hover:bg-[#2E6B47] text-white text-[12px] font-semibold px-4 py-2 transition-colors cursor-pointer"
                            >
                              {a.markShipped}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )
              ) : filteredArtworks.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#E8D4C2] p-10 text-center text-[#5C5551]">
                  {a.emptyQueue}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredArtworks.map((art) => (
                    <article
                      key={art.id}
                      className="bg-white rounded-2xl border border-[#D9826C]/70 p-5 shadow-sm flex flex-col sm:flex-row gap-5"
                    >
                      <div className="w-full sm:w-[155px] aspect-[296/338] shrink-0 overflow-hidden rounded-xl border border-[#E8D4C2] bg-[#FFEFE0]">
                        <img
                          src={art.imageUrl}
                          alt={art.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1 flex flex-col justify-between min-w-0">
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] font-bold tracking-wider uppercase text-[#B26418]">
                              {art.category}
                            </span>

                            {art.status === 'pending' && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FFE8D4] text-[#B26418]">
                                <Clock className="w-3 h-3" />
                                {a.tabPending}
                              </span>
                            )}
                            {art.status === 'approved' && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#E5F4EB] text-[#2E6B47]">
                                <CheckCircle2 className="w-3 h-3" />
                                {a.tabApproved}
                              </span>
                            )}
                            {art.status === 'rejected' && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FCE8EC] text-[#C91E3E]">
                                <AlertCircle className="w-3 h-3" />
                                {a.tabRejected}
                              </span>
                            )}
                          </div>

                          <h2 className="font-serif font-bold text-[21px] text-[#36312E] mt-1 leading-tight">
                            {art.title}
                          </h2>
                          <p className="text-[12.5px] font-medium text-[#5C5551] mt-0.5">
                            {art.artist}
                          </p>
                          <p className="text-[13px] font-bold text-[#36312E] mt-1 tabular-nums">
                            ${art.priceUsd.toFixed(2)} USD · TZS{' '}
                            {Math.round(art.priceUsd * 2650).toLocaleString('en-US')}
                          </p>
                          <p className="text-[12.5px] text-[#5C5551] mt-2 leading-relaxed line-clamp-3">
                            {art.description}
                          </p>
                          <p className="text-[11px] text-[#7D746E] mt-1.5">
                            {a.submittedBy}: <strong>{art.ownerName}</strong>
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-[#E8D4C2] space-y-2.5">
                          <input
                            type="text"
                            value={notesById[art.id] ?? art.reviewNote}
                            onChange={(e) =>
                              setNotesById((prev) => ({
                                ...prev,
                                [art.id]: e.target.value,
                              }))
                            }
                            placeholder={a.notePlaceholder}
                            maxLength={300}
                            className="w-full px-3 py-1.5 rounded-lg border border-[#D9C0AC] text-[12px] focus:outline-none focus:border-[#D9826C]"
                          />

                          <div className="flex flex-wrap items-center gap-2">
                            {art.status !== 'approved' && (
                              <button
                                type="button"
                                disabled={busyId === art.id}
                                onClick={() => handleModerate(art.id, 'approved')}
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#2E6B47] hover:bg-[#235437] disabled:opacity-60 text-white text-[12px] font-semibold px-4 py-1.5 transition-colors cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{a.approveBtn}</span>
                              </button>
                            )}

                            {art.status !== 'rejected' && (
                              <button
                                type="button"
                                disabled={busyId === art.id}
                                onClick={() => handleModerate(art.id, 'rejected')}
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#FCE8EC] hover:bg-[#C91E3E] text-[#C91E3E] hover:text-white disabled:opacity-60 text-[12px] font-semibold px-3.5 py-1.5 transition-colors cursor-pointer"
                              >
                                <AlertCircle className="w-3.5 h-3.5" />
                                <span>{a.rejectBtn}</span>
                              </button>
                            )}

                            {art.status !== 'pending' && (
                              <button
                                type="button"
                                disabled={busyId === art.id}
                                onClick={() => handleModerate(art.id, 'pending')}
                                className="inline-flex items-center gap-1 rounded-full bg-[#FFE8D4] hover:bg-[#D9826C] text-[#36312E] hover:text-white disabled:opacity-60 text-[12px] font-semibold px-3 py-1.5 transition-colors cursor-pointer"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>{a.reopenBtn}</span>
                              </button>
                            )}

                            <button
                              type="button"
                              disabled={busyId === art.id}
                              onClick={() => handleDelete(art.id)}
                              aria-label={a.deleteBtn}
                              className="ml-auto p-1.5 rounded-full text-[#7D746E] hover:text-[#C91E3E] hover:bg-[#FCE8EC] transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <BottomWhiteWave />
    </div>
  );
}
