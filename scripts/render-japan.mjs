import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const records = JSON.parse(readFileSync(path.join(root, 'src/japan-records.json'), 'utf8'));
const escape = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paragraphs = values => values.filter(Boolean).map(p=>`<p>${escape(p)}</p>`).join('\n');
const sources = r => `<ul class="story-sources">${r.sources.map(([name,url])=>`<li><a href="${escape(url)}" target="_blank" rel="noreferrer">${escape(name)}</a></li>`).join('')}</ul>`;
const translations = r => r.visibleText.length ? `<dl class="story-translations">${r.visibleText.map(([ja,en])=>`<div><dt lang="ja">${escape(ja)}</dt><dd>${escape(en)}</dd></div>`).join('')}</dl>` : '<p>No complete book titles are transcribed from this frame.</p>';
function image(r) {
 return `<img src="/assets/japan/${r.asset}-1800.jpg" srcset="/assets/japan/${r.asset}-900.jpg ${r.smallWidth}w, /assets/japan/${r.asset}-1800.jpg ${r.width}w" sizes="(max-width: 760px) 90vw, 44vw" width="${r.width}" height="${r.height}" alt="${escape(r.alt)}" loading="lazy" decoding="async" />`;
}
const regions=[
 {id:'region-01',index:'01',title:'A familiar brand',x:44,y:48,form:{status:'VISIBLE FORM',text:'White Latin lettering sits inside a dark, compact block, separated from the brighter fruit imagery.'},transcript:{status:'VISIBLE TEXT',text:'Minute Maid'},translation:{status:'BRAND NAME',text:'Minute Maid is the brand name. It is not a translation of the flavor description below it.'},context:{status:'BRAND + MEMORY',text:'The familiar logo drew Carter toward an unfamiliar flavor. The product is listed in Coca-Cola Japan’s Minute Maid range; the sources are linked with this photograph.'}},
 {id:'region-02',index:'02',title:'Flavor in words and pictures',x:46,y:61,form:{status:'VISIBLE FORM',text:'Large green lettering is paired with grape and aloe illustrations, using color and pictures to reinforce the flavor.'},transcript:{status:'VISIBLE TEXT',text:'アロエ＆白ぶどう'},translation:{status:'TRANSLATION',text:'Aloe & white grape. アロエ is written in katakana; 白 means white, followed by ぶどう, grape.'},context:{status:'PRODUCT CONTEXT',text:'Coca-Cola Japan identifies the product as an aloe and white-grape drink. Carter recalls understanding some of the flavor through the images before reading all the Japanese.'}},
 {id:'region-03',index:'03',title:'The red texture callout',x:35,y:72,form:{status:'VISIBLE FORM',text:'A red circle interrupts the green-and-white palette, bringing attention to a separate product detail.'},transcript:{status:'VISIBLE TEXT',text:'ぷるぷる / アロエ / 葉肉入り'},translation:{status:'TRANSLATION',text:'Jiggly or jelly-like / aloe / contains pulp. Together the words describe the aloe texture and content.'},context:{status:'PRODUCT CONTEXT',text:'This is a product callout about aloe pulp, not an official seal or quality certification.'}}
];

function lens() {
 return `<div class="reading-lens" aria-label="Inspect the drink label"><p class="detail-label">Inspect the label</p><div class="lens-choices">${regions.map(r=>`<button type="button" data-region="${r.id}" aria-pressed="false" aria-controls="detail-${r.id}">${escape(r.title)}</button>`).join('')}</div><div class="lens-evidence">${regions.map(r=>`<section id="detail-${r.id}" class="lens-panel" aria-labelledby="heading-${r.id}"><h4 id="heading-${r.id}" tabindex="-1">${escape(r.title)}</h4><dl>${[['form','Design'],['transcript','Text'],['translation','Meaning'],['context','Context']].map(([k,label])=>`<div><dt>${label}</dt><dd${k==='transcript'?' lang="ja"':''}>${escape(r[k].text)}</dd></div>`).join('')}</dl></section>`).join('')}</div></div>`;
}
function story(id) {
 const r=records.find(p=>p.id===id);
 // Keep the approved words intact: a short opening, with the remainder on demand.
 const sentences=r.reflection.split(/(?<=[.!?])\s+/);
 const excerpt=sentences.slice(0,2).join(' ');
 const remainder=sentences.slice(2).join(' ');
 const hotspots=r.id==='juice'?regions.map(q=>`<button class="hotspot" type="button" data-region="${q.id}" style="--x:${q.x}%;--y:${q.y}%" aria-label="Inspect ${escape(q.title)}" aria-controls="detail-${q.id}" aria-pressed="false"><span aria-hidden="true">+</span></button>`).join(''):'';
 return `<article class="photo-story" tabindex="-1" id="photo-${r.id}" aria-labelledby="title-${r.id}">
 <figure class="story-figure"><div class="photo-surface"><a class="story-image-link" href="/assets/japan/${r.asset}-1800.jpg" target="_blank" rel="noreferrer" aria-label="Open full photograph: ${escape(r.title)}">${image(r)}</a>${hotspots}</div><figcaption><span>${escape(r.caption)}</span>${r.credit?`<span class="photo-credit">${escape(r.credit)}</span>`:''}<a class="image-hint" href="/assets/japan/${r.asset}-1800.jpg" target="_blank" rel="noreferrer">Open photograph</a></figcaption></figure>
 <div class="story-copy"><p class="eyebrow">${escape(r.location)}</p><h3 id="title-${r.id}">${escape(r.title)}</h3><div class="personal-reflection" aria-label="Carter’s reflection">${paragraphs([excerpt])}</div><p class="design-note"><span>Design observation</span>${escape(r.visual)}</p>
 <details class="story-details" id="research-${r.id}"><summary>Story, translations &amp; sources</summary><div class="research-content">
 ${remainder?`<div class="memory-continuation"><h4>More from Carter’s reflection</h4>${paragraphs([remainder])}</div>`:''}
 ${r.id==='juice'?lens():''}
 <div class="context-explanation"><h4>What you’re looking at</h4>${paragraphs(r.context)}</div>
 <h4>${r.id==='lanterns'?'Names and event context':'Reading the language'}</h4>${translations(r)}<h4>Sources</h4>${sources(r)}<p class="research-note">${escape(r.caveat)}</p>
 </div></details></div></article>`;
}
const sequence=['wood-sign','vending-machine','tokyo-tower','kanazawa','street-store','juice','book-store','stamp','family-calligraphy','lanterns'];
const content=sequence.map(story).join('\n').replace(/^[ \t]+$/gm, '');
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
 console.log('Rendered ten Japan stories with optional research.');
}
