import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebase';

export type ArtworkCategory = 'Homemade' | 'Watercolour' | 'Abstract';
export type ArtworkStatus = 'pending' | 'approved' | 'rejected';
export type OrderCurrency = 'USD' | 'TZS' | 'KES';
export type OrderStatus = 'pending' | 'confirmed' | 'shipped';

export interface ArtworkRecord {
  id: string;
  title: string;
  artist: string;
  category: ArtworkCategory;
  priceUsd: number;
  compareAtUsd: number;
  imageUrl: string;
  whatsappUrl: string;
  description: string;
  status: ArtworkStatus;
  ownerId: string;
  ownerName: string;
  reviewNote: string;
  createdAtMs: number;
  isBuiltIn?: boolean;
}

export interface ChatThreadRecord {
  id: string;
  artworkId: string;
  artworkTitle: string;
  artworkImageUrl: string;
  artistId: string;
  artistName: string;
  artistWhatsappUrl: string;
  buyerId: string;
  buyerName: string;
  lastMessage: string;
  updatedAtMs: number;
}

export interface ChatMessageRecord {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'buyer' | 'artist';
  text: string;
  createdAtMs: number;
}

export interface OrderFirestoreRecord {
  id: string;
  orderCode: string;
  buyerId: string;
  customerName: string;
  customerEmail: string;
  deliveryAddress: string;
  currency: OrderCurrency;
  totalText: string;
  itemsSummary: string;
  status: OrderStatus;
  createdAtMs: number;
}

export const BUILT_IN_ARTWORKS: ArtworkRecord[] = [
  {
    id: 'conceptual-art',
    title: 'Conceptual Art',
    artist: 'Amina Hassan · Dar es Salaam',
    category: 'Watercolour',
    priceUsd: 399,
    compareAtUsd: 480,
    imageUrl: '/assets/images/shop-conceptual.jpg',
    whatsappUrl: '',
    description: '',
    status: 'approved',
    ownerId: 'artivo-studio',
    ownerName: 'ARTIVO Studio',
    reviewNote: '',
    createdAtMs: 0,
    isBuiltIn: true,
  },
  {
    id: 'contemporary-art',
    title: 'Contemporary Art',
    artist: 'Neema Mushi · Arusha',
    category: 'Homemade',
    priceUsd: 399,
    compareAtUsd: 480,
    imageUrl: '/assets/images/shop-contemporary.jpg',
    whatsappUrl: '',
    description: '',
    status: 'approved',
    ownerId: 'artivo-studio',
    ownerName: 'ARTIVO Studio',
    reviewNote: '',
    createdAtMs: 0,
    isBuiltIn: true,
  },
  {
    id: 'geometric-art',
    title: 'Geometric Art',
    artist: 'Brian Ochieng · Nairobi',
    category: 'Abstract',
    priceUsd: 350,
    compareAtUsd: 400,
    imageUrl: '/assets/images/shop-geometric.jpg',
    whatsappUrl: '',
    description: '',
    status: 'approved',
    ownerId: 'artivo-studio',
    ownerName: 'ARTIVO Studio',
    reviewNote: '',
    createdAtMs: 0,
    isBuiltIn: true,
  },
];

export function isValidImageString(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed.length < 5 || trimmed.length > 350000) return false;
  return /^(\/assets\/images\/[a-zA-Z0-9._-]+|https:\/\/.+|data:image\/(jpeg|jpg|png|webp);base64,.+)$/.test(
    trimmed
  );
}

export function normalizeWhatsappInput(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  let digits = trimmed.replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length === 10) {
    digits = `255${digits.slice(1)}`;
  }
  if (digits.length < 7 || digits.length > 15) {
    return 'INVALID';
  }
  return `https://wa.me/${digits}`;
}

