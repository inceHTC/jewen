"use client";

import { useSyncExternalStore } from "react";
import { getProductById, unitPrice, type Variant } from "./products";

/*
  Demo veri katmanı.
  Sepet, favoriler, üyeler ve siparişler tarayıcının localStorage'ında tutulur.
  Gerçek bir mağazada bu katman bir API + veritabanı ile değiştirilir; bileşenler
  yalnızca aşağıdaki hook'ları ve aksiyonları kullandığı için değişiklik buraya sınırlı kalır.
*/

export type CartItem = { key: string; productId: string; size?: string; qty: number; variant?: Variant; note?: string };

export type User = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  passwordHash: string;
  createdAt: string;
};

export type Address = {
  fullName: string;
  phone: string;
  city: string;
  district: string;
  line: string;
};

export type OrderLine = {
  productId: string;
  name: string;
  price: number;
  qty: number;
  size?: string;
  variant?: Variant;
  note?: string;
  image: string;
};

export type Order = {
  id: string;
  userId: string;
  lines: OrderLine[];
  total: number;
  address: Address;
  installments: number;
  createdAt: string;
  status: "Hazırlanıyor" | "Kargoda" | "Teslim edildi";
};

type State = {
  cart: CartItem[];
  favorites: string[];
  users: User[];
  sessionUserId: string | null;
  orders: Order[];
  /** En son gezilen ürünlerin kimlikleri, en yenisi başta */
  recent: string[];
};

const KEY = "sirma-store-v1";
const initial: State = { cart: [], favorites: [], users: [], sessionUserId: null, orders: [], recent: [] };

let state: State = initial;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) state = { ...initial, ...JSON.parse(raw) };
  } catch {
    state = initial;
  }
}

function emit() {
  listeners.forEach((l) => l());
}

function setState(update: (s: State) => State) {
  load();
  state = update(state);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* depolama kapalı olabilir; uygulama bellek içinde çalışmaya devam eder */
  }
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      loaded = false;
      load();
      emit();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot() {
  load();
  return state;
}

/** Seçici, referansı kararlı bir değer döndürmeli (state alanı ya da primitive). */
export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => selector(getSnapshot()),
    () => selector(initial),
  );
}

const noop = () => () => {};
/** İstemcide true, sunucuda ve hydration sırasında false. */
export function useHydrated() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}

// ---------- Seçiciler

export const selectCartCount = (s: State) => s.cart.reduce((n, i) => n + i.qty, 0);
export const selectCartTotal = (s: State) =>
  s.cart.reduce((sum, i) => {
    const p = getProductById(i.productId);
    return sum + (p ? unitPrice(p, i.variant) : 0) * i.qty;
  }, 0);
export const selectUser = (s: State) => s.users.find((u) => u.id === s.sessionUserId) ?? null;

// ---------- Sepet

export function addToCart(productId: string, size?: string, qty = 1, variant?: Variant, note?: string) {
  const key = [productId, variant === "cift" ? "cift" : "", size ?? "", note ?? ""].filter(Boolean).join(":");
  setState((s) => {
    const existing = s.cart.find((i) => i.key === key);
    const cart = existing
      ? s.cart.map((i) => (i.key === key ? { ...i, qty: Math.min(i.qty + qty, 10) } : i))
      : [...s.cart, { key, productId, size, qty, variant: variant === "cift" ? ("cift" as const) : undefined, note }];
    return { ...s, cart };
  });
  ui.openCart();
}

export function setQty(key: string, qty: number) {
  setState((s) => ({
    ...s,
    cart:
      qty <= 0
        ? s.cart.filter((i) => i.key !== key)
        : s.cart.map((i) => (i.key === key ? { ...i, qty: Math.min(qty, 10) } : i)),
  }));
}

export function removeFromCart(key: string) {
  setState((s) => ({ ...s, cart: s.cart.filter((i) => i.key !== key) }));
}

// ---------- En son gezilenler

const RECENT_LIMIT = 12;

