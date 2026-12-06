// The still is the primary image. Visitors see a single brief pass of the water detail.
const waterfront = document.querySelector('.company-hero-media');
const still = waterfront.querySelector('picture img');
const phone = matchMedia('(max-width: 700px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const network = navigator.connection;
let onScreen = false;
let started = false;
let motion;
let finishTimer;

function showStill() {
  clearTimeout(finishTimer);
  motion?.remove();
  motion = undefined;
}

function updateWater() {
  if (!onScreen || document.hidden || reducedMotion.matches || network?.saveData) {
    showStill();
    return;
  }
  if (started || !still.complete || !still.naturalWidth) return;
  started = true;
  const detail = new Image();
  motion = detail;
  detail.className = 'waterfront-motion';
  detail.alt = '';
  detail.setAttribute('aria-hidden', 'true');
  detail.decoding = 'async';
  detail.addEventListener('load', () => {
    if (motion !== detail) return;
    waterfront.append(detail);
    finishTimer = setTimeout(showStill, 4900);
  }, {once:true});
  detail.addEventListener('error', () => {
    if (motion === detail) showStill();
  }, {once:true});
  detail.src = phone.matches ? waterfront.dataset.mobileMotion : waterfront.dataset.desktopMotion;
}

if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    updateWater();
  }).observe(waterfront);
  still.addEventListener('load', updateWater);
  phone.addEventListener('change', showStill);
  reducedMotion.addEventListener('change', updateWater);
  network?.addEventListener('change', updateWater);
  document.addEventListener('visibilitychange', updateWater);
  window.addEventListener('pagehide', showStill);
}
