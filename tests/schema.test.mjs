import {test} from 'node:test';
import assert from 'node:assert/strict';
import data from '../src/portfolio.json' with {type:'json'};
import {normalizePortfolio,escapeHTML,safeUrl} from '../src/schema.js';

const base = () => ({
  version: 1,
  profile: {name: '测试', title: '测试岛'},
  modules: [
    {id: 'a', name: '分组 A', kind: 'gallery', items: [
      {title: '作品一', summary: '简介一'},
      {title: '作品二', summary: '简介二'}
    ]},
    {id: 'b', name: '分组 B', kind: 'projects', items: [
      {title: '经历一', summary: '简介三', chapters: [{title: '章', text: '内容'}]}
    ]}
  ]
});

test('Modules flatten into one category per work, numbered in order',()=>{
 const {categories}=normalizePortfolio(structuredClone(base()));
 assert.equal(categories.length,3);
 assert.deepEqual(categories.map(c=>c.number),['01','02','03']);
 assert.equal(categories[0].name,'作品一');
 assert.equal(categories[0].items.length,1);
 assert.equal(categories[0].items[0].id,categories[0].id);
 assert.equal(categories[2].kind,'projects');
});

test('Duplicate module ids and incomplete items are rejected',()=>{
 const d=base(); d.modules[1].id=d.modules[0].id;
 assert.throws(()=>normalizePortfolio(d));
 const e=base(); e.modules[0].items[0].summary=''; e.modules[0].items[0].story='';
 assert.throws(()=>normalizePortfolio(e));
 const f=base(); f.modules[0].items=[];
 assert.throws(()=>normalizePortfolio(f));
});

test('Untrusted captions stay text and executable links are not emitted',()=>{
 assert.equal(escapeHTML('<img onerror="x">'), '&lt;img onerror=&quot;x&quot;&gt;');
 assert.equal(safeUrl('javascript:alert(1)'), '');assert.equal(safeUrl('data:text/html,abc'),'');
 assert.equal(safeUrl('https://example.org/work'), 'https://example.org/work');
});

test('Staged portfolio loads every work with a self entry',()=>{
 const {categories}=normalizePortfolio(structuredClone(data));
 assert.ok(categories.length>=1);
 assert.ok(categories.every(c=>c.items.length===1 && c.items[0]===c));
});
