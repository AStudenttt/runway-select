import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const archive=JSON.parse(readFileSync(new URL('./data.json',import.meta.url)));
const ids=new Set(), brands=new Set();
for(const b of archive){
  assert(b.id && !brands.has(b.id)); brands.add(b.id);
  assert(b.styles.length && b.looks.length && Number.isInteger(b.year));
  for(const url of [b.gallery,b.source,...(b.calendar?[b.calendar]:[])]) assert.equal(new URL(url).protocol,'https:');
  for(const look of b.looks){
    const id=b.id+'/'+look.number;
    assert(!ids.has(id) && Number.isInteger(look.number)); ids.add(id);
    assert.equal(new URL(look.url).protocol,'https:');
    assert(typeof look.caption==='string' && look.credit && ['男装','女装','无性别','未分类'].includes(look.gender));
  }
}
console.log(brands.size+' collections, '+ids.size+' looks validated');
