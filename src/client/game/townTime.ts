import { useLayoutEffect, useSyncExternalStore } from 'react';
export type Light = 'day' | 'sunset' | 'night';
export type Preference = 'auto' | Light;
const key = 'lantern-coast-light';
function stored(): Preference {
  try {
    const v = localStorage.getItem(key);
    if (v === 'day' || v === 'sunset' || v === 'night') return v;
  } catch {}
  return 'auto';
}
let preference = stored(),
  lastHour = new Date().getHours(),
  timer = 0;
const listeners = new Set<() => void>();
export function localLight(hour: number): Light {
  return hour >= 7 && hour < 17 ? 'day' : hour >= 17 && hour < 20 ? 'sunset' : 'night';
}
export function light() {
  return preference === 'auto' ? localLight(lastHour) : preference;
}
function update() {
  lastHour = new Date().getHours();
  document.documentElement.dataset.coast = light();
  listeners.forEach((f) => f());
}
function storage(event: StorageEvent) {
  if (event.key === key) {
    preference = stored();
    update();
  }
}
function listen(fn: () => void) {
  listeners.add(fn);
  if (listeners.size === 1) {
    window.addEventListener('storage', storage);
    timer = window.setInterval(() => {
      if (new Date().getHours() !== lastHour) update();
    }, 60000);
  }
  return () => {
    listeners.delete(fn);
    if (!listeners.size) {
      clearInterval(timer);
      window.removeEventListener('storage', storage);
    }
  };
}
export function chooseLight(p: Preference) {
  preference = p;
  try {
    localStorage.setItem(key, p);
  } catch {}
  update();
}
export function useLight() {
  const current = useSyncExternalStore(listen, light);
  useLayoutEffect(() => {
    document.documentElement.dataset.coast = current;
  }, [current]);
  return current;
}
export function usePreference() {
  return useSyncExternalStore(listen, () => preference);
}
