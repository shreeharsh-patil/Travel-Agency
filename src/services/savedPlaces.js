import { useSyncExternalStore } from 'react';

/** Saved places live on this device; no account is involved. */
const KEY = 'horizon_saved_places';
const EVENT = 'horizon-saved-places';
let cacheRaw = null;
let cache = [];

function read() {
  try {
    const raw = localStorage.getItem(KEY) || '[]';
    if (raw !== cacheRaw) {
      const parsed = JSON.parse(raw);
      cache = Array.isArray(parsed) ? parsed : [];
      cacheRaw = raw;
    }
  } catch {
    cache = [];
  }
  return cache;
}

function write(places) {
  try {
    localStorage.setItem(KEY, JSON.stringify(places));
  } catch (err) {
    console.warn('[saved] Could not store saved places:', err);
  }
  window.dispatchEvent(new Event(EVENT));
}

export const placeKey = (place) => String(place?.slug || place?.id || place?._id || '');

export function isPlaceSaved(slug) {
  return read().some((place) => place.slug === slug);
}

/** Adds or removes a place. Returns true when it ends up saved. */
export function toggleSavedPlace(place) {
  const slug = placeKey(place);
  if (!slug) return false;
  if (isPlaceSaved(slug)) {
    write(read().filter((item) => item.slug !== slug));
    return false;
  }
  write([{
    slug,
    name: place.name || place.title || slug,
    image: place.image || '',
    price: place.price || '',
    location: place.location || place.country || ''
  }, ...read()]);
  return isPlaceSaved(slug);
}

function subscribe(callback) {
  window.addEventListener(EVENT, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener('storage', callback);
  };
}

export function useSavedPlaces() {
  return useSyncExternalStore(subscribe, read);
}