export function trackView(productId: string) {
  load();
  if (state.recent[0] === productId) return;
  setState((s) => ({ ...s, recent: [productId, ...s.recent.filter((id) => id !== productId)].slice(0, RECENT_LIMIT) }));
}

export function clearRecent() {
  setState((s) => ({ ...s, recent: [] }));
}

// ---------- Favoriler

export function toggleFavorite(productId: string) {
  setState((s) => ({
    ...s,
    favorites: s.favorites.includes(productId)
      ? s.favorites.filter((id) => id !== productId)
      : [...s.favorites, productId],
  }));
}

// ---------- Üyelik

async function hash(text: string) {
  const data = new TextEncoder().encode(`sirma:${text}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

export async function register(input: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  load();
  const email = input.email.trim().toLowerCase();
  if (state.users.some((u) => u.email === email)) {
    return { ok: false, error: "Bu e-posta adresiyle bir hesap zaten var. Giriş yapmayı deneyin." };
  }
  const user: User = {
    id: uid(),
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    email,
    phone: input.phone.trim(),
    passwordHash: await hash(input.password),
    createdAt: new Date().toISOString(),
  };
  setState((s) => ({ ...s, users: [...s.users, user], sessionUserId: user.id }));
  return { ok: true };
}

export async function login(
  email: string,
  password: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  load();
  const user = state.users.find((u) => u.email === email.trim().toLowerCase());
  if (!user || user.passwordHash !== (await hash(password))) {
    return { ok: false, error: "E-posta adresi ya da şifre hatalı." };
  }
  setState((s) => ({ ...s, sessionUserId: user.id }));
  return { ok: true };
}

export function logout() {
  setState((s) => ({ ...s, sessionUserId: null }));
}

export function updateProfile(patch: Pick<User, "firstName" | "lastName" | "phone">) {
  setState((s) => ({
    ...s,
    users: s.users.map((u) => (u.id === s.sessionUserId ? { ...u, ...patch } : u)),
  }));
}

// ---------- Sipariş

export function placeOrder(address: Address, installments: number): Order | null {
  load();
  if (!state.sessionUserId || state.cart.length === 0) return null;
  const lines: OrderLine[] = state.cart.flatMap((i) => {
    const p = getProductById(i.productId);
    return p
      ? [
          {
            productId: p.id,
            name: i.variant === "cift" ? `${p.name} (çift)` : p.name,
            price: unitPrice(p, i.variant),
            qty: i.qty,
            size: i.size,
            variant: i.variant,
            note: i.note,
            image: p.images[0],
          },
        ]
      : [];
  });
  const order: Order = {
    id: `JW${Date.now().toString().slice(-8)}`,
    userId: state.sessionUserId,
    lines,
    total: lines.reduce((s, l) => s + l.price * l.qty, 0),
    address,
    installments,
    createdAt: new Date().toISOString(),
    status: "Hazırlanıyor",
  };
  setState((s) => ({ ...s, orders: [order, ...s.orders], cart: [] }));
  return order;
}

// ---------- Arayüz durumu (kalıcı değil)

type UiState = { cartOpen: boolean; menuOpen: boolean };
let uiState: UiState = { cartOpen: false, menuOpen: false };
const uiListeners = new Set<() => void>();
const uiSet = (patch: Partial<UiState>) => {
  uiState = { ...uiState, ...patch };
  uiListeners.forEach((l) => l());
};

export const ui = {
  openCart: () => uiSet({ cartOpen: true, menuOpen: false }),
  closeCart: () => uiSet({ cartOpen: false }),
  openMenu: () => uiSet({ menuOpen: true }),
  closeMenu: () => uiSet({ menuOpen: false }),
};

const uiInitial: UiState = { cartOpen: false, menuOpen: false };
export function useUi<T>(selector: (s: UiState) => T): T {
  return useSyncExternalStore(
    (l) => {
      uiListeners.add(l);
      return () => uiListeners.delete(l);
    },
    () => selector(uiState),
    () => selector(uiInitial),
  );
}
