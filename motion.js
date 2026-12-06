/* Page transitions and interaction feedback remain; reading content is immediate. */
const header = document.querySelector('.site-header');
if (header) {
  let pending = false;
  const update = () => { header.classList.toggle('has-elevation', scrollY > 24); pending = false; };
  addEventListener('scroll', () => { if (!pending) { pending = true; requestAnimationFrame(update); } }, {passive: true});
  update();
}
