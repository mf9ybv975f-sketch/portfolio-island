import { categories, profile } from './content.js';
import { escapeHTML as h, safeUrl } from './schema.js';
const states = new Map();
let current;
const links = (items=[]) => items.filter(l=>safeUrl(l.url)).map(l=>`<a class="action-link" href="${h(safeUrl(l.url))}" target="_blank" rel="noopener noreferrer">${h(l.label||'查看链接')} ↗</a>`).join('');
const metrics = (items=[],cls='') => items.length ? `<div class="ex-metrics ${cls}">${items.map(m=>`<div><strong>${h(m.value)}</strong><span>${h(m.label)}</span></div>`).join('')}</div>` : '';
const picture = (item,cls='') => item.image ? `<button class="evidence ${cls}" data-photo="${h(item.image)}" data-caption="${h(item.alt||item.title)}" aria-label="放大：${h(item.alt||item.title)}"><img src="${h(item.image)}" alt="${h(item.alt||item.title)}" loading="lazy"/><span class="zoom-hint">查看原图 ↗</span></button>` : '';
const fold = (title,text) => text ? `<details class="field-fold"><summary>${h(title)} <span>＋</span></summary><p>${h(text)}</p></details>` : '';
const ipCards = (item) => item.characters?.length ? item.characters.map(c=>`<figure class="ip-card"><div class="ip-avatar"><img src="${h(c.image)}" alt="${h(c.name)}" loading="lazy"/></div><figcaption><b>${h(c.name)}</b><small>${h(c.en)}</small><span>${h(c.role)}</span></figcaption></figure>`).join('') : '';
const heroBanner = (item) => item.hero?.image ? `<button class="evidence hero-photo" data-photo="${h(item.hero.image)}" data-caption="${h(item.hero.alt||item.title)}" aria-label="放大：${h(item.hero.alt||item.title)}"><img src="${h(item.hero.image)}" alt="${h(item.hero.alt||item.title)}" loading="lazy"/><span class="zoom-hint">查看原图 ↗</span></button>` : '';
const bookReader = (item) => {
 if(!item.book?.pages?.length) return '';
 const pages=item.book.pages;
 const label=item.book?.label||'页面';
 const slots=pages.map((p,pi)=>`<figure class="book-frame"><button class="evidence book-photo" data-photo="${h(p)}" data-caption="${h(label)} ${pi+1} / ${pages.length}"><img src="${h(p)}" alt="${h(label)} ${pi+1} 页" loading="lazy"/></button><figcaption class="book-count">${pi+1} / ${pages.length}</figcaption></figure>`).join('');
 return `<div class="book-scroll">${slots}</div>`;
};
const ideaBlock = (item) => {
  const d=item.idea; if(!d?.map?.length) return '';
  const rows=d.map.map((r)=>`<li class="idea-row"><b>${h(r.person)}</b><span>${h(r.gag)}</span><em>${h(r.sell)}</em></li>`).join('');
  return `<div class="idea-panel"><div class="idea-head"><h4>${h(d.title)}</h4>${d.lead?`<p>${h(d.lead)}</p>`:''}</div><ul class="idea-map">${rows}</ul>${d.end?`<div class="idea-end">${h(d.end)}</div>`:''}</div>`;
};
const framesBlock = (item) => {
  const f=item.frames; if(!f?.clips?.length) return '';
  const cells=f.clips.map((c)=>`<figure class="frame-card"><button class="evidence frame-photo" data-photo="${h(c.image)}" data-caption="${h(c.caption||f.title)}" aria-label="${h(c.caption||f.title)}"><img src="${h(c.image)}" alt="${h(c.caption||f.title)}" loading="lazy"/></button>${c.caption?`<figcaption>${h(c.caption)}</figcaption>`:''}</figure>`).join('');
  return `<div class="idea-frames"><span class="frames-title">${h(f.title)}</span><div class="frame-strip">${cells}</div></div>`;
};
const videoBlock = (item) => item.video?.src ? `<section class="ex-block"><span class="block-label">${h(item.video.label||'成片')}</span><video class="work-video" controls preload="metadata" playsinline src="${h(item.video.src)}"></video></section>` : '';
let filmTimer=null;
let filmMuted=true;
const showFrame=(host,idx)=>{
 const slides=[...host.querySelectorAll('.film-slide')];
 const thumbs=[...host.querySelectorAll('.film-thumb')];
 if(!slides.length) return;
 const n=slides.length; idx=((idx%n)+n)%n;
 slides.forEach((s,i)=>{
  const on=i===idx;
  s.classList.toggle('active',on);
  s.muted=filmMuted;
  if(on){ s.currentTime=0; s.play().catch(()=>{}); } else { s.pause(); }
 });
 thumbs.forEach((t,i)=>t.classList.toggle('active',i===idx));
};
const restartFilm=(host,idx=0)=>{
 clearInterval(filmTimer);
 filmMuted=true;
 if(typeof host.querySelectorAll!=='function') return;
 const slides=host.querySelectorAll('.film-slide');
 if(!slides.length) return;
 showFrame(host,idx);
 let i=idx;
 filmTimer=setInterval(()=>{i=(i+1)%slides.length;showFrame(host,i);},6000);
};
const startFilm=(host)=>restartFilm(host,0);
const filmBlock=(item)=>{
 const f=item.film; if(!f?.clips?.length) return '';
 const slides=f.clips.map((c,i)=>`<video class="film-slide${i===0?' active':''}" src="${h(c.src)}" poster="${h(c.poster)}" loop muted playsinline preload="metadata" aria-label="成片片段 ${i+1} / ${f.clips.length}"></video>`).join('');
 const thumbs=f.clips.map((c,i)=>`<button class="film-thumb${i===0?' active':''}" data-film="${i}" aria-label="切换到片段 ${i+1}"><img src="${h(c.poster)}" alt="" loading="lazy"/></button>`).join('');
 return `<section class="ex-block film-block"><span class="block-label">${h(f.label||'成片片段')}</span><div class="film-stage"><div class="film-slides">${slides}<button class="film-sound" data-film-sound aria-label="开启声音">🔇</button></div><div class="film-thumbs">${thumbs}</div></div></section>`;
};
const processFlow = (item) => item.process?.length ? `<div class="process-flow">${item.process.map((t,i)=>`${i?'<span class="process-arrow">→</span>':''}<span class="process-node">${h(t)}</span>`).join('')}</div>` : '';
const productionFlow = (item) => item.production?.length ? `<ol class="prod-flow">${item.production.map((step,i)=>`<li class="prod-row"><span class="prod-no">${String(i+1).padStart(2,'0')}</span><div class="prod-row-body"><h4>${h(step.title)}</h4>${step.text?`<p>${h(step.text)}</p>`:''}</div></li>`).join('')}</ol>` : '';
const storyboardCard = (item) => {
 const s=item.galleries?.storyboard; if(!s?.image) return '';
 return `<div class="gal-block storyboard-block"><span class="gal-title">${h(s.title)}</span><figure class="storyboard-card"><button class="evidence storyboard-photo" data-photo="${h(s.image)}" data-caption="${h(s.caption||s.title)}" aria-label="放大：${h(s.title)}"><img src="${h(s.image)}" alt="${h(s.title)}" loading="lazy"/></button>${s.caption?`<figcaption>${h(s.caption)}</figcaption>`:''}</figure></div>`;
};
const galleriesBlock = (item) => {
 const g=item.galleries; const cols=g?.elements?.cols; if(!cols?.length) return '';
 const cell=(c)=>`<figure class="elem-card"><button class="evidence elem-photo" data-photo="${h(c.image)}" data-caption="${h(c.label)}" aria-label="放大：${h(c.label)}"><img src="${h(c.image)}" alt="${h(c.label)}" loading="lazy"/></button><figcaption>${h(c.label)}</figcaption></figure>`;
 const colHtml=cols.map((c,ci)=>`<div class="elem-col">${c.cells.map(cell).join('')}</div>${ci<cols.length-1?'<span class="chain-arrow">→</span>':''}`).join('');
 return `<div class="prod-gallery"><div class="gal-block"><span class="gal-title">${h(g.elements.title)}</span><div class="elem-cols">${colHtml}</div>${g.elements.note?`<p class="gal-note">${h(g.elements.note)}</p>`:''}</div></div>`;
};
const proposalHero = (item) => item.image ? `<button class="evidence proposal-hero" data-photo="${h(item.image)}" data-caption="${h(item.alt||item.title)}" aria-label="放大：${h(item.alt||item.title)}"><img src="${h(item.image)}" alt="${h(item.alt||item.title)}"/></button>` : '';
const proposalHead = (item) => `<div class="proposal-head"><div class="proposal-copy">${item.competition?`<span class="competition-label">${h(item.competition)}</span>`:''}<span class="tiny-label">${h(item.kicker)}</span></div>${proposalHero(item)}</div>`;
const proposalPhases = (item) => {
  const p=item.phases; if(!p?.length) return '';
  const cards=p.map((ph,i)=>`<article class="phase-card"><span class="phase-no">${String(i+1).padStart(2,'0')}</span><div class="phase-body"><div class="phase-head"><h4>${h(ph.name)}</h4>${ph.tag?`<span class="phase-tag">${h(ph.tag)}</span>`:''}</div><ul class="phase-actions">${(ph.actions||[]).map(a=>`<li>${h(a)}</li>`).join('')}</ul>${ph.time?`<span class="phase-time">${h(ph.time)}</span>`:''}</div></article>`).join('');
  return `<section class="ex-block"><span class="block-label">${h(item.phaseLabel||'推进节奏')}</span><div class="phase-row">${cards}</div></section>`;
};
const proposalVisuals = (item) => {
  const g=item.visuals; if(!g?.groups?.length) return '';
  const blocks=g.groups.map(gr=>{
    const wrap=gr.pair?'visual-pair':(gr.cols===5?'visual-grid-5':(gr.cols===3?'visual-grid-3':'visual-masonry'));
    const small=gr.small?' visual-sm':'';
    return `<div class="visual-group${small}"><span class="gal-title">${h(gr.title)}</span><div class="${wrap}">${gr.cells.map(c=>{const sc=[c.size?` vc-${c.size}`:'',c.span?` vc-span-${c.span}`:''].join(' ');return `<figure class="visual-card${sc}"><button class="evidence" data-photo="${h(c.image)}" data-caption="${h(c.label)}" aria-label="${h(c.label)}"><img src="${h(c.image)}" alt="${h(c.label)}"/></button></figure>`}).join('')}</div></div>`;
  }).join('');
  return `<section class="ex-block visual-groups">${blocks}</section>`;
};
const proposalView = (item) => `<article class="proposal story-enter">${proposalHead(item)}</article>${proposalPhases(item)}${proposalVisuals(item)}`;
const productionLayout = (item, page) => {
 const book=bookReader(item), idea=ideaBlock(item), frames=framesBlock(item), flow=productionFlow(item), sb=storyboardCard(item), gallery=galleriesBlock(item);
 const left=book||(idea+frames);
 if(!left&&!flow&&!gallery&&!sb) return '';
 const label=item.production?'创作流程':(item.book?.title||'绘本');
 const right=(flow?`<div class="prod-flow-wrap">${flow}</div>`:'')+(sb||'');
 const fill=sb||gallery;
 return `<section class="ex-block production-layout${fill?'':' relaxed'}${idea?' has-idea':''}"><span class="block-label">${h(label)}</span><div class="production-cols">${left?`<div class="prod-book">${left}</div>`:''}${right?`<div class="prod-col-right">${right}</div>`:''}</div>${gallery}</section>`;
};
function choices(items,scope,selected,cls='choice-strip') {
 return `<div class="${cls}" aria-label="${scope==='item'?'选择作品':'选择章节'}">${items.map((label,i)=>`<button data-pick="${scope}" data-index="${i}" aria-pressed="${i===selected}">${label}</button>`).join('')}</div>`;
}
export function mountExhibit(host,id) {
 const module=categories.find(c=>c.id===id);
 if(!module) return;
 current={host,id};
 clearInterval(filmTimer);
 if (!module.items.length) {
  host.innerHTML='<article class="award-card story-enter"><h3>暂无展示内容</h3></article>';
  return;
 }
 if(!states.has(id)) states.set(id,{item:0,chapter:0,bookPage:0});
 const s=states.get(id), item=module.items[s.item], chapters=item.chapters||[];
 let view='';
 const galleryInline=module.kind==='gallery'&&item.layout!=='proposal';
 const intro=`${galleryInline?'':metrics(module.metrics)}<div class="account-links">${links(module.links)}</div>`;
 const itemStrip=module.items.length>1?choices(module.items.map((v,i)=>`${String(i+1).padStart(2,'0')} · ${h(v.title)}`),'item',s.item):'';
 if(module.kind==='gallery') {
  if(item.layout==='proposal') {
   view=itemStrip+proposalView(item);
  } else {
  const leftSlot=item.characters?.length?`<div class="side-col">${heroBanner(item)}<div class="ip-row">${ipCards(item)}</div></div>`:picture(item,'poster');
  view=itemStrip+
  `<article class="screening story-enter ${leftSlot?'':'text-only'}">${leftSlot}<div class="screening-copy">${item.competition?`<span class="competition-label">${h(item.competition)}</span>`:''}<span class="tiny-label">${h(item.kicker)}</span>${item.story?`<p class="story-line">${h(item.story)}</p>`:''}${processFlow(item)}${metrics(item.metrics,'compact')}${links(item.url?[{url:item.url,label:'查看作品'}]:[])}</div></article>`+
  productionLayout(item,s.bookPage)+filmBlock(item)+videoBlock(item);
  }
 } else if(module.kind==='awards') {
  view=choices(module.items.map((v,i)=>`<span class="medal">${h(v.rank||String(i+1).padStart(2,'0'))}</span><span>${h(v.title)}</span>`),'item',s.item,'medal-shelf')+
  `<article class="award-card story-enter"><div class="award-heading"><div><span class="tiny-label">${h(item.kicker)}</span><h3>${h(item.title)}</h3></div>${item.result?`<strong>${h(item.result)}</strong>`:''}</div>${picture(item,'award-photo')}<p class="photo-caption">${h(item.summary)}</p>${metrics(item.metrics)}${links(item.url?[{url:item.url,label:'查看活动或作品'}]:[])}</article>`;
 } else {
  view=module.timeline?.length?`<details class="career-fold"><summary>查看经历时间线 ＋</summary><div class="career-timeline">${module.timeline.map(t=>`<article><small>${h(t.period)}</small><h4>${h(t.title)}</h4><p>${h(t.text)}</p></article>`).join('')}</div></details>`:'';
  if(module.items.length>1) view+=choices(module.items.map(v=>h(v.title)),'item',s.item);
  view+=choices(chapters.map((c,i)=>`<b>${String(i+1).padStart(2,'0')}</b>${h(c.title)}`),'chapter',s.chapter,'step-path');
  const ch=chapters[s.chapter];
  view+=`<article class="${module.kind==='research'?'research-leaf':'case-step'} story-enter"><span class="tiny-label">CHAPTER ${s.chapter+1} / ${chapters.length}</span><h3>${h(ch.title)}</h3><p>${h(ch.text)}</p></article><div class="case-footer"><span>${s.chapter+1} / ${chapters.length}</span>${s.chapter<chapters.length-1?'<button data-next>继续阅读 →</button>':'<span>✓ 已读完这条路径</span>'}</div>${picture(item,'award-photo')}<div class="paper-links">${links(item.url?[{url:item.url,label:'查看原文 / 作品'}]:[])}</div>`;
 }
 host.innerHTML=intro+view+fold('打开复盘笔记',item.reflection)+(item.sourceNote?`<p class="source-note">${h(item.sourceNote)}</p>`:'')+(profile.links.length?`<div class="conversation-card"><b>继续认识${h(profile.name)}</b><div class="project-contact-links">${links(profile.links)}</div></div>`:'');
 startFilm(host);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-pick]');
 if(b&&current){
  const s=states.get(current.id),scope=b.dataset.pick;s[scope]=Number(b.dataset.index);if(scope==='item'){s.chapter=0;s.bookPage=0;}
  const scroll=document.getElementById('work').scrollTop;
  mountExhibit(current.host,current.id);
  current.host.querySelector(`[data-pick="${scope}"][data-index="${s[scope]}"]`)?.focus({preventScroll:true});
  document.getElementById('work').scrollTop=scroll;
 }
 const rerun=(patch)=>{
  const s=states.get(current.id);patch(s);
  const scroll=document.getElementById('work').scrollTop;
  mountExhibit(current.host,current.id);
  document.getElementById('work').scrollTop=scroll;
 };
 if(e.target.closest('[data-next]')&&current){const s=states.get(current.id);s.chapter++;mountExhibit(current.host,current.id);current.host.querySelector(`[data-pick="chapter"][data-index="${s.chapter}"]`)?.focus({preventScroll:true});}
 const ft=e.target.closest('[data-film]');
 if(ft&&current){ showFrame(current.host,Number(ft.dataset.film)); restartFilm(current.host,Number(ft.dataset.film)); }
 const vid=e.target.closest('.film-slide');
 if(vid&&current&&vid.paused){ vid.play().catch(()=>{}); }
 const fs=e.target.closest('[data-film-sound]');
 if(fs&&current){
  filmMuted=!filmMuted;
  const vids=[...current.host.querySelectorAll('.film-slide')];
  vids.forEach(v=>{v.muted=filmMuted;v.volume=1;});
  fs.textContent=filmMuted?'🔇':'🔊';
  fs.setAttribute('aria-label',filmMuted?'开启声音':'关闭声音');
  const active=vids.find(v=>v.classList.contains('active'));
  if(active&&!filmMuted) active.play().catch(()=>{});
 }
 const photo=e.target.closest('[data-photo]');
 if(photo){const d=document.getElementById('evidence-dialog');d.querySelector('img').src=photo.dataset.photo;d.querySelector('img').alt=photo.dataset.caption;d.querySelector('p').textContent=photo.dataset.caption;d.showModal();}
});
const evidence=document.getElementById('evidence-dialog');
document.getElementById('close-evidence').addEventListener('click',()=>evidence.close());
evidence.addEventListener('click',e=>{if(e.target===evidence)evidence.close();});
evidence.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation();});
