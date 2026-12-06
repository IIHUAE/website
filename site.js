document.body.classList.add('has-js');
const toggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#primary-navigation');
function closeMenu() {
  toggle?.setAttribute('aria-expanded', 'false');
  navigation?.classList.remove('is-open');
}
toggle?.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!open));
  navigation.classList.toggle('is-open', !open);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle?.getAttribute('aria-expanded') === 'true') {
    closeMenu(); toggle.focus();
  }
});
navigation?.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
document.addEventListener('click', event => {
  if (!event.target.closest('.site-header')) closeMenu();
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.site-header')) closeMenu();
});
matchMedia('(min-width: 1000px)').addEventListener('change', closeMenu);

// Name each profile control and keep its action accurate as native details opens.
document.querySelectorAll('.person-bio[data-profile-name]').forEach(profile => {
  const summary = profile.querySelector('summary');
  const action = summary.querySelector('.profile-action');
  profile.addEventListener('toggle', () => {
    const label = profile.open ? 'Close profile' : 'Read profile';
    action.textContent = label;
    summary.setAttribute('aria-label', `${label}: ${profile.dataset.profileName}`);
  });
});

document.querySelectorAll('[data-investment-explorer]').forEach(explorer => {
  const buttons = [...explorer.querySelectorAll('[data-activity]')];
  const panels = [...explorer.querySelectorAll('.activity-panel')];
  function select(index) {
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    panels.forEach((panel, i) => { panel.hidden = i !== index; });
  }
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => select(index));
    button.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const target = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : buttons.length - 1)) % buttons.length;
      select(target); buttons[target].focus();
    });
  });
  explorer.classList.add('is-enhanced');
  explorer.querySelector('.activity-tabs').hidden = false;
  select(0);
});

document.querySelectorAll('[data-map]').forEach(map => {
  const image = map.querySelector('.world-map');
  const pin = map.querySelector('.map-pin');
  const selection = map.querySelector('.map-selection');
  const views = [...map.querySelectorAll('[data-map-view]')];
  function setView(focused) {
    image.classList.toggle('is-focused', focused);
    map.classList.toggle('is-base-view', focused);
    views.forEach(button => button.setAttribute('aria-pressed', String((button.dataset.mapView === 'base') === focused)));
    selection.hidden = !focused;
    pin.setAttribute('aria-expanded', String(focused));
  }
  views.forEach(button => button.addEventListener('click', () => setView(button.dataset.mapView === 'base')));
  pin.addEventListener('click', () => setView(selection.hidden));
  map.classList.add('is-enhanced');
  map.querySelector('.map-controls').hidden = false;
  pin.hidden = false;
});


// Keep bookmarks to the original site panels and the previous homepage sections working.
const homeBookmarks = new Map(Object.entries({
  'page-home': '/', 'page-about': '/about/', 'page-sectors': '/sectors/',
  'page-partners': '/partners/', 'page-projects': '/projects/',
  'page-h2project': '/investments/uae-green-hydrogen/', 'page-contact': '/contact/',
  'page-network': '/about/', 'partners': '/partners/#partner-network',
  'philosophy': '/about/#our-philosophy', 'leadership-governance': '/about/#platform-governance',
  'investment-journey': '/about/#what-we-do',
  'home-sector-energy': '/sectors/#energy', 'home-sector-real-estate': '/sectors/#real-estate',
  'home-sector-technology': '/sectors/#technology', 'home-sector-financial-investments': '/sectors/#financial-investments'
}));
function followHomeBookmark() {
  const destination = homeBookmarks.get(location.hash.slice(1));
  if (destination) location.replace(destination);
}
if (location.pathname === '/') {
  followHomeBookmark();
  window.addEventListener('hashchange', followHomeBookmark);
}

if (location.pathname.replace(/\/$/, '') === '/about') {
  function followRootsBookmark() {
    if (location.hash === '#abu-dhabi-roots') location.replace('/#abu-dhabi-roots');
  }
  followRootsBookmark();
  window.addEventListener('hashchange', followRootsBookmark);
}
