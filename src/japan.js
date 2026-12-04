// Japan's progressive enhancements. All stories and research also work without JS.
const preference = key => { try { return localStorage.getItem(key); } catch { return null; } };
const save = (key, value) => { try { localStorage.setItem(key, String(value)); } catch { /* Controls still work for this visit. */ } };
const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');
const reading = document.getElementById('reading-mode-toggle');
const motion = document.getElementById('motion-toggle');
function setReading(value) {
  document.body.classList.toggle('reading-mode', value);
  reading.setAttribute('aria-pressed', String(value));
}
function setMotion(value) {
  document.documentElement.classList.toggle('reduced-motion', value);
  motion.setAttribute('aria-pressed', String(value));
}
setReading(preference('signal-field-reading-mode') === 'true');
setMotion(systemMotion.matches || preference('signal-field-reduced-motion') === 'true');
reading.addEventListener('click', () => {
  const value = reading.getAttribute('aria-pressed') !== 'true';
  setReading(value); save('signal-field-reading-mode', value);
});
motion.addEventListener('click', () => {
  const value = motion.getAttribute('aria-pressed') !== 'true';
  setMotion(value); save('signal-field-reduced-motion', value);
});
systemMotion.addEventListener('change', () => setMotion(systemMotion.matches || preference('signal-field-reduced-motion') === 'true'));

const juice = document.getElementById('photo-juice');
if (juice) {
  const panels = [...juice.querySelectorAll('.lens-panel')];
  const choices = [...juice.querySelectorAll('[data-region]')];
  const details = juice.querySelector('.story-details');
  function selectRegion(id, focus = false) {
    choices.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.region === id)));
    panels.forEach(panel => { panel.hidden = panel.id !== `detail-${id}`; });
    if (focus) {
      details.open = true;
      document.querySelector(`#detail-${id} h4`).focus();
    }
  }
  choices.forEach(button => button.addEventListener('click', () => selectRegion(button.dataset.region, button.classList.contains('hotspot'))));
  selectRegion('region-01');
  document.body.classList.add('has-lens');
}
// Preserve links shared from the previous chapter-based edition.
const formerAnchors = {index:'photographs','field-of-signals':'photo-vending-machine','finding-order':'photo-street-store','reading-lens':'photo-juice','marks-on-material':'photo-wood-sign','between-languages':'photo-family-calligraphy',reflection:'photo-lanterns'};
function restoreAnchor() {
  const id = formerAnchors[location.hash.slice(1)];
  if (id) { history.replaceState(null, '', `#${id}`); document.getElementById(id)?.scrollIntoView(); }
}
restoreAnchor();
addEventListener('hashchange', restoreAnchor);
