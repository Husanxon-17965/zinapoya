// Installable app (PWA) and daily reminder notifications.
import { useEffect, useState } from 'react';
import { api, isLocalMode } from './api.js';


export function registerServiceWorker() {
  if (!import.meta.env.PROD) return;
  // A file of this version could not be loaded (it was replaced by a newer version and is not
  // saved on this phone): load the page once more instead of showing a broken screen.
  window.addEventListener('vite:preloadError', (e) => {
    e.preventDefault();
    reloadOnce();
  });
  if (!('serviceWorker' in navigator)) return;
  // The service worker opens the saved copy of the site at once and downloads a newer version in the
  // background; it says so here. Then the next page change loads the new version (see App).
  navigator.serviceWorker.addEventListener('message', (e) => e.data === 'update-ready' && checkForUpdate());
  navigator.serviceWorker.startMessages?.();
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && checkForUpdate());
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      // Keep the offline copy of the site up to date (it downloads only when there is a new version).
      .then(() => navigator.serviceWorker.ready)
      .then((reg) => reg.active?.postMessage('precache'))
      .catch((e) => console.warn('Service worker failed', e));
    setTimeout(checkForUpdate, 8000);
  });
}

function reloadOnce() {
  try {
    const last = Number(sessionStorage.getItem('zp_reloaded') || 0);
    if (Date.now() - last < 15000) return; // just did: do not loop
    sessionStorage.setItem('zp_reloaded', String(Date.now()));
  } catch {
    /* storage blocked */
  }
  window.location.reload();
}

// Is the saved page shell already a newer version than the one running now?
let updateReady = false;
async function checkForUpdate() {
  if (updateReady || !('caches' in window)) return;
  try {
    const mine = document.querySelector('script[type="module"][src]')?.getAttribute('src');
    const saved = await caches.match('/');
    if (!mine || !saved) return;
    const html = await saved.text();
    if (html.includes('/assets/') && !html.includes(mine)) updateReady = true;
  } catch {
    /* no cache access: stay on this version */
  }
}

// Called on every page change: switch to the new version now (a page change redraws the screen
// anyway, so nobody loses anything they were doing).
export function applyUpdateIfReady() {
  if (updateReady) reloadOnce();
}

/* ---------- Install ---------- */
let deferredPrompt = null;
const listeners = new Set();
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // show our own button instead of the browser's mini bar
    deferredPrompt = e;
    listeners.forEach((l) => l());
  });
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    listeners.forEach((l) => l());
  });
}

export const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
export const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

// 'installed' | 'prompt' (we can show the browser's install dialog) | 'ios' (needs manual steps) | 'none'
export function useInstall() {
  const get = () => (isStandalone() ? 'installed' : deferredPrompt ? 'prompt' : isIOS() ? 'ios' : 'none');
  const [state, setState] = useState(get);
  useEffect(() => {
    const l = () => setState(get());
    listeners.add(l);
    return () => listeners.delete(l);
  }, []);
  async function install() {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    setState(get());
  }
  return { state, install };
}

/* ---------- Daily reminder (web push) ---------- */
export const pushSupported = () =>
  !isLocalMode && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

async function registration() {
  return navigator.serviceWorker.getRegistration('/') || navigator.serviceWorker.register('/sw.js');
}

export async function currentSubscription() {
  if (!pushSupported()) return null;
  const reg = await registration();
  return reg ? reg.pushManager.getSubscription() : null;
}

function keyToBytes(base64) {
  const pad = '='.repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

export async function enableReminders() {
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') throw new Error('Notifications are blocked. Allow them in your browser settings for this site, then try again.');
  const reg = await registration();
  await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyToBytes(await api.vapidPublicKey()) }));
  try {
    await api.savePushSubscription(sub.toJSON());
  } catch (e) {
    // Not saved on the server, so don't leave the switch looking "on".
    await sub.unsubscribe().catch(() => {});
    throw e;
  }
}

export async function disableReminders() {
  const sub = await currentSubscription();
  if (!sub) return;
  await api.deletePushSubscription(sub.endpoint).catch(() => {});
  await sub.unsubscribe();
}