export function buildWhatsappHref(whatsappUrl: string, artworkTitle?: string): string {
  if (!whatsappUrl) return '';
  const text = artworkTitle
    ? `Hello, I saw your artwork "${artworkTitle}" on ARTIVO and would like to inquire.`
    : 'Hello, I saw your artwork on ARTIVO and would like to inquire.';
  return `${whatsappUrl}?text=${encodeURIComponent(text)}`;
}

export async function compressImageFileToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('INVALID_FILE_TYPE');
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('FILE_TOO_LARGE');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('READ_FAILED'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('DECODE_FAILED'));
    el.src = dataUrl;
  });

  const attemptEncode = (maxDim: number, quality: number): string => {
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('CANVAS_FAILED');
    ctx.drawImage(img, 0, 0, width, height);
    return canvas.toDataURL('image/jpeg', quality);
  };

  let encoded = attemptEncode(720, 0.78);
  if (encoded.length > 290000) {
    encoded = attemptEncode(560, 0.65);
  }
  if (encoded.length > 330000) {
    encoded = attemptEncode(440, 0.55);
  }
  if (encoded.length > 345000) {
    throw new Error('FILE_TOO_LARGE');
  }

  return encoded;
}

function toMs(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  return Date.now();
}

function mapArtworkDoc(id: string, data: Record<string, unknown>): ArtworkRecord {
  const categoryRaw = String(data.category || 'Homemade');
  const category: ArtworkCategory =
    categoryRaw === 'Watercolour' || categoryRaw === 'Abstract' ? categoryRaw : 'Homemade';
  const statusRaw = String(data.status || 'pending');
  const status: ArtworkStatus =
    statusRaw === 'approved' || statusRaw === 'rejected' ? statusRaw : 'pending';

  return {
    id,
    title: String(data.title || ''),
    artist: String(data.artist || ''),
    category,
    priceUsd: Number(data.priceUsd || 0),
    compareAtUsd: Number(data.compareAtUsd || 0),
    imageUrl: String(data.imageUrl || '/assets/images/shop-conceptual.jpg'),
    whatsappUrl: String(data.whatsappUrl || ''),
    description: String(data.description || ''),
    status,
    ownerId: String(data.ownerId || ''),
    ownerName: String(data.ownerName || ''),
    reviewNote: String(data.reviewNote || ''),
    createdAtMs: toMs(data.createdAt),
    isBuiltIn: false,
  };
}

