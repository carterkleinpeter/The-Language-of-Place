import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const records=JSON.parse(readFileSync(path.join(root,'src/spain-records.json'),'utf8'));
// Keep archived records, but omit photographs removed from the published essay.
const selectedRecords=records.filter(r=>!['img-0253','img-4151'].includes(r.slug));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const notes=[{x:43,y:48,title:'Six clocks',text:'The clocks show what the shop sells.'},{x:43,y:60,title:'Shop name',text:'El Cronómetro means “The Chronometer.”'},{x:60,y:63,title:'Repairs',text:'Repair services are named in Spanish and French.'}];
function story(r){
 const src=`/assets/spain/${r.slug}-1800.jpg`;
 const markers=r.slug==='img-0532'?notes.map((n,i)=>`<div class="image-note" style="--x:${n.x}%;--y:${n.y}%"><button class="hotspot" type="button" aria-label="Inspect ${esc(n.title)}" aria-controls="note-spain-${i}" aria-expanded="false"><span aria-hidden="true">+</span></button><div class="label-note" id="note-spain-${i}" ${n.x>50?'style="left:auto;right:25px"':''} hidden><strong>${esc(n.title)}</strong><p>${esc(n.text)}</p></div></div>`).join(''):'';
 return `<article class="photo-story" id="photo-${r.slug}" tabindex="-1" aria-labelledby="title-${r.slug}">
 <figure class="story-figure"><div class="photo-surface"><a class="story-image-link" href="${src}" target="_blank" rel="noreferrer" aria-label="Open full photograph: ${esc(r.title)}"><img src="${src}" srcset="/assets/spain/${r.slug}-720.jpg 540w, ${src} 1350w" sizes="(max-width:760px) 90vw, 44vw" width="1350" height="1800" alt="${esc(r.alt)}" loading="lazy" decoding="async" /></a>${markers}</div><figcaption><span>${esc(r.title)} · ${r.date}</span><a class="image-hint" href="${src}" target="_blank" rel="noreferrer">Open photograph</a></figcaption></figure>
 <div class="story-copy"><p class="eyebrow">${r.location.includes('Seville')?'Seville':r.location.includes('Barcelona')?'Barcelona':'Spain · exact location unconfirmed'}</p><h3 id="title-${r.slug}">${esc(r.title)}</h3><div class="personal-reflection" aria-label="My observation"><h4 class="observation-label">My observation</h4><p>${esc(r.observation)}</p></div>
 <details class="story-details" id="research-${r.slug}"><summary>Research</summary><div class="research-content"><p>${esc(r.researchSummary)}</p><h4>Translations</h4><dl class="story-translations">${r.visibleText.map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl><h4>Sources</h4><ul class="story-sources">${r.sources.map(([a,b])=>`<li><a href="${esc(b)}" target="_blank" rel="noreferrer">${esc(a)}</a></li>`).join('')}</ul><p class="research-note">${esc(r.caveat)}</p></div></details></div></article>`;
}
const html=`<!doctype html>
<html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><meta name="description" content="My photographs from Spain, with observations, translations, and research on signs and everyday design." /><meta name="theme-color" content="#fffaf7" /><link rel="icon" href="/favicon.svg" type="image/svg+xml" /><title>The Visual Language of Place — Spain</title></head>
<body id="top"><a class="skip-link" href="#main-content">Skip to content</a>
<header class="site-header"><a class="brand" href="/">The Visual Language<br />of Place</a><nav aria-label="Primary navigation"><a href="/">Japan</a><a href="#photographs" aria-current="page">Spain</a><a href="#about">About</a></nav></header>
<main id="main-content" tabindex="-1">
<section class="hero" aria-labelledby="hero-title"><img class="hero-image" src="/assets/spain/img-0532-1800.jpg" alt="" width="1350" height="1800" fetchpriority="high" /><div class="hero-content"><p class="eyebrow">Spain · 2025</p><h1 id="hero-title">Visual<br /><span>language</span><small>of place</small></h1><p class="hero-dek">My photographs from Spain bring together street signs, shop displays, packaging, and lettering. Each photo pairs my personal observations with research explaining the words and context.</p><p class="hero-caption">El Cronómetro watch shop, Seville</p></div></section>
<section class="photo-essay" id="photographs" aria-labelledby="photographs-title"><header class="essay-heading"><h2 id="photographs-title">Photographs from Spain</h2><p>My observations, with research and translations for each photo.</p></header>
${selectedRecords.map(story).join('\n')}
</section>
<section class="about" id="about" aria-labelledby="about-title"><div><p class="eyebrow">About the project</p><h2 id="about-title">About my project</h2></div><div class="about-copy"><p><em>The Visual Language of Place</em> is my New Media senior project at the University of Tampa. I explore how signs, lettering, and everyday objects communicate a place through my photographs from Japan and Spain.</p><p>These Spain photos date from September to December 2025. My observations describe what caught my attention while exploring Spain and working at my internship. The research explains names, translations, and locations, with uncertainty noted where needed.</p><details class="process-note"><summary>How I made this project</summary><p>I selected the photos and directed the project. I used AI to help organize visual descriptions, research, and website development. Sources are linked with each photo. The website uses optimized copies of my original images.</p></details><a class="next-edition" href="/">View Japan</a></div></section>
</main><footer><span>Carter Kleinpeter · FMX 499 · Fall 2026</span><a href="#top">Back to top</a></footer><script type="module" src="/src/spain.jsx"></script></body></html>\n`;
const output=path.join(root,'spain.html');
if(process.argv.includes('--check')) {if(readFileSync(output,'utf8')!==html)throw new Error('Run node scripts/render-spain.mjs');console.log(`Spain content matches ${selectedRecords.length} selected photo records.`);}
else {writeFileSync(output,html);console.log('Rendered Spain photo essay.');}
