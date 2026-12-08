import {test} from 'node:test';
import assert from 'node:assert/strict';

test('Every work entry renders its own content without a category picker',async()=>{
 globalThis.document={addEventListener(){},getElementById(){return {addEventListener(){}};}};
 try {
  const {categories}=await import('../src/content.js');
  const {mountExhibit}=await import('../src/exhibits.js');
  assert.ok(categories.length>=1,'at least one work');
  const host={innerHTML:''};
  for(const work of categories){
   mountExhibit(host,work.id);
   assert.ok(!host.innerHTML.includes('暂无展示内容'),`${work.name} should render`);
   assert.ok(host.innerHTML.length>0,`${work.name} content present`);
   assert.ok(!/data-pick="item"/.test(host.innerHTML),`${work.name} has no item picker`);
  }
 } finally {delete globalThis.document;}
});
