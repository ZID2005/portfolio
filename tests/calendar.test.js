import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseCalendar} from '../lib/github-activity.js';
import {GET} from '../api/github-activity.js';

function fixture(lastCount){
  const days=Array.from({length:365},(_,i)=>{
    const date=new Date(Date.now()-(364-i)*86400000).toISOString().slice(0,10);
    const n=i===364?lastCount:0;
    return '<td data-level="'+Math.min(n,4)+'" id="day-'+i+'" data-date="'+date+'"></td>'+
      '<tool-tip for="day-'+i+'">'+(n||'No')+' contribution'+(n===1?'':'s')+' on '+date+'.</tool-tip>';
  });
  return '<h2>'+lastCount+' contributions in the last year</h2>'+days.reverse().join('');
}
test('calendar matches dates and counts by cell id, even out of order',()=>{
  const rows=parseCalendar(fixture(6));
  assert.equal(rows.length,365);
  assert.deepEqual(rows[0].slice(1),[0,0]);
  assert.deepEqual(rows.at(-1).slice(1),[6,4]);
});
test('an incomplete, mismatched or corrupt graph cannot replace a valid one',()=>{
  assert.throws(()=>parseCalendar(''));
  assert.throws(()=>parseCalendar(fixture(1).replace('for="day-0"','for="missing"')));
  assert.throws(()=>parseCalendar(fixture(2).replace('<h2>2','<h2>1')));
});
test('a manual refresh can pick up a second contribution today without exposing visitor details',async t=>{
  let calls=0;
  t.mock.method(globalThis,'fetch',async (url,opts)=>{
    assert.equal(url,'https://github.com/users/ZID2005/contributions');
    assert.equal(new Headers(opts.headers).get('cookie'),null);
    assert.equal(new Headers(opts.headers).get('cache-control'),'no-cache');
    return new Response(fixture(++calls));
  });
  const request=(suffix='')=>GET(new Request('https://example.org/api/github-activity'+suffix,{headers:{cookie:'local-only'}}));
  const original=await request();
  assert.equal(original.headers.get('cache-control'),'no-store');
  const first=await original.json(), next=await (await request('?refresh=1')).json();
  assert.equal(first.rows.at(-1)[0],next.rows.at(-1)[0]);
  assert.equal(first.rows.at(-1)[1],1);
  assert.equal(next.rows.at(-1)[1],2);
});

test('an upstream outage signals that the browser should keep its saved graph', async t=>{
  t.mock.method(globalThis,'fetch',async ()=>new Response(null,{status:503}));
  t.mock.method(console,'warn',()=>{});
  const reply=await GET(new Request('https://example.org/api/github-activity?refresh=1'));
  assert.equal(reply.status,503);
  assert.equal(reply.headers.get('cache-control'),'no-store');
  assert.deepEqual(await reply.json(),{error:'GitHub activity unavailable'});
});
