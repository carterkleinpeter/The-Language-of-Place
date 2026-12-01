import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const records = JSON.parse(readFileSync(path.join(root, 'src/japan-records.json'), 'utf8'));
const escape = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paragraphs = values => values.map(p=>`<p>${escape(p)}</p>`).join('\n');
const sources = r => `<ul class="story-sources">${r.sources.map(([name,url])=>`<li><a href="${escape(url)}" target="_blank" rel="noreferrer">${escape(name)} ↗</a></li>`).join('')}</ul>`;
const translations = r => r.visibleText.length ? `<dl class="story-translations">${r.visibleText.map(([ja,en])=>`<div><dt lang="ja">${escape(ja)}</dt><dd>${escape(en)}</dd></div>`).join('')}</dl>` : '<p>No complete book titles are transcribed from this frame.</p>';
function image(r, eager=false) {
  return `<img src="/assets/japan/${r.asset}-1800.jpg" srcset="/assets/japan/${r.asset}-900.jpg ${r.smallWidth}w, /assets/japan/${r.asset}-1800.jpg ${r.width}w" sizes="(max-width: 900px) 92vw, 46vw" width="${r.width}" height="${r.height}" alt="${escape(r.alt)}" ${eager?'fetchpriority="high"':'loading="lazy"'} decoding="async" />`;
}
function figure(r) {
  return `<figure class="story-figure"><a class="story-image-link" href="/assets/japan/${r.asset}-1800.jpg" target="_blank" rel="noreferrer" aria-label="Open full photograph: ${escape(r.title)}">${image(r)}</a><figcaption>${escape(r.caption)}${r.credit?`<span>${escape(r.credit)}</span>`:''}<a class="image-hint" href="/assets/japan/${r.asset}-1800.jpg" target="_blank" rel="noreferrer">Open photograph ↗</a></figcaption></figure>`;
}
function copy(r) {
  let reflection=r.reflection;
  if(r.id==='family-calligraphy') reflection=reflection.replace(' I had used calligraphy','\n\nI had used calligraphy').replace(' What I remember most','\n\nWhat I remember most');
  return `<div class="story-copy"><p class="eyebrow">${String(records.indexOf(r)+1).padStart(2,'0')} / ${escape(r.location)}</p><h3>${escape(r.title)}</h3><div class="personal-reflection"><h4>Carter’s reflection</h4>${paragraphs(reflection.split('\n\n'))}</div></div>`;
}
function research(r) {
  return `<section class="story-context" aria-label="Research for ${escape(r.title)}"><div class="context-explanation"><h4>What you’re looking at</h4>${paragraphs(r.context)}</div><div class="context-detail"><h4>A closer look</h4><p>${escape(r.visual)}</p><details class="story-details"><summary>Translations, sources &amp; research notes</summary><h5>${r.id==='lanterns'?'Names and event context':'Reading the language'}</h5>${translations(r)}<h5>Sources</h5>${sources(r)}<p class="research-note">${escape(r.caveat)}</p></details></div></section>`;
}
function story(id) {
 const r=records.find(p=>p.id===id);
 return `<article class="photo-story" tabindex="-1" id="photo-${r.id}" aria-labelledby="title-${r.id}">${figure(r)}${copy(r).replace('<h3>',`<h3 id="title-${r.id}">`)}${research(r)}</article>`;
}
function section(id,num,title,intro,ids,extra='') {
 return `<section class="japan-chapter section-watch" id="${id}" aria-labelledby="${id}-title"><header class="chapter-heading reveal"><p class="chapter-number">ACT ${num}</p><h2 id="${id}-title">${title}</h2><p class="chapter-intro">${intro}</p></header>${extra}${ids.map(story).join('\n')}</section>`;
}
const regions=[
 {id:'region-01',index:'01',title:'A familiar brand',x:44,y:48,form:{status:'VISIBLE FORM',text:'White Latin lettering sits inside a dark, compact block, separated from the brighter fruit imagery.'},transcript:{status:'VISIBLE TEXT',text:'Minute Maid'},translation:{status:'BRAND NAME',text:'Minute Maid is the brand name. It is not a translation of the flavor description below it.'},context:{status:'BRAND + MEMORY',text:'The familiar logo drew Carter toward an unfamiliar flavor. The product is listed in Coca-Cola Japan’s Minute Maid range; the sources are linked with this photograph.'}},
 {id:'region-02',index:'02',title:'Flavor in words and pictures',x:46,y:61,form:{status:'VISIBLE FORM',text:'Large green lettering is paired with grape and aloe illustrations, using color and pictures to reinforce the flavor.'},transcript:{status:'VISIBLE TEXT',text:'アロエ＆白ぶどう'},translation:{status:'TRANSLATION',text:'Aloe & white grape. アロエ is written in katakana; 白 means white, followed by ぶどう, grape.'},context:{status:'PRODUCT CONTEXT',text:'Coca-Cola Japan identifies the product as an aloe and white-grape drink. Carter recalls understanding some of the flavor through the images before reading all the Japanese.'}},
 {id:'region-03',index:'03',title:'The red texture callout',x:35,y:72,form:{status:'VISIBLE FORM',text:'A red circle interrupts the green-and-white palette, bringing attention to a separate product detail.'},transcript:{status:'VISIBLE TEXT',text:'ぷるぷる / アロエ / 葉肉入り'},translation:{status:'TRANSLATION',text:'Jiggly or jelly-like / aloe / contains pulp. Together the words describe the aloe texture and content.'},context:{status:'PRODUCT CONTEXT',text:'This is a product callout about aloe pulp, not an official seal or quality certification.'}}
];
const juice=records.find(r=>r.id==='juice');
const lens=`<article class="photo-story lens-story" tabindex="-1" id="photo-juice" aria-labelledby="title-juice"><div class="story-lens"><figure class="story-figure"><div class="lens-stage" id="lens-stage">${image(juice)}${regions.map(r=>`<button class="hotspot" type="button" style="--x:${r.x}%;--y:${r.y}%" data-region="${r.id}" aria-label="Inspect ${escape(r.title)}" aria-controls="evidence-drawer" aria-pressed="false"><span>${r.index}</span></button>`).join('')}</div><figcaption>${escape(juice.caption)}<span class="lens-motion-hint">Move to magnify · choose a marker</span><a href="/assets/japan/img-1014-1800.jpg" target="_blank" rel="noreferrer">Open full photograph ↗</a></figcaption></figure></div>${copy(juice).replace('<h3>','<h3 id="title-juice">')}<div class="lens-tools"><div class="region-list"><p class="eyebrow">Explore the label</p><ol>${regions.map(r=>`<li><button type="button" data-region="${r.id}" aria-controls="evidence-drawer"><span>${r.index}</span><span>${escape(r.title)}</span></button></li>`).join('')}</ol></div><aside class="evidence-drawer" id="evidence-drawer" aria-labelledby="evidence-title" data-open="false"><div class="drawer-topline"><p class="eyebrow">Reading lens</p><button type="button" id="drawer-close" class="drawer-close" aria-label="Close evidence rail">Close ×</button></div><div class="evidence-heading"><p id="evidence-index">REGION —</p><h3 id="evidence-title" tabindex="-1">Choose a detail to read the label.</h3></div><div class="evidence-tabs" role="tablist" aria-label="Evidence layers">${['form','transcript','translation','context'].map((t,i)=>`<button type="button" role="tab" id="tab-${t}" aria-controls="panel-${t}" aria-selected="${i===0}" tabindex="${i===0?0:-1}" data-layer="${t}">${t[0].toUpperCase()+t.slice(1)}</button>`).join('')}</div>${['form','transcript','translation','context'].map((t,i)=>`<div class="evidence-panel" role="tabpanel" id="panel-${t}" aria-labelledby="tab-${t}" data-panel="${t}" ${i?'hidden':''}><p>Select a numbered marker or a label above. The full explanation and sources follow below.</p></div>`).join('')}<span id="drawer-live" class="visually-hidden" aria-live="polite"></span></aside></div>${research(juice)}</article>`;
const signalIds=['vending-machine','tokyo-tower','kanazawa'];
const signals=`<div class="signal-scroll-stage"><div class="signal-scroll-sticky"><div class="signal-sequence">${signalIds.map(id=>{const r=records.find(p=>p.id===id);return `<figure class="signal-frame signal-frame-tall"><div class="image-shell">${image(r)}</div><figcaption><span>${escape(r.location)}</span><a href="#photo-${id}">${escape(r.title)} ↓</a></figcaption></figure>`}).join('')}</div><div class="signal-progress" aria-hidden="true"><span></span></div></div></div>`;
const content=[
 section('field-of-signals','01 / ENCOUNTER','Field of Signals','Red, blue, repetition, scale. Everyday signs compete for attention before their words are understood.',signalIds,signals),
 section('finding-order','02 / LAYERS','Finding Order','A familiar logo, food lettering, and a wall of greenery share one storefront in Arima Onsen.',['street-store']),
 section('reading-lens','03 / INSPECT + REVEAL','The Reading Lens','Start with what feels familiar. Then explore the words, images, and product details on a single can.',[],lens),
 section('marks-on-material','04 / LETTERS + SURFACES','Marks on Material','Wood, paper, and an ink impression: three encounters with language as a physical object.',['wood-sign','book-store','stamp']),
 section('between-languages','05 / PARTICIPATION','Between Languages','The language of a text message becomes a brushstroke, a shared activity, and a connection between friends.',['family-calligraphy']),
 section('reflection','06 / MEMORY','What stays with us','A row of lanterns carries the memory of the first weeks of an exchange.',['lanterns'])
].join('\n');
const indexPath=path.join(root,'index.html');
const html=readFileSync(indexPath,'utf8');
if(!html.includes('<!-- JAPAN STORIES START -->')) throw new Error('Japan story markers missing');
const next=html.replace(/<!-- JAPAN STORIES START -->[\s\S]*?<!-- JAPAN STORIES END -->/,`<!-- JAPAN STORIES START -->\n${content}\n<!-- JAPAN STORIES END -->`);
const photos=records.map((r,i)=>({id:r.id,filename:r.original,title:r.title,caption:r.caption,reflection:r.reflection,storyAnchor:`photo-${r.id}`,webAsset:`/assets/japan/${r.asset}-1800.jpg`,thumbnailAsset:`/assets/japan/${r.asset}-900.jpg`,width:r.width,height:r.height,thumbnailWidth:r.smallWidth,thumbnailHeight:r.smallHeight,altText:r.alt,indexCategory:r.category,featured:true,categories:[r.location],date:null,dateStatus:r.id==='wood-sign'?'September 2024 · Carter’s recollection':'Exact date unconfirmed',confirmedLocation:r.location,locationStatus:'See research notes',credit:r.credit||'From Carter’s selected photo collection',research:{status:'RESEARCH + FIRSTHAND REFLECTION',context:r.context.join('\n\n'),caveat:r.caveat,visibleText:r.visibleText,sources:r.sources}}));
const js='// Generated from src/japan-records.json by scripts/render-japan.mjs.\nwindow.SIGNAL_FIELD_DATA = '+JSON.stringify({photos,regions},null,2)+';\n';
const jsPath=path.join(root,'public/data/japan-selected.js');
if(process.argv.includes('--check')) {
 if(next!==html || readFileSync(jsPath,'utf8')!==js) throw new Error('Run node scripts/render-japan.mjs to refresh the Japan page.');
 console.log('Japan rendered content matches its ten source records.');
} else {
 if(next!==html) writeFileSync(indexPath,next);
 writeFileSync(jsPath,js);
 console.log('Rendered ten Japan stories and the selected-photo index.');
}
