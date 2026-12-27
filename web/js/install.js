// The installed app (Home Screen on iPhone, or an installed web app on a computer). Only the hosted build links a
// manifest; Lineup.html opened as a file skips all of this.
//   - a service worker keeps a copy of the app on the phone, so it opens with no signal (at the gym) and fast
//   - updates arrive by themselves: the new version downloads in the background and takes over the next time you
//     leave the app (your sets are already saved as you type them, so nothing is lost by switching then)
//   - asks the phone to keep the app's storage even when space runs low
export const standalone = typeof matchMedia === 'function'
  && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true);
export const hosted = typeof document !== 'undefined' && !!document.querySelector('link[rel="manifest"]')
  && /^https:$|^http:$/.test(location.protocol) && 'serviceWorker' in navigator;

export function setup() {
  if (!hosted) return;
  let hadController = !!navigator.serviceWorker.controller, updated = false, lastCheck = Date.now();
  navigator.serviceWorker.register('sw.js').then(reg => {
    // a phone can keep the app open in the background for days: look for a new version when you come back to it
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && Date.now() - lastCheck > 60 * 60 * 1000) { lastCheck = Date.now(); reg.update().catch(() => {}); }
    });
  }).catch(() => { /* no offline copy this time; the app works as a normal page */ });
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) { hadController = true; return; }   // the first install taking over: nothing to reload
    updated = true;
  });
  // a new version took over while the app was open: switch to it as you leave, so it's there when you come back
  document.addEventListener('visibilitychange', () => { if (document.hidden && updated) location.reload(); });
  if (standalone && navigator.storage && navigator.storage.persist) {
    navigator.storage.persisted().then(p => p || navigator.storage.persist()).catch(() => {});
  }
}
