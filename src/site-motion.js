import { animate, inView } from 'motion';

// Keep photos fully opaque: fading an already visible image caused a flash.
const preference = matchMedia('(prefers-reduced-motion: reduce)');
const running = new Set();
const prepared = new Set();
function move(element, keyframes, options = {}) {
  if (preference.matches || !element) return;
  const animation = animate(element, keyframes, {
    duration: 0.85, ease: [0.22, 1, 0.36, 1], ...options
  });
  running.add(animation);
  animation.then(() => running.delete(animation));
}
const elements = document.querySelectorAll('.essay-heading, .story-heading, .story-figure, .story-copy, .about > div');
if (!preference.matches) {
  elements.forEach(element => {
    // Prepare only offscreen content; deep links never jump or dim on arrival.
    if (element.getBoundingClientRect().top >= innerHeight) {
      element.style.transform = 'translateY(48px)';
      prepared.add(element);
    }
  });
}
inView(elements, element => {
  if (prepared.delete(element)) move(element, { transform: 'translateY(0px)' });
}, { margin: '0px 0px 48px 0px' });
document.querySelectorAll('.hero-content > *').forEach((element, i) => {
  move(element, { transform: ['translateY(24px)', 'translateY(0px)'] }, { delay: i * 0.07 });
});
// A gentle zoom makes photo interaction visible without dimming the image.
document.querySelectorAll('.story-image-link').forEach(link => {
  const image = link.querySelector('img');
  const zoom = scale => move(image, { scale }, { duration: 0.45 });
  link.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') zoom(1.025); });
  link.addEventListener('pointerleave', () => zoom(1));
  link.addEventListener('focus', () => zoom(1.025));
  link.addEventListener('blur', () => zoom(1));
});
document.querySelectorAll('details').forEach(details => {
  details.addEventListener('toggle', () => {
    if (details.open) move(details.querySelector('.research-content') || details.querySelector('p'), {
      transform: ['translateY(8px)', 'translateY(0px)']
    }, { duration: 0.4 });
  });
});
preference.addEventListener('change', () => {
  if (!preference.matches) return;
  running.forEach(animation => animation.complete());
  running.clear();
  prepared.forEach(element => { element.style.transform = 'none'; });
  prepared.clear();
  document.querySelectorAll('.story-image-link img').forEach(image => { image.style.transform = 'none'; });
});
