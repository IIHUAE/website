// Native scrolling, anchor links and the full reading layout work independently of motion.
if ('IntersectionObserver' in window) {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const groups = document.querySelectorAll([
    '[data-about-reveal]',
    '.company-activities .business-definitions > div',
    '#team .split',
    '#team .person',
    '.company-philosophy .principle',
    '#platform-governance .business-editorial',
    '.company-resources'
  ].join(', '));
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('about-entered');
      observer.unobserve(entry.target);
    }
  }, {rootMargin:'0px 0px -4% 0px'});

  function observeUnreadGroups() {
    observer.disconnect();
    if (motion.matches) return;
    for (const group of groups) {
      if (!group.classList.contains('about-entered') && group.getBoundingClientRect().top >= window.innerHeight) {
        observer.observe(group);
      }
    }
  }
  observeUnreadGroups();
  motion.addEventListener('change', observeUnreadGroups);
}
