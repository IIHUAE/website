// Accessible, opt-in animated investment journey. No timers start on page load.
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('[data-explorer]').forEach(explorer => {
  const steps = [...explorer.querySelectorAll('.process-step')];
  const choices = [...explorer.querySelectorAll('[data-step]')];
  const previous = explorer.querySelector('[data-previous]');
  const next = explorer.querySelector('[data-next]');
  const all = explorer.querySelector('.all-steps');
  const play = explorer.querySelector('.journey-play');
  const nav = explorer.querySelector('.explorer-nav');
  const stage = explorer.querySelector('.explorer-stage');
  const timerBar = explorer.querySelector('.journey-timer span');
  let index = 0, showAll = false, playing = false, timer;
  let entranceAnimations = [], timerAnimation, gesture;
  const duration = 7000;
  const status = explorer.querySelector('.journey-status');

  function stop() {
    clearTimeout(timer);
    timerAnimation?.cancel();
    playing = false;
    explorer.classList.remove('is-playing');
    play.setAttribute('aria-pressed', 'false');
    play.querySelector('.play-label').textContent = index === steps.length - 1 ? 'Replay journey' : 'Play journey';
    play.querySelector('.play-symbol').textContent = '▶';
    status.textContent = index === steps.length - 1 ? 'Journey complete.' : '';
  }
  function animateIn(direction) {
    entranceAnimations.forEach(animation => animation.cancel());
    entranceAnimations = [];
    if (motionPreference.matches || showAll) return;
    const detail = steps[index].querySelector('.step-detail');
    entranceAnimations = [...detail.children].map((element, i) => element.animate([
      {opacity: 0, transform: `translate(${direction * 12}px, 6px)`},
      {opacity: 1, transform: 'translate(0, 0)'}
    ], {duration: 420, delay: i * 50, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards'}));
  }
  function select(value, {animate = true, reveal = true} = {}) {
    const last = index;
    index = Math.max(0, Math.min(steps.length - 1, value));
    steps.forEach((step, i) => { step.hidden = !showAll && i !== index; });
    choices.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
      button.classList.toggle('is-complete', i < index);
    });
    previous.disabled = index === 0;
    next.disabled = index === steps.length - 1;
    explorer.querySelector('.step-count').textContent = `${index + 1} of ${steps.length}`;
    const stageName = steps[index].querySelector('h3').textContent;
    const description = steps[index].querySelector('p')?.textContent || '';
    const announcement = `Stage ${index + 1} of ${steps.length}. ${description}`.trim();
    if (playing) status.textContent = `Playing: ${stageName}. ${announcement}`;
    if (!playing) {
      play.querySelector('.play-label').textContent = index === steps.length - 1 ? 'Replay journey' : 'Play journey';
      status.textContent = showAll ? 'Showing all stages.' : reveal ? `${stageName}. ${announcement}` : '';
    }
    if (reveal && nav.scrollWidth > nav.clientWidth) {
      nav.scrollTo({left: choices[index].offsetLeft - nav.offsetLeft - (nav.clientWidth - choices[index].offsetWidth) / 2, behavior: motionPreference.matches ? 'instant' : 'smooth'});
    }
    if (animate && (last !== index || !showAll)) animateIn(index >= last ? 1 : -1);
  }
  function advance() {
    clearTimeout(timer);
    timerAnimation?.cancel();
    if (!motionPreference.matches) timerAnimation = timerBar.animate([{transform: 'scaleX(0)'}, {transform: 'scaleX(1)'}], {duration, easing: 'linear', fill: 'forwards'});
    timer = setTimeout(() => {
      if (!playing) return;
      if (index === steps.length - 1) { stop(); return; }
      select(index + 1);
      advance();
    }, duration);
  }
  choices.forEach((button, i) => {
    button.addEventListener('click', () => { stop(); select(i); });
    button.addEventListener('keydown', event => {
      if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault(); stop();
      const target = event.key === 'Home' ? 0 : event.key === 'End' ? steps.length - 1 : Math.max(0, Math.min(steps.length - 1, i + (['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1)));
      select(target); choices[target].focus({preventScroll: true});
    });
  });
  previous.addEventListener('click', () => { stop(); select(index - 1); });
  next.addEventListener('click', () => { stop(); select(index + 1); });
  play.addEventListener('click', () => {
    if (playing) { stop(); return; }
    if (index === steps.length - 1) select(0);
    playing = true;
    explorer.classList.add('is-playing');
    play.setAttribute('aria-pressed', 'true');
    play.querySelector('.play-label').textContent = 'Pause journey';
    play.querySelector('.play-symbol').textContent = 'Ⅱ';
    select(index);
    explorer.scrollIntoView({behavior: motionPreference.matches ? 'instant' : 'smooth', block: 'start'});
    advance();
  });
  all.addEventListener('click', () => {
    stop(); entranceAnimations.forEach(animation => animation.cancel());
    entranceAnimations = []; showAll = !showAll;
    explorer.classList.toggle('show-all', showAll);
    all.setAttribute('aria-pressed', String(showAll));
    all.textContent = showAll ? 'Return to explorer' : 'Read all steps';
    select(index, {animate: false, reveal: false});
    if (!showAll) choices[index].focus();
  });
  stage.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' || event.target.closest('button, a')) return;
    stop(); gesture = {x: event.clientX, y: event.clientY};
  }, {passive: true});
  stage.addEventListener('pointerup', event => {
    if (!gesture || showAll) { gesture = null; return; }
    const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) select(index + (dx < 0 ? 1 : -1));
    gesture = null;
  }, {passive: true});
  stage.addEventListener('pointercancel', () => { gesture = null; });
  explorer.addEventListener('focusin', event => { if (playing && !play.contains(event.target)) stop(); });
  explorer.addEventListener('keydown', event => { if (event.key === 'Escape') stop(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  motionPreference.addEventListener('change', () => { stop(); entranceAnimations.forEach(animation => animation.cancel()); });
  const observer = new IntersectionObserver(entries => { if (!entries[0].isIntersecting) stop(); }, {threshold: 0});
  observer.observe(explorer);
  explorer.classList.add('is-enhanced');
  ['.journey-toolbar', '.explorer-nav', '.explorer-controls', '.journey-timer'].forEach(selector => { explorer.querySelector(selector).hidden = false; });
  select(0, {animate: false, reveal: false});
});
