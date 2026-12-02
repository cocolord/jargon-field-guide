import test from 'node:test';
import assert from 'node:assert/strict';
import {entries,byTerm,byId,nearby,search,choose,ordered} from '../entries.mjs';
test('41 entries with valid deep links and related terms',()=>{
  assert.equal(entries.length,41);
  assert.equal(byTerm.size,41);assert.equal(byId.size,41);
  for (const e of entries){
    assert.match(e.id,/^[a-z]+(?:-[a-z]+)*$/);
    for(const k of ['plain','definition','english','example','translation','note'])assert.ok(e[k]);
    assert.match(e.example,/^“.+”$/u);
    for(const related of e.related)assert.ok(byTerm.has(related));
  }
});
test('Chinese, tone-marked pinyin, compact pinyin, initials and English lookup',()=>{
  for(const q of ['墓碑','mù bēi','mubei','mb','TOMBSTONE','delete marker'])assert.ok(search(q).some(e=>e.id==='mu-bei'),q);
  assert.equal(search('tombstone','B').length,0);
  assert.ok(search('','M').every(e=>e.initial==='M'));
  assert.equal(search('不存在的条目abcdef').length,0);
});
test('ordering, neighbour boundaries, and random result inside filter',()=>{
  assert.equal(nearby(ordered[0].id)[0],null);
  assert.equal(nearby(ordered.at(-1).id)[1],null);
  assert.deepEqual(nearby('invalid'),[null,null]);
  const pool=search('','M');
  assert.equal(choose([],null),null);
  assert.equal(choose([pool[0]],pool[0].id),pool[0]);
  const picked=choose(pool,pool[0].id,()=>0);
  assert.ok(pool.includes(picked));assert.notEqual(picked.id,pool[0].id);
});
