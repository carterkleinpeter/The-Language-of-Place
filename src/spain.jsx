import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { AnimatePresence, MotionConfig, motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import records from "./spain-records.json";
import "./spain.css";

const photo = (number) => records.find((record) => record.filename === `IMG_${number}.jpeg`);
const asset = (record, size = 1800) => `/assets/spain/${record.slug}-${size}.jpg`;
const chapters = [
  ["direction", "01", "Finding a way"],
  ["commerce", "02", "The city for sale"],
  ["memory", "03", "Memory on the surface"],
  ["language", "04", "One place, many languages"],
];
const dateLabel = (date) => new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
function preference(key) { try { return localStorage.getItem(key); } catch { return null; } }
function savePreference(key, value) { try { localStorage.setItem(key, String(value)); } catch { /* Session controls remain usable. */ } }

function Reveal({ children, quiet, className = "", delay = 0 }) {
  return <motion.div className={className} initial={quiet ? false : { opacity: 0, y: 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.8, delay }}>{children}</motion.div>;
}

function Photo({ record, onOpen, quiet, className = "", eager = false }) {
  return <figure className={`sp-photo ${className}`}>
    <motion.button type="button" className="sp-image-button" onClick={() => onOpen(record)} aria-label={`Read research: ${record.title}`} whileHover={quiet ? {} : { y: -5 }} whileTap={quiet ? {} : { scale: 0.985 }}>
      <img src={asset(record)} srcSet={`${asset(record, 720)} 540w, ${asset(record)} 1350w`} sizes="(max-width: 700px) 90vw, 46vw" alt={record.alt} width={record.width} height={record.height} loading={eager ? "eager" : "lazy"} />
      <span className="sp-image-action" aria-hidden="true">Read the photograph <span>↗</span></span>
    </motion.button>
    <figcaption><span>{record.filename.replace(".jpeg", "")}</span><span>{record.title}</span></figcaption>
  </figure>;
}

function ChapterHeading({ id, number, title, children, quiet }) {
  return <Reveal quiet={quiet} className="sp-chapter-heading"><p className="sp-eyebrow">{number} / {id}</p><h2>{title}</h2><p>{children}</p></Reveal>;
}

function ResearchDialog({ record, onClose, onChange, quiet }) {
  const dialog = useRef(null);
  const [tab, setTab] = useState("context");
  useEffect(() => {
    if (!record) return;
    const element = dialog.current;
    element.showModal();
    const priorOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = priorOverflow; if (element.open) element.close(); };
  }, [Boolean(record)]);
  useEffect(() => { setTab("context"); if(dialog.current) dialog.current.scrollTop = 0; }, [record?.filename]);
  if (!record) return null;
  const position = records.indexOf(record);
  return <dialog ref={dialog} className="sp-dialog" aria-labelledby="sp-record-title" onClose={onClose} onClick={(event) => { if (event.target === event.currentTarget) dialog.current.close(); }}>
    <div className="sp-dialog-toolbar"><span>Field record / {String(position + 1).padStart(2, "0")} of 12</span><button autoFocus type="button" onClick={() => dialog.current.close()} aria-label="Close photograph research">Close ×</button></div>
    <div className="sp-dialog-layout">
      <img className="sp-dialog-photo" src={asset(record)} alt={record.alt} width={record.width} height={record.height} />
      <div className="sp-record-copy">
        <p className="sp-eyebrow">{record.filename} · {dateLabel(record.date)}</p>
        <h2 id="sp-record-title">{record.title}</h2>
        <p className="sp-record-location">{record.location}</p>
        <div className="sp-tabs" role="tablist" aria-label="Photograph details">
          {[['context', 'Context'], ['text', 'Read the words'], ['sources', 'Sources + notes']].map(([id, label], index, tabs) => <button type="button" id={`sp-tab-${id}`} key={id} role="tab" aria-controls="sp-record-panel" aria-selected={tab === id} tabIndex={tab === id ? 0 : -1} onClick={() => setTab(id)} onKeyDown={(event) => { let next; if(event.key === 'ArrowRight') next=(index+1)%tabs.length; if(event.key==='ArrowLeft') next=(index+tabs.length-1)%tabs.length; if(event.key==='Home') next=0; if(event.key==='End') next=tabs.length-1; if(next!==undefined){event.preventDefault();setTab(tabs[next][0]);document.getElementById(`sp-tab-${tabs[next][0]}`)?.focus();} }}>{label}</button>)}
        </div>
        <motion.div key={`${record.filename}-${tab}`} role="tabpanel" id="sp-record-panel" aria-labelledby={`sp-tab-${tab}`} initial={quiet ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
          {tab === "context" && <><p className="sp-record-caption">{record.caption}</p><p>{record.context}</p><p className="sp-confidence"><span>Identification</span>{record.confidence}</p></>}
          {tab === "text" && <><p className="sp-small">Text visible in the photograph, with an English reading. Brand names remain names.</p><dl className="sp-translations">{record.visibleText.map(([original, translation]) => <div key={original}><dt>{original}</dt><dd>{translation}</dd></div>)}</dl></>}
          {tab === "sources" && <><p>{record.caveat}</p><ul className="sp-source-list">{record.sources.map(([label, url]) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{label} ↗</a></li>)}</ul><p className="sp-small">Capture date comes from the supplied file metadata. Research checked October 2026. Translations and visual analysis are editorial readings.</p></>}
        </motion.div>
        <div className="sp-record-pagination"><button type="button" onClick={() => onChange(records[(position + 11) % 12])}>← Previous photograph</button><button type="button" onClick={() => onChange(records[(position + 1) % 12])}>Next photograph →</button></div>
      </div>
    </div>
  </dialog>;
}

const lensRegions = [
  { title: "Time becomes a sign", marker: "01", x: 43, y: 42, original: "Longines", translation: "A watch brand, written in flowing script.", reading: "Six clock faces announce the shop’s trade before you reach the tiled name. Roman numerals, repetition and the silhouette of the carved surround make time a visible part of the street.", note: "El Cronómetro’s own history records the change from one façade clock to six. The image does not establish different time zones." },
  { title: "A name carried by ceramic", marker: "02", x: 43, y: 60, original: "EL CRONOMETRO · GRAN RELOJERIA", translation: "The Chronometer · Grand watch shop", reading: "Dark blue capitals sit on bright yellow tile. The compact upper line names the business; the heavier lower line names the trade. Ornamental borders continue the lettering’s rhythm.", note: "The business dates to 1901. That date does not establish the age of every piece of the photographed façade." },
  { title: "Two languages, one service", marker: "03", x: 60, y: 63, original: "TALLER DE REPARACIONES · ATELIER DE REPARATIONS", translation: "Repair workshop — Spanish and French", reading: "The same practical offer appears on either side of the central name. Language changes while placement and scale preserve the relationship, making the façade a small exercise in parallel reading.", note: "The text is transcribed from the photograph. The reason for the original bilingual commission has not been established." },
];

function ReadingLens({ quiet, onOpen }) {
  const [active, setActive] = useState(0);
  const region = lensRegions[active];
  return <section className="sp-lens sp-section" id="reading-lens" aria-labelledby="sp-lens-title">
    <div className="sp-lens-intro"><p className="sp-eyebrow">Closer reading / El Cronómetro</p><h2 id="sp-lens-title">A shopfront.<br />Three ways in.</h2><p>Choose a marker to move from the shape of a sign to the words it carries.</p></div>
    <div className="sp-lens-layout"><div className="sp-lens-image"><img src={asset(photo("0532"))} alt={photo("0532").alt} width="1350" height="1800" loading="lazy" />{lensRegions.map((r, index) => <motion.button key={r.marker} type="button" style={{ left: `${r.x}%`, top: `${r.y}%`, x: "-50%", y: "-50%" }} className="sp-hotspot" aria-label={`Inspect ${r.marker}: ${r.title}`} aria-pressed={active === index} aria-controls="sp-lens-reading" onClick={() => setActive(index)} whileHover={quiet ? {} : { scale: 1.18 }}>{r.marker}</motion.button>)}</div>
      <div className="sp-lens-reading" id="sp-lens-reading"><div className="sp-lens-choices" aria-label="Choose a detail">{lensRegions.map((r, i) => <button key={r.marker} type="button" aria-pressed={active === i} onClick={() => setActive(i)}>{r.marker}<span>{r.title}</span></button>)}</div>
        <div aria-live="polite" aria-atomic="true"><AnimatePresence mode="wait" initial={false}><motion.div key={active} initial={quiet ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={quiet ? {} : { opacity: 0, y: -10 }} transition={{ duration: 0.2 }}><p className="sp-eyebrow">Detail {region.marker}</p><h3>{region.title}</h3><p className="sp-lens-original">{region.original}</p><p className="sp-lens-translation">{region.translation}</p><p>{region.reading}</p><p className="sp-small">{region.note}</p></motion.div></AnimatePresence></div>
        <button type="button" className="sp-text-link" onClick={() => onOpen(photo("0532"))}>Open the full record + sources ↗</button>
      </div></div>
  </section>;
}

const comparisons = [
  { name: "Direction", japan: "img-4687", spain: "0254", jpTitle: "Dotonbori Bridge · Osaka", esTitle: "Destination signs · Seville", text: "Arrows and symbols help a viewer act before every word is understood. In both photographs, public directions sit inside a much denser field of buildings, color and commercial messages." },
  { name: "Material", japan: "img-9535", spain: "3057", jpTitle: "Japan Post box · Arima", esTitle: "Mercado de Triana · Seville", text: "Raised lettering on painted metal and dark lettering on white tile make public words part of a physical object. Surface, wear and color carry information alongside the text." },
  { name: "Gathering", japan: "img-9324", spain: "0910", jpTitle: "Festival lanterns · Kobe", esTitle: "Procession poster · Seville", text: "A row of illustrated lanterns and a taped paper poster connect an image to a shared event. These particular photographs offer two ways to see public participation through the marks it leaves behind." },
];
function Compare({ quiet }) {
  const [active, setActive] = useState(0);
  const c = comparisons[active];
  return <section className="sp-section sp-compare" id="across-places"><div className="sp-compare-heading"><div><p className="sp-eyebrow">Japan × Spain / visual correspondences</p><h2>Look across<br />two places.</h2></div><p>Compare the photographs through a shared question. Each pairing is an editorial observation about these frames.</p></div>
    <div className="sp-filter-row" aria-label="Comparison theme">{comparisons.map((item, i) => <button type="button" key={item.name} aria-pressed={i === active} onClick={() => setActive(i)}>{item.name}</button>)}</div>
    <motion.div key={active} className="sp-comparison-pair" initial={quiet ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}><figure><img src={`/assets/japan/${c.japan}-1800.jpg`} alt={c.jpTitle} loading="lazy" /><figcaption><span>01 / Japan</span>{c.jpTitle}</figcaption></figure><figure><img src={asset(photo(c.spain))} alt={photo(c.spain).alt} loading="lazy" /><figcaption><span>02 / Spain</span>{c.esTitle}</figcaption></figure></motion.div>
    <p className="sp-comparison-reading" aria-live="polite">{c.text}</p><a className="sp-text-link" href="/#index">Continue into the Japan archive ↗</a>
  </section>;
}

function Spain() {
  const systemReduced = useReducedMotion();
  const [motionPreference, setMotionPreference] = useState(() => preference("signal-field-reduced-motion"));
  const [reading, setReading] = useState(() => preference("signal-field-reading-mode") === "true");
  const reduced = motionPreference === null ? Boolean(systemReduced) : motionPreference === "true";
  const quiet = reduced || reading;
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("all");
  const strip = useRef(null);
  const hero = useRef(null);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 150, damping: 30 });
  const { scrollYProgress: heroProgress } = useScroll({ target: hero, offset: ["start start", "end start"] });
  const heroY = useTransform(heroProgress, [0, 1], [0, 85]);
  const wordX = useTransform(heroProgress, [0, 1], [0, -80]);
  useEffect(() => { document.documentElement.classList.toggle("sp-quiet", quiet); document.documentElement.classList.toggle("sp-reading", reading); }, [quiet, reading]);
  const toggleMotion = () => { const value = String(!reduced); setMotionPreference(value); savePreference("signal-field-reduced-motion", value); };
  const toggleReading = () => { setReading(!reading); savePreference("signal-field-reading-mode", !reading); };
  const shown = filter === "all" ? records : records.filter((r) => r.chapter === filter);
  return <MotionConfig reducedMotion={quiet ? "always" : "user"} transition={{ ease: [0.16, 1, 0.3, 1], duration: 0.65 }}>
    <a className="sp-skip" href="#sp-main">Skip to the photographs</a>
    <motion.div className="sp-progress" aria-hidden="true" style={{ scaleX: quiet ? scrollYProgress : progress }} />
    <header className="sp-header"><a className="sp-brand" href="/">The visual language<br />of place</a><nav className="sp-editions" aria-label="Choose an edition"><a href="/">01 / Japan</a><a href="/spain.html" aria-current="page">02 / Spain</a></nav><div className="sp-display-controls"><button type="button" onClick={toggleReading} aria-pressed={reading}>Reading{reading ? ": on" : " mode"}</button><button type="button" onClick={toggleMotion} aria-pressed={reduced}>Reduce motion{reduced ? ": on" : ""}</button></div></header>
    <main id="sp-main" tabIndex="-1">
      <section ref={hero} className="sp-hero" id="top"><div className="sp-hero-topline"><span>Edition 02 / A photographic essay</span><span>September — December 2025</span></div><motion.h1 style={quiet ? {} : { x: wordX }}>Spain<span className="sp-hero-period">.</span></motion.h1><motion.div className="sp-hero-image" style={quiet ? {} : { y: heroY }}><img src={asset(photo("0532"))} alt={photo("0532").alt} width="1350" height="1800" fetchPriority="high" /><span>Seville / Calle Sierpes</span></motion.div><div className="sp-hero-bottom"><p>Reading the street,<br /><em>one surface at a time.</em></p><div><p>Arrows, clocks, ceramic names, paper notices and borrowed words. Twelve photographs and one short film follow the language of everyday places.</p><a href="#direction" className="sp-start">Enter the essay <span>↓</span></a></div></div><span className="sp-hero-index" aria-hidden="true">ES / 02</span></section>
      <nav className="sp-chapter-menu" aria-label="Spain chapters">{chapters.map(([id, n, title]) => <a key={id} href={`#${id}`}><span>{n}</span>{title} ↗</a>)}<a href="#sp-archive"><span>13</span>Complete collection ↗</a></nav>

      <section className="sp-section sp-direction" id="direction"><ChapterHeading id="Direction" number="01" title={<>Before the words,<br /><em>the arrow.</em></>} quiet={quiet}>A sign is a small promise: this way to a station, a park, a theatre. Two photographs near Seville’s former exposition grounds place that practical language among trees and ornamental architecture.</ChapterHeading><div className="sp-direction-pair"><Reveal quiet={quiet}><Photo record={photo("0253")} onOpen={setSelected} quiet={quiet} /><p className="sp-photo-note">The theatre, railway and bus station become color, pictogram and direction.</p></Reveal><Reveal quiet={quiet} delay={quiet ? 0 : 0.15}><Photo record={photo("0254")} onOpen={setSelected} quiet={quiet} /><p className="sp-photo-note">The Casino de la Exposición is visible beyond the signs. Plaza de España is a destination written on them.</p></Reveal></div><p className="sp-pullquote">“Where?” is already<br />a visual question.</p></section>

      <section className="sp-section sp-commerce" id="commerce"><ChapterHeading id="Commerce" number="02" title={<>A city speaks<br /><em>through its shops.</em></>} quiet={quiet}>A shop name can be carved, glazed, printed or woven. Follow one brand from an ornate doorway to a sock pattern and a discount sticker—then look at how a vending machine makes urgency visible.</ChapterHeading><div className="sp-strip-toolbar"><span>Five frames / move through the storefronts</span><div><button type="button" aria-label="Previous storefront photographs" onClick={() => strip.current.scrollBy({ left: -strip.current.clientWidth * 0.8, behavior: quiet ? "instant" : "smooth" })}>←</button><button type="button" aria-label="Next storefront photographs" onClick={() => strip.current.scrollBy({ left: strip.current.clientWidth * 0.8, behavior: quiet ? "instant" : "smooth" })}>→</button></div></div><div className="sp-commerce-strip" ref={strip} tabIndex="0" aria-label="Storefront photograph strip">{["0532", "0853", "1478", "3227", "0931"].map((id) => <Photo key={id} record={photo(id)} quiet={quiet} onOpen={setSelected} />)}</div></section>
      <ReadingLens quiet={quiet} onOpen={setSelected} />

      <section className="sp-section sp-memory" id="memory"><ChapterHeading id="Memory" number="03" title={<>What the surface<br /><em>remembers.</em></>} quiet={quiet}>A market welcome, an older street name, a religious notice and a seasonal exit sign. Messages with very different lifespans share the fabric of Seville.</ChapterHeading><div className="sp-memory-grid">{["3057", "0851", "0910", "3977"].map((id, index) => <Reveal key={id} quiet={quiet} className={`sp-memory-item sp-memory-item-${index}`}><Photo record={photo(id)} quiet={quiet} onOpen={setSelected} /><p>{photo(id).caption}</p></Reveal>)}</div></section>

      <section className="sp-film sp-section" aria-labelledby="sp-film-title"><div className="sp-film-copy"><p className="sp-eyebrow">Field note / 4.3 seconds</p><h2 id="sp-film-title">A map beneath<br /><em>your feet.</em></h2><p>The camera begins with Huelva’s tiled map and lifts toward the galleries of Plaza de España. Geography becomes a surface you can stand beside; the wider square returns the small detail to its setting.</p><p className="sp-small">Designed by Aníbal González for the 1929 Ibero-American Exposition, the square incorporates tiled provincial displays. “Portugal,” “Huelva,” “Sevilla” and “Océano Atlántico” are visible in the opening map.</p><a href="https://www.legacy.visitasevilla.es/historia/la-plaza-de-espana" target="_blank" rel="noreferrer" className="sp-text-link">Location + history: Seville Tourism ↗</a><p className="sp-small">IMG_0248.mov · Original field recording. Playback starts only when you choose it. Audio is muted initially; the sound control is available in the player.</p></div><figure><video controls playsInline muted preload="metadata" poster="/assets/spain/img-0248-poster.jpg" aria-label="A short pan from Huelva's tiled map and benches to the galleries and visitors at Plaza de España in Seville"><source src="/assets/spain/img-0248.mp4" type="video/mp4" /><track kind="captions" src="/data/spain-film-en.vtt" srcLang="en" label="English scene description" /></video><figcaption>Plaza de España / Seville · Play to look around</figcaption></figure></section>

      <section className="sp-section sp-language" id="language"><ChapterHeading id="Language" number="04" title={<>Many languages.<br /><em>One field of letters.</em></>} quiet={quiet}>The essay arrives in Barcelona, where a display at the Sagrada Família turns the Lord’s Prayer into a composition of scripts, scales and repetitions.</ChapterHeading><div className="sp-language-layout"><Reveal quiet={quiet}><Photo record={photo("4151")} quiet={quiet} onOpen={setSelected} /></Reveal><div className="sp-language-copy"><p className="sp-eyebrow">A detail worth slowing down for</p><h3 lang="ca">Pare nostre,<br />que esteu<br /><em>en el cel.</em></h3><p>“Our Father, who art in heaven.”</p><p>The prominent text is Catalan. The surrounding inscriptions repeat the daily-bread petition in fifty languages in Josep Maria Subirachs’s door design. The photograph appears to show an interior display of that composition.</p><button type="button" className="sp-text-link" onClick={() => setSelected(photo("4151"))}>Read the words + check the sources ↗</button></div></div></section>
      <Compare quiet={quiet} />

      <section className="sp-section sp-archive" id="sp-archive"><div className="sp-archive-heading"><div><p className="sp-eyebrow">The complete collection</p><h2>Twelve photographs.<br /><em>Every frame, a record.</em></h2></div><p>Open a photograph for its identification, visible words, translation and sources. The short film appears above as a separate field note.</p></div><div className="sp-filter-row" aria-label="Filter Spain photographs"><button type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>All / 12</button>{chapters.map(([id,,label]) => <button type="button" key={id} aria-pressed={filter===id} onClick={() => setFilter(id)}>{label} / {records.filter(r=>r.chapter===id).length}</button>)}</div><p className="sp-small" aria-live="polite">Showing {shown.length} of 12 photographs</p><div className="sp-archive-grid"><AnimatePresence initial={false}>{shown.map((record) => <motion.article key={record.filename} layout={!quiet} initial={quiet ? false : { opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: quiet ? 0 : 0.3 }}><button type="button" onClick={() => setSelected(record)} aria-label={`Open archive record: ${record.title}`}><img src={asset(record,720)} alt={record.alt} width="540" height="720" loading="lazy" /><span className="sp-archive-id">{record.filename.replace(".jpeg", "")} <span>↗</span></span><h3>{record.title}</h3><span className="sp-archive-date">{dateLabel(record.date)}</span></button></motion.article>)}</AnimatePresence></div></section>

      <section className="sp-section sp-method" id="sp-method"><p className="sp-eyebrow">How this edition was read</p><h2>Look closely.<br /><em>Leave room for what is unknown.</em></h2><div><p>These photographs were supplied by Carter Kleinpeter. The selection spans September to December 2025 according to the files’ capture metadata. Research combines what is visible with records from local institutions, businesses and cultural organizations.</p><p>Every photograph has a source record. Exact locations remain open where the frame offers too little evidence. Capture dates, photographed event dates and current information are kept distinct. The comparisons with Japan are interpretations of individual images.</p><p className="sp-small">Photography and video: Carter Kleinpeter. Research, translations and interface assistance: AI, checked against the linked sources. The originals are preserved; the site uses optimized copies. Publication remains private.</p></div></section>
    </main>
    <footer className="sp-footer"><div><a className="sp-brand" href="/">The visual language<br />of place</a><p>Spain / 02 · FMX 499</p></div><a href="/">← Return to Japan / 01</a><a href="#top">Back to top ↑</a></footer>
    <ResearchDialog record={selected} onClose={() => setSelected(null)} onChange={setSelected} quiet={quiet} />
  </MotionConfig>;
}

createRoot(document.getElementById("spain-root")).render(<Spain />);
