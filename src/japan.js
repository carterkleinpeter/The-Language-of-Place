const notes = [...document.querySelectorAll('.image-note')];
function closeNotes() {
  notes.forEach(note => {
    note.querySelector('button').setAttribute('aria-expanded', 'false');
    note.querySelector('.label-note').hidden = true;
  });
}
notes.forEach(note => {
  const button = note.querySelector('button');
  const panel = note.querySelector('.label-note');
  button.addEventListener('click', () => {
    const opening = button.getAttribute('aria-expanded') !== 'true';
    closeNotes();
    if (opening) {
      button.setAttribute('aria-expanded', 'true'); panel.hidden = false;
    }
  });
});
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeNotes(); });
document.addEventListener('click', event => { if (!event.target.closest('.image-note')) closeNotes(); });
// Preserve links shared from the previous chapter-based edition.
const formerAnchors = location.pathname.endsWith('spain.html') ? {direction:'photo-img-0254','photo-img-0253':'photo-img-0254',commerce:'photo-img-0532',memory:'photo-img-0851',language:'photographs','photo-img-4151':'photographs',film:'photographs','reading-lens':'photo-img-0532','sp-archive':'photographs','sp-method':'about','across-places':'about','sp-main':'main-content'} : {index:'photographs','field-of-signals':'photo-vending-machine','finding-order':'photo-street-store','reading-lens':'photo-juice','marks-on-material':'photo-wood-sign','between-languages':'photo-family-calligraphy',reflection:'photo-lanterns'};
function restoreAnchor() {
  const id = formerAnchors[location.hash.slice(1)];
  if (id) { history.replaceState(null, '', `#${id}`); document.getElementById(id)?.scrollIntoView(); }
}
restoreAnchor();
addEventListener('hashchange', restoreAnchor);

import "./site-motion.js";
