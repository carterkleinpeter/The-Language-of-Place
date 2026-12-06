import { animate, inView } from 'motion';

// Enhance the existing HTML without hiding content or changing its layout.
const preference = matchMedia('(prefers-reduced-motion: reduce)');
const running = new Set();
function reveal(element, distance = 14, delay = 0) {
  if (preference.matches || !element) return;
  const animation = animate(element, {
    opacity: [0.45, 1], transform: [`translateY(${distance}px)`, 'translateY(0px)']
  }, { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] });
  running.add(animation);
  animation.then(() => running.delete(animation));
}
preference.addEventListener('change', () => {
  if (preference.matches) {
    running.forEach(animation => animation.complete());
    running.clear();
  }
});
document.querySelectorAll('.hero-content > *').forEach((element, i) => reveal(element, 16, i * 0.06));
inView('.essay-heading, .story-heading, .story-figure, .story-copy, .about > div', element => {
  reveal(element);
}, { amount: 0.08 });
document.querySelectorAll('details').forEach(details => {
  details.addEventListener('toggle', () => {
    if (details.open) reveal(details.querySelector('.research-content') || details.querySelector('p'), 6);
  });
});
document.addEventListener('click', event => {
  const button = event.target.closest('.hotspot');
  if (button?.getAttribute('aria-expanded') === 'true') {
    reveal(document.getElementById(button.getAttribute('aria-controls')), 5);
  }
});