export function subscribeApprovedArtworks(
  onData: (items: ArtworkRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'artworks';
  const q = query(collection(db, path), where('status', '==', 'approved'), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => mapArtworkDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(list);
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export function subscribeUserArtworks(
  uid: string,
  onData: (items: ArtworkRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'artworks';
  const q = query(collection(db, path), where('ownerId', '==', uid), limit(30));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => mapArtworkDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(list);
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export function subscribeAllArtworksForAdmin(
  onData: (items: ArtworkRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'artworks';
  const q = query(collection(db, path), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => mapArtworkDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(list);
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export async function createArtworkSubmission(
  user: User,
  payload: {
    title: string;
    artist: string;
    category: ArtworkCategory;
    priceUsd: number;
    compareAtUsd: number;
    imageUrl: string;
    whatsappUrl: string;
    description: string;
  }
): Promise<string> {
  const artworkId = `art_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `artworks/${artworkId}`;

  const cleanTitle = payload.title.trim().slice(0, 120);
  const cleanArtist = payload.artist.trim().slice(0, 100);
  const cleanImage = payload.imageUrl.trim().slice(0, 350000);
  const cleanWhatsapp = payload.whatsappUrl.trim().slice(0, 80);
  const cleanDesc = payload.description.trim().slice(0, 1000);
  const cleanOwnerName = (user.displayName || user.email?.split('@')[0] || 'Artist').slice(0, 100);
  const priceUsd = Math.round(payload.priceUsd * 100) / 100;
  const compareAtUsd = Math.max(priceUsd, Math.round(payload.compareAtUsd * 100) / 100);

  try {
    await setDoc(doc(db, 'artworks', artworkId), {
      title: cleanTitle,
      artist: cleanArtist,
      category: payload.category,
      priceUsd,
      compareAtUsd,
      imageUrl: cleanImage,
      whatsappUrl: cleanWhatsapp,
      description: cleanDesc,
      status: 'pending',
      ownerId: user.uid,
      ownerName: cleanOwnerName,
      reviewNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return artworkId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function moderateArtworkStatus(
  artworkId: string,
  status: ArtworkStatus,
  reviewNote = ''
): Promise<void> {
  const path = `artworks/${artworkId}`;
  try {
    await updateDoc(doc(db, 'artworks', artworkId), {
      status,
      reviewNote: reviewNote.trim().slice(0, 300),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteArtworkRecord(artworkId: string): Promise<void> {
  const path = `artworks/${artworkId}`;
  try {
    await deleteDoc(doc(db, 'artworks', artworkId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// --- Real-Time Customer-to-Poster Chat ---

export function getDeterministicChatId(artworkId: string, buyerId: string): string {
  const safeArtwork = artworkId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
  const safeBuyer = buyerId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
  return `chat_${safeArtwork}_${safeBuyer}`;
}

function mapChatThreadDoc(id: string, data: Record<string, unknown>): ChatThreadRecord {
  return {
    id,
    artworkId: String(data.artworkId || ''),
    artworkTitle: String(data.artworkTitle || ''),
    artworkImageUrl: String(data.artworkImageUrl || '/assets/images/shop-conceptual.jpg'),
    artistId: String(data.artistId || ''),
    artistName: String(data.artistName || ''),
    artistWhatsappUrl: String(data.artistWhatsappUrl || ''),
    buyerId: String(data.buyerId || ''),
    buyerName: String(data.buyerName || ''),
    lastMessage: String(data.lastMessage || ''),
    updatedAtMs: toMs(data.updatedAt),
  };
}

export function subscribeParticipantChats(
  uid: string,
  onData: (threads: ChatThreadRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'chats';
  const buyerQ = query(collection(db, path), where('buyerId', '==', uid), limit(30));
  const artistQ = query(collection(db, path), where('artistId', '==', uid), limit(30));

  let buyerList: ChatThreadRecord[] = [];
  let artistList: ChatThreadRecord[] = [];

  const emitMerged = () => {
    const map = new Map<string, ChatThreadRecord>();
    for (const t of buyerList) map.set(t.id, t);
    for (const t of artistList) map.set(t.id, t);
    const sorted = Array.from(map.values()).sort((a, b) => b.updatedAtMs - a.updatedAtMs);
    onData(sorted);
  };

  const unsubBuyer = onSnapshot(
    buyerQ,
    (snap) => {
      buyerList = snap.docs.map((d) => mapChatThreadDoc(d.id, d.data() as Record<string, unknown>));
      emitMerged();
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, path);
    }
  );

  const unsubArtist = onSnapshot(
    artistQ,
    (snap) => {
      artistList = snap.docs.map((d) => mapChatThreadDoc(d.id, d.data() as Record<string, unknown>));
      emitMerged();
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, path);
    }
  );

  return () => {
    unsubBuyer();
    unsubArtist();
  };
}

export function subscribeChatMessages(
  chatId: string,
  onData: (messages: ChatMessageRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = `chats/${chatId}/messages`;
  const q = query(collection(db, 'chats', chatId, 'messages'), orderBy('createdAt', 'asc'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const msgs: ChatMessageRecord[] = snapshot.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          senderId: String(data.senderId || ''),
          senderName: String(data.senderName || ''),
          senderRole: data.senderRole === 'artist' ? 'artist' : 'buyer',
          text: String(data.text || ''),
          createdAtMs: toMs(data.createdAt),
        };
      });
      onData(msgs);
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export async function sendArtworkChatMessage(params: {
  user: User;
  chatId: string;
  artwork?: ArtworkRecord;
  existingThread?: ChatThreadRecord;
  text: string;
}): Promise<void> {
  const { user, chatId, artwork, existingThread, text } = params;
  const cleanText = text.trim().slice(0, 1000);
  if (!cleanText) return;

  const senderName = (user.displayName || user.email?.split('@')[0] || 'User').slice(0, 100);
  const chatRef = doc(db, 'chats', chatId);
  const msgId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const msgRef = doc(db, 'chats', chatId, 'messages', msgId);

  let senderRole: 'buyer' | 'artist' = 'buyer';

  try {
    const existingSnap = await getDoc(chatRef);
    if (!existingSnap.exists()) {
      if (!artwork) throw new Error('Artwork required to start conversation.');
      const artistId = artwork.ownerId || 'artivo-studio';
      senderRole = 'buyer';
      await setDoc(chatRef, {
        artworkId: artwork.id,
        artworkTitle: artwork.title.slice(0, 120),
        artworkImageUrl: artwork.imageUrl.slice(0, 350000),
        artistId,
        artistName: (artwork.ownerName || artwork.artist).slice(0, 100),
        artistWhatsappUrl: (artwork.whatsappUrl || '').slice(0, 80),
        buyerId: user.uid,
        buyerName: senderName,
        lastMessage: cleanText,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const data = existingSnap.data() as Record<string, unknown>;
      const threadArtistId = String(data.artistId || existingThread?.artistId || '');
      const threadBuyerId = String(data.buyerId || existingThread?.buyerId || '');
      senderRole =
        threadArtistId === user.uid && threadBuyerId !== user.uid ? 'artist' : 'buyer';
      await updateDoc(chatRef, {
        lastMessage: cleanText,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `chats/${chatId}`);
  }

  try {
    await setDoc(msgRef, {
      senderId: user.uid,
      senderName,
      senderRole,
      text: cleanText,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `chats/${chatId}/messages/${msgId}`);
  }
}

// --- Orders ---

export async function createOrderRecord(
  user: User,
  payload: {
    orderCode: string;
    customerName: string;
    customerEmail: string;
    deliveryAddress: string;
    currency: OrderCurrency;
    totalText: string;
    itemsSummary: string;
  }
): Promise<string> {
  const orderId = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `orders/${orderId}`;
  try {
    await setDoc(doc(db, 'orders', orderId), {
      orderCode: payload.orderCode.trim().slice(0, 32),
      buyerId: user.uid,
      customerName: payload.customerName.trim().slice(0, 120),
      customerEmail: payload.customerEmail.trim().slice(0, 160),
      deliveryAddress: payload.deliveryAddress.trim().slice(0, 250),
      currency: payload.currency,
      totalText: payload.totalText.trim().slice(0, 64),
      itemsSummary: payload.itemsSummary.trim().slice(0, 500),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return orderId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export function subscribeAdminOrders(
  onData: (items: OrderFirestoreRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'orders';
  const q = query(collection(db, path), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => {
          const data = d.data() as Record<string, unknown>;
          const curRaw = String(data.currency || 'USD');
          const currency: OrderCurrency =
            curRaw === 'TZS' || curRaw === 'KES' ? curRaw : 'USD';
          const stRaw = String(data.status || 'pending');
          const status: OrderStatus =
            stRaw === 'confirmed' || stRaw === 'shipped' ? stRaw : 'pending';
          return {
            id: d.id,
            orderCode: String(data.orderCode || ''),
            buyerId: String(data.buyerId || ''),
            customerName: String(data.customerName || ''),
            customerEmail: String(data.customerEmail || ''),
            deliveryAddress: String(data.deliveryAddress || ''),
            currency,
            totalText: String(data.totalText || ''),
            itemsSummary: String(data.itemsSummary || ''),
            status,
            createdAtMs: toMs(data.createdAt),
          };
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(list);
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}
