const kinds = new Set(['gallery','awards','research','projects']);
const slots = [
  {position:[-6.7,3.4],arrival:[-5.4,4.9],color:'#e99364'},
  {position:[6.6,3.0],arrival:[5.0,4.6],color:'#a38bbf'},
  {position:[5.4,-5.8],arrival:[4.0,-4.3],color:'#79a8b8'},
  {position:[-5.9,-5.8],arrival:[-4.4,-4.2],color:'#d7aa53'},
  {position:[-3.4,6.6],arrival:[-2.2,5.0],color:'#6fa87a'},
  {position:[0.5,-7.6],arrival:[0.8,-5.6],color:'#5f9fb0'}
];
export function safeUrl(value) {
 if (!value) return '';
 try { const u = new URL(value); return ['https:','http:','mailto:'].includes(u.protocol) ? value : ''; } catch { return ''; }
}
export function escapeHTML(value='') {return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
export function normalizePortfolio(data) {
 if (!data || data.version !== 1) throw new Error('portfolio.version must be 1');
 if (!data.profile?.name || !data.profile?.title) throw new Error('Profile name and website title are required');
 if (!Array.isArray(data.modules) || !data.modules.length) throw new Error('Provide at least one module');
 const ids = new Set();
 const categories = [];
 for (const m of data.modules) {
  if(!/^[a-z][a-z0-9-]*$/.test(m.id)||ids.has(m.id)) throw new Error('Module ids must be unique lowercase slugs');
  ids.add(m.id);
  if (!m.name || !kinds.has(m.kind)) throw new Error('Module name and supported kind are required');
  if (!Array.isArray(m.items) || (!m.items.length && m.emptyConfirmed !== true)) throw new Error('Provide real items or explicitly confirm an empty section');
  for (const item of m.items) {
   if (!item.title) throw new Error('Each item needs a title');
   if (!item.summary && !item.story) throw new Error('Each item needs a summary or a story');
   if (item.image && !/^\/assets\/([a-zA-Z0-9_.-]+\/)?[a-zA-Z0-9_.-]+$/.test(item.image)) throw new Error('Images must be staged under /assets/');
   if (['research','projects'].includes(m.kind) && !item.chapters?.length) throw new Error('Research and projects need chapters');
   const slug = `${m.id}-${categories.length + 1}`;
   if (ids.has(slug)) throw new Error('Work ids must be unique');
   ids.add(slug);
   const slot = slots[categories.length % slots.length];
   const cat = {
    ...item,
    id: slug,
    moduleId: m.id,
    group: m.name,
    kind: m.kind,
    name: item.title,
    short: item.short || item.title,
    intro: item.summary,
    description: m.description || '',
    english: m.english || 'EXPLORE & DISCOVER',
    timeline: m.timeline,
    position: slot.position,
    arrival: slot.arrival,
    color: slot.color,
    number: String(categories.length + 1).padStart(2,'0')
   };
   cat.items = [cat];
   categories.push(cat);
  }
 }
 return {profile:{...data.profile,links:(data.profile.links||[]).filter(l=>safeUrl(l.url))},categories};
}
